import crypto from "crypto";
import { Event, toEventResponse } from "../models/event.model.js";
import { Registration } from "../models/registration.model.js";
import { deliverRegistrationEmail } from "../services/mail.service.js";
import { uploadDocument } from "../services/upload.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { isRegistrationConfigured } from "../utils/registrationDefaults.js";
import { registrationState, validateAnswers } from "../utils/registrationRules.js";
import { findOwnedEvent } from "./event.controller.js";

const registrationCode = () =>
  `REG-${crypto.randomBytes(4).toString("hex").toUpperCase()}`;

const releaseSeat = (eventId, ticketCategoryId) =>
  Event.updateOne(
    { _id: eventId, registrationCount: { $gt: 0 }, "tickets.id": ticketCategoryId },
    { $inc: { registrationCount: -1, "tickets.$.sold": -1 } }
  );

const toConfirmation = (registration, event) => ({
  code: registration.code,
  eventName: registration.eventName,
  eventSlug: registration.eventSlug,
  ticketName: registration.ticketName,
  attendeeName: registration.attendeeName,
  createdAt: registration.createdAt,
  emailSent: registration.emailSent,
  date: event?.date ?? "",
  startTime: event?.startTime ?? "",
  endTime: event?.endTime ?? "",
  mode: event?.mode ?? "",
  venue: event?.venue ?? "",
});

export const saveRegistrationSetup = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  const input = req.validated.body;
  const soldById = new Map((event.tickets ?? []).map((ticket) => [ticket.id, ticket.sold ?? 0]));

  for (const ticket of event.tickets ?? []) {
    const next = input.categories.find((category) => category.id === ticket.id);

    if ((ticket.sold ?? 0) > 0 && !next) {
      throw new ApiError(400, `${ticket.name} already has registrations`);
    }
  }

  for (const category of input.categories) {
    const sold = soldById.get(category.id) ?? 0;

    if (category.quantity < sold) {
      throw new ApiError(
        400,
        `${category.name} already has ${sold} registrations, so the quantity cannot be lower`
      );
    }
  }

  if (input.registrationLimit < (event.registrationCount ?? 0)) {
    throw new ApiError(
      400,
      `The event limit cannot be lower than ${event.registrationCount} existing registrations`
    );
  }

  event.registrationForm = input.fields;
  event.markModified("registrationForm");
  event.tickets = input.categories.map((category) => ({
    id: category.id,
    name: category.name,
    quantity: category.quantity,
    sold: soldById.get(category.id) ?? 0,
  }));
  event.registrationOpens = input.registrationOpens;
  event.registrationCloses = input.registrationCloses;
  event.registrationLimit = input.registrationLimit;
  await event.save();

  res.status(200).json({
    success: true,
    message: "Registration setup saved",
    data: toEventResponse(event),
  });
});

export const publishEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);

  if (event.status === "cancelled") {
    throw new ApiError(400, "A cancelled event cannot be published");
  }

  if (event.takenDown) {
    throw new ApiError(400, "This event was taken down by the platform");
  }

  if (!isRegistrationConfigured(event)) {
    throw new ApiError(400, "Save the form and ticket categories before publishing");
  }

  if (!event.registrationForm.some((field) => field.type === "email")) {
    throw new ApiError(400, "Add an email field so a confirmation can be sent");
  }

  event.status = "published";
  await event.save();

  res.status(200).json({
    success: true,
    message: "Event published",
    data: toEventResponse(event),
  });
});

export const getPublicEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,
    status: { $in: ["published", "cancelled"] },
    takenDown: { $ne: true },
  });

  if (!event || (event.status === "published" && !isRegistrationConfigured(event))) {
    throw new ApiError(404, "Event not found");
  }

  const { registrationCount, tickets, ...eventData } = toEventResponse(event);

  res.status(200).json({
    success: true,
    message: "Event loaded",
    data: {
      ...eventData,
      ...registrationState(event),
    },
  });
});

export const registerForEvent = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,
    status: "published",
    takenDown: { $ne: true },
  });

  if (!event || !isRegistrationConfigured(event)) {
    throw new ApiError(404, "Event not found");
  }

  const availability = registrationState(event);

  if (availability.registrationState === "scheduled") {
    throw new ApiError(400, availability.registrationMessage);
  }

  if (availability.registrationState === "closed") {
    throw new ApiError(400, availability.registrationMessage);
  }

  if (availability.registrationState === "full") {
    throw new ApiError(409, availability.registrationMessage);
  }

  const ticket = event.tickets.find((item) => item.id === req.validated.body.ticketCategoryId);

  if (!ticket) {
    throw new ApiError(400, "Choose a ticket category");
  }

  const visibleTicket = availability.tickets.find((item) => item.id === ticket.id);

  if (!visibleTicket || visibleTicket.remaining === 0) {
    throw new ApiError(409, "That ticket is full");
  }

  const checked = validateAnswers(event.registrationForm, req.validated.body.answers);

  if (checked.details.length > 0) {
    throw new ApiError(400, "Check the registration form", checked.details);
  }

  if (!checked.attendeeEmail) {
    throw new ApiError(400, "Add an email address");
  }

  const reserved = await Event.findOneAndUpdate(
    {
      _id: event._id,
      status: "published",
      takenDown: { $ne: true },
      registrationsClosed: { $ne: true },
      $expr: {
        $and: [
          { $lt: ["$registrationCount", "$registrationLimit"] },
          {
            $gt: [
              {
                $size: {
                  $filter: {
                    input: "$tickets",
                    as: "ticket",
                    cond: {
                      $and: [
                        { $eq: ["$$ticket.id", ticket.id] },
                        { $lt: ["$$ticket.sold", "$$ticket.quantity"] },
                      ],
                    },
                  },
                },
              },
              0,
            ],
          },
        ],
      },
    },
    {
      $inc: {
        registrationCount: 1,
        "tickets.$[ticket].sold": 1,
      },
    },
    {
      arrayFilters: [{ "ticket.id": ticket.id }],
      returnDocument: "after",
    }
  );

  if (!reserved) {
    throw new ApiError(409, "This event is full");
  }

  let registration;

  try {
    registration = await Registration.create({
      code: registrationCode(),
      eventId: event._id,
      organizationId: event.organizationId,
      eventName: event.name,
      eventSlug: event.slug,
      ticketCategoryId: ticket.id,
      ticketName: ticket.name,
      attendeeName: checked.attendeeName,
      attendeeEmail: checked.attendeeEmail,
      attendeePhone: checked.attendeePhone,
      answers: checked.stored,
    });
  } catch (error) {
    await releaseSeat(event._id, ticket.id);

    if (error?.code === 11000) {
      throw new ApiError(409, "Registration could not be saved. Please try again.");
    }

    throw error;
  }

  registration.emailSent = await deliverRegistrationEmail({
    to: registration.attendeeEmail,
    eventName: event.name,
    code: registration.code,
    ticketName: ticket.name,
    when: `${event.date} ${event.startTime}–${event.endTime}`,
    venue: event.venue,
  });
  await registration.save();

  res.status(201).json({
    success: true,
    message: "Registration complete",
    data: toConfirmation(registration, event),
  });
});

export const uploadRegistrationFile = asyncHandler(async (req, res) => {
  const event = await Event.findOne({
    slug: req.params.slug,
    status: "published",
    takenDown: { $ne: true },
  });

  if (!event || !isRegistrationConfigured(event)) {
    throw new ApiError(404, "Event not found");
  }

  const availability = registrationState(event);

  if (availability.registrationState !== "open") {
    throw new ApiError(400, availability.registrationMessage || "Registration is closed");
  }

  if (!req.file) {
    throw new ApiError(400, "Choose a file");
  }

  const stored = await uploadDocument(req.file.buffer, "registrations", req.file.mimetype);

  res.status(201).json({
    success: true,
    message: "File uploaded",
    data: { url: stored.url },
  });
});

export const getRegistrationConfirmation = asyncHandler(async (req, res) => {
  const registration = await Registration.findOne({ code: req.params.code });

  if (!registration) {
    throw new ApiError(404, "Registration not found");
  }

  const event = await Event.findById(registration.eventId).select(
    "date startTime endTime mode venue"
  );

  res.status(200).json({
    success: true,
    message: "Registration loaded",
    data: toConfirmation(registration, event),
  });
});

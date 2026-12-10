import mongoose from "mongoose";
import { Event, toEventResponse, toEventSummary } from "../models/event.model.js";
import { Registration } from "../models/registration.model.js";
import { uploadImage } from "../services/upload.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { createUniqueSlug } from "../utils/eventSlug.js";
import { buildDefaultLandingPage } from "../utils/landingPage.js";

export const findOwnedEvent = async (organizationId, eventId) => {
  if (!mongoose.isValidObjectId(eventId)) {
    throw new ApiError(404, "Event not found");
  }

  const event = await Event.findOne({
    _id: eventId,
    organizationId,
  });

  if (!event) {
    throw new ApiError(404, "Event not found");
  }

  return event;
};

const uploadedImage = async (file, folder) => {
  if (!file) {
    return null;
  }

  return uploadImage(file.buffer, folder, file.mimetype);
};

export const createEvent = asyncHandler(async (req, res) => {
  const input = req.validated.body;
  const [banner, logo] = await Promise.all([
    uploadedImage(req.files?.banner?.[0], "event-banners"),
    uploadedImage(req.files?.logo?.[0], "event-logos"),
  ]);

  const event = await Event.create({
    ...input,
    organizationId: req.organization._id,
    slug: await createUniqueSlug(input.name),
    banner: banner ?? undefined,
    logo: logo ?? undefined,
    landingPage: buildDefaultLandingPage({
      ...input,
      banner,
    }),
  });

  res.status(201).json({
    success: true,
    message: "Event created",
    data: toEventResponse(event),
  });
});

export const listEvents = asyncHandler(async (req, res) => {
  const events = await Event.find({
    organizationId: req.organization._id,
  }).sort({ date: 1, startTime: 1 });

  res.status(200).json({
    success: true,
    message: "Events loaded",
    data: events.map(toEventSummary),
  });
});

export const getEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);

  res.status(200).json({
    success: true,
    message: "Event loaded",
    data: toEventResponse(event),
  });
});

export const updateEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  const input = req.validated.body;
  const [banner, logo] = await Promise.all([
    uploadedImage(req.files?.banner?.[0], "event-banners"),
    uploadedImage(req.files?.logo?.[0], "event-logos"),
  ]);

  Object.assign(event, input);

  if (banner) {
    event.banner = banner;
  }

  if (logo) {
    event.logo = logo;
  }

  await event.save();

  res.status(200).json({
    success: true,
    message: "Event updated",
    data: toEventResponse(event),
  });
});

const respondWithEvent = (res, message, event) => {
  res.status(200).json({
    success: true,
    message,
    data: toEventResponse(event),
  });
};

export const unpublishEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);

  if (event.status === "cancelled") {
    throw new ApiError(400, "A cancelled event cannot be unpublished");
  }

  event.status = "draft";
  await event.save();
  respondWithEvent(res, "Event unpublished", event);
});

export const cancelEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  event.status = "cancelled";
  await event.save();
  respondWithEvent(res, "Event cancelled", event);
});

export const closeRegistrations = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  event.registrationsClosed = true;
  await event.save();
  respondWithEvent(res, "Registrations closed", event);
});

export const reopenRegistrations = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);

  if (event.status === "cancelled") {
    throw new ApiError(400, "A cancelled event cannot take registrations");
  }

  event.registrationsClosed = false;
  await event.save();
  respondWithEvent(res, "Registrations reopened", event);
});

export const deleteEvent = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);

  await Registration.deleteMany({
    eventId: event._id,
    organizationId: event.organizationId,
  });
  await event.deleteOne();

  res.status(200).json({
    success: true,
    message: "Event deleted",
    data: null,
  });
});

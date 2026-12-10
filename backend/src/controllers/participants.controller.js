import mongoose from "mongoose";
import { Registration } from "../models/registration.model.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { findOwnedEvent } from "./event.controller.js";

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const dayBound = (value, endOfDay) => {
  const [year, month, day] = value.split("-").map(Number);
  return endOfDay
    ? new Date(year, month - 1, day, 23, 59, 59, 999)
    : new Date(year, month - 1, day, 0, 0, 0, 0);
};

const participantFilter = (event, query) => {
  const filter = {
    eventId: event._id,
    organizationId: event.organizationId,
  };

  if (query.search) {
    const pattern = escapeRegex(query.search);
    filter.$or = [
      { attendeeName: { $regex: pattern, $options: "i" } },
      { attendeeEmail: { $regex: pattern, $options: "i" } },
      { attendeePhone: { $regex: pattern, $options: "i" } },
    ];
  }

  if (query.ticketCategoryId) {
    filter.ticketCategoryId = query.ticketCategoryId;
  }

  if (query.from || query.to) {
    filter.createdAt = {};

    if (query.from) {
      filter.createdAt.$gte = dayBound(query.from, false);
    }

    if (query.to) {
      filter.createdAt.$lte = dayBound(query.to, true);
    }
  }

  return filter;
};

const toParticipant = (registration) => ({
  id: registration._id,
  code: registration.code,
  name: registration.attendeeName,
  email: registration.attendeeEmail,
  phone: registration.attendeePhone,
  ticketCategoryId: registration.ticketCategoryId,
  ticketName: registration.ticketName,
  createdAt: registration.createdAt,
});

const registrationsByDay = async (event) => {
  const rows = await Registration.aggregate([
    { $match: { eventId: event._id, organizationId: event.organizationId } },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: "Asia/Kolkata",
          },
        },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  return rows.map((row) => ({ date: row._id, count: row.count }));
};

const eventStats = (event) => {
  const totalRegistrations = event.registrationCount ?? 0;
  const registrationLimit = event.registrationLimit ?? 0;

  return {
    totalRegistrations,
    registrationLimit,
    seatsRemaining:
      registrationLimit === 0 ? 0 : Math.max(0, registrationLimit - totalRegistrations),
    tickets: (event.tickets ?? []).map((ticket) => ({
      id: ticket.id,
      name: ticket.name,
      sold: ticket.sold ?? 0,
      quantity: ticket.quantity,
      remaining: Math.max(0, ticket.quantity - (ticket.sold ?? 0)),
    })),
  };
};

const csvCell = (value) => {
  const text = Array.isArray(value) ? value.join(", ") : value == null ? "" : String(value);

  if (/[",\n]/.test(text)) {
    return `"${text.replaceAll('"', '""')}"`;
  }

  return text;
};

const registeredAt = (value) =>
  new Date(value).toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });

export const listParticipants = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  const participants = await Registration.find(participantFilter(event, req.validated.query)).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    message: "Participants loaded",
    data: {
      stats: {
        ...eventStats(event),
        registrationsByDay: await registrationsByDay(event),
      },
      participants: participants.map(toParticipant),
    },
  });
});

export const getParticipant = asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.registrationId)) {
    throw new ApiError(404, "Participant not found");
  }

  const event = await findOwnedEvent(req.organization._id, req.params.id);
  const registration = await Registration.findOne({
    _id: req.params.registrationId,
    eventId: event._id,
    organizationId: event.organizationId,
  });

  if (!registration) {
    throw new ApiError(404, "Participant not found");
  }

  res.status(200).json({
    success: true,
    message: "Participant loaded",
    data: {
      ...toParticipant(registration),
      answers: registration.answers.map((answer) => ({
        label: answer.label,
        type: answer.type,
        value: answer.value,
      })),
    },
  });
});

export const exportParticipants = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  const participants = await Registration.find(participantFilter(event, req.validated.query)).sort({
    createdAt: -1,
  });
  const labels = [];

  for (const participant of participants) {
    for (const answer of participant.answers) {
      if (!labels.includes(answer.label)) {
        labels.push(answer.label);
      }
    }
  }

  const header = [
    "Registration ID",
    "Name",
    "Email",
    "Phone",
    "Ticket",
    "Registered at",
    ...labels,
  ];
  const rows = participants.map((participant) => {
    const byLabel = new Map(participant.answers.map((answer) => [answer.label, answer.value]));

    return [
      participant.code,
      participant.attendeeName,
      participant.attendeeEmail,
      participant.attendeePhone,
      participant.ticketName,
      registeredAt(participant.createdAt),
      ...labels.map((label) => byLabel.get(label) ?? ""),
    ]
      .map(csvCell)
      .join(",");
  });

  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader(
    "Content-Disposition",
    `attachment; filename="${event.slug}-participants.csv"`
  );
  res.status(200).send(`\uFEFF${[header.map(csvCell).join(","), ...rows].join("\n")}`);
});

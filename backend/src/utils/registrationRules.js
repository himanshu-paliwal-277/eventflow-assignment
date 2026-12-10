import { z } from "zod";
import { isRealDate, localDateString } from "./registrationDefaults.js";

const phonePattern = /^[0-9+\-()\s]{8,20}$/;
const numberPattern = /^-?\d+(\.\d+)?$/;
const choiceTypes = new Set(["dropdown", "radio", "checkbox"]);

const formatDate = (value) => {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const registrationState = (event, today = localDateString()) => {
  const seatsRemaining = Math.max(
    0,
    (event.registrationLimit ?? 0) - (event.registrationCount ?? 0)
  );
  const tickets = (event.tickets ?? []).map((ticket) => ({
    id: ticket.id,
    name: ticket.name,
    remaining: Math.max(
      0,
      Math.min((ticket.quantity ?? 0) - (ticket.sold ?? 0), seatsRemaining)
    ),
  }));

  if (event.status === "cancelled") {
    return {
      registrationState: "closed",
      registrationMessage: "This event has been cancelled.",
      seatsRemaining,
      tickets,
    };
  }

  if (event.registrationsClosed) {
    return {
      registrationState: "closed",
      registrationMessage: "Registration is closed.",
      seatsRemaining,
      tickets,
    };
  }

  if (today < event.registrationOpens) {
    return {
      registrationState: "scheduled",
      registrationMessage: `Registration opens on ${formatDate(event.registrationOpens)}.`,
      seatsRemaining,
      tickets,
    };
  }

  if (today > event.registrationCloses) {
    return {
      registrationState: "closed",
      registrationMessage: "Registration has closed.",
      seatsRemaining,
      tickets,
    };
  }

  if (seatsRemaining === 0 || tickets.every((ticket) => ticket.remaining === 0)) {
    return {
      registrationState: "full",
      registrationMessage: "This event is full.",
      seatsRemaining,
      tickets,
    };
  }

  return {
    registrationState: "open",
    registrationMessage: null,
    seatsRemaining,
    tickets,
  };
};

const textLimit = {
  short_text: 200,
  long_text: 2000,
  email: 160,
  phone: 20,
  number: 20,
  date: 10,
  dropdown: 80,
  radio: 80,
};

const invalid = (details, fieldId, message) => {
  details.push({ path: fieldId, message });
};

export const validateAnswers = (fields, answers) => {
  const submitted = new Map(answers.map((answer) => [answer.fieldId, answer.value]));
  const details = [];
  const stored = [];
  let attendeeName = "";
  let attendeeEmail = "";
  let attendeePhone = "";

  for (const field of fields) {
    const raw = submitted.get(field.id);

    if (field.type === "file") {
      const fileUrl = typeof raw === "string" ? raw.trim() : "";

      if (field.required && fileUrl === "") {
        invalid(details, field.id, `${field.label} is required`);
      }

      if (fileUrl && !/^https?:\/\/\S+$/.test(fileUrl)) {
        invalid(details, field.id, "Upload a JPG, PNG, WEBP, or PDF");
      }

      if (fileUrl.length > 2000) {
        invalid(details, field.id, `${field.label} is too long`);
      }

      stored.push({
        fieldId: field.id,
        label: field.label,
        type: field.type,
        value: fileUrl,
      });
      continue;
    }

    if (field.type === "checkbox") {
      const selected = Array.isArray(raw)
        ? [...new Set(raw.map((item) => String(item).trim()).filter(Boolean))]
        : [];

      if (field.required && selected.length === 0) {
        invalid(details, field.id, `${field.label} is required`);
      }

      if (selected.some((item) => !field.options.includes(item))) {
        invalid(details, field.id, "Choose one of the listed options");
      }

      stored.push({
        fieldId: field.id,
        label: field.label,
        type: field.type,
        value: selected,
      });
      continue;
    }

    const value = typeof raw === "string" ? raw.trim() : "";

    if (field.required && value === "") {
      invalid(details, field.id, `${field.label} is required`);
    }

    if (value !== "") {
      if (choiceTypes.has(field.type) && !field.options.includes(value)) {
        invalid(details, field.id, "Choose one of the listed options");
      }

      if (field.type === "email" && !z.email().safeParse(value).success) {
        invalid(details, field.id, "Enter a valid email");
      }

      if (field.type === "phone" && !phonePattern.test(value)) {
        invalid(details, field.id, "Enter a valid phone number");
      }

      if (field.type === "number" && !numberPattern.test(value)) {
        invalid(details, field.id, "Enter a valid number");
      }

      if (field.type === "date" && !isRealDate(value)) {
        invalid(details, field.id, "Choose a valid date");
      }

      const limit = textLimit[field.type];

      if (limit && value.length > limit) {
        invalid(details, field.id, `${field.label} is too long`);
      }
    }

    if (!attendeeName && field.type === "short_text" && value) {
      attendeeName = value;
    }

    if (!attendeeEmail && field.type === "email" && value) {
      attendeeEmail = value.toLowerCase();
    }

    if (!attendeePhone && field.type === "phone" && value) {
      attendeePhone = value;
    }

    stored.push({
      fieldId: field.id,
      label: field.label,
      type: field.type,
      value,
    });
  }

  if (!attendeeName) {
    attendeeName = "Participant";
  }

  return { details, stored, attendeeName, attendeeEmail, attendeePhone };
};

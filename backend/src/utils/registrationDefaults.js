import crypto from "crypto";

export const localDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const isRealDate = (value) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
};

const field = (label, type, required) => ({
  id: crypto.randomUUID(),
  label,
  type,
  required,
  options: [],
});

export const buildDefaultRegistration = (event) => ({
  fields: [
    field("Full name", "short_text", true),
    field("Email", "email", true),
    field("Phone", "phone", false),
  ],
  registrationOpens: localDateString(),
  registrationCloses: event.date,
  registrationLimit: 100,
  categories: [
    {
      id: crypto.randomUUID(),
      name: "General",
      quantity: 100,
      sold: 0,
    },
  ],
});

export const resolveRegistration = (event) => {
  const defaults = buildDefaultRegistration(event);
  const savedTickets = Array.isArray(event.tickets) ? event.tickets : [];

  return {
    registrationForm: Array.isArray(event.registrationForm)
      ? event.registrationForm
      : defaults.fields,
    tickets:
      savedTickets.length > 0
        ? savedTickets.map((ticket) => ({
            id: ticket.id,
            name: ticket.name,
            quantity: ticket.quantity,
            sold: ticket.sold ?? 0,
          }))
        : defaults.categories,
    registrationOpens: event.registrationOpens || defaults.registrationOpens,
    registrationCloses: event.registrationCloses || defaults.registrationCloses,
    registrationLimit: event.registrationLimit ?? defaults.registrationLimit,
    registrationCount: event.registrationCount ?? 0,
  };
};

export const isRegistrationConfigured = (event) =>
  Array.isArray(event.registrationForm) &&
  Array.isArray(event.tickets) &&
  event.tickets.length > 0 &&
  Boolean(event.registrationOpens) &&
  Boolean(event.registrationCloses) &&
  Number.isInteger(event.registrationLimit);

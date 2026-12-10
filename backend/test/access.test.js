import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import test from "node:test";
import mongoose from "mongoose";
import { app } from "../src/app.js";
import { connectDb } from "../src/config/db.js";
import { Event } from "../src/models/event.model.js";
import { Organization } from "../src/models/organization.model.js";
import { Registration } from "../src/models/registration.model.js";
import { ensureAdmin } from "../src/services/admin.service.js";

const stamp = Date.now();
const password = "password1";
const orgIds = [];
const eventIds = [];

const cookieFrom = (response) =>
  response.headers.getSetCookie().map((item) => item.split(";")[0]).join("; ");

let base = "";
let server;

const request = (urlPath, options = {}) =>
  fetch(`${base}${urlPath}`, {
    ...options,
    headers: {
      ...(options.body instanceof FormData ? {} : options.body ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    },
  });

test.before(async () => {
  await connectDb();
  await ensureAdmin();
  server = app.listen(0);
  base = `http://127.0.0.1:${server.address().port}/api`;
});

test.after(async () => {
  await Registration.deleteMany({ eventId: { $in: eventIds } });
  await Event.deleteMany({ _id: { $in: eventIds } });
  await Organization.deleteMany({ _id: { $in: orgIds } });
  await mongoose.disconnect();

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

const registerOrg = async (label) => {
  const response = await request("/auth/register", {
    method: "POST",
    body: JSON.stringify({
      name: `Bonus ${label}`,
      email: `bonus-${label}-${stamp}@example.com`,
      phone: "9988776655",
      password,
      description: "Temporary organization for tests.",
    }),
  });
  const body = await response.json();
  assert.equal(response.status, 201, body.message);
  orgIds.push(body.data.id);
  return cookieFrom(response);
};

test("another organization cannot open an event, and a bad id is not found", async () => {
  const owner = await registerOrg("owner");
  const other = await registerOrg("other");
  const created = await request("/events", {
    method: "POST",
    headers: { cookie: owner },
    body: JSON.stringify({
      name: "Isolation Check",
      description: "Temporary event for access checks.",
      category: "Meetup",
      date: "2027-09-01",
      startTime: "10:00",
      endTime: "12:00",
      mode: "offline",
      venue: "Hall",
      organizerName: "Bonus Owner",
      contactEmail: "owner@example.com",
      contactPhone: "9988776655",
    }),
  });
  const createdBody = await created.json();
  assert.equal(created.status, 201, createdBody.message);
  eventIds.push(createdBody.data.id);

  const hidden = await request(`/events/${createdBody.data.id}`, { headers: { cookie: other } });
  assert.equal(hidden.status, 404);

  const guest = await request(`/events/${createdBody.data.id}`);
  assert.equal(guest.status, 401);

  const missing = await request("/events/not-an-id", { headers: { cookie: owner } });
  assert.equal(missing.status, 404);
});

test("one seat can only be taken once", async () => {
  const owner = await registerOrg("capacity");
  const created = await request("/events", {
    method: "POST",
    headers: { cookie: owner },
    body: JSON.stringify({
      name: "Capacity Check Bonus",
      description: "Temporary event for the capacity test.",
      category: "Meetup",
      date: "2027-09-02",
      startTime: "10:00",
      endTime: "12:00",
      mode: "offline",
      venue: "Hall",
      organizerName: "Bonus Owner",
      contactEmail: "capacity@example.com",
      contactPhone: "9988776655",
    }),
  });
  const event = (await created.json()).data;
  assert.equal(created.status, 201);
  eventIds.push(event.id);

  const nameId = crypto.randomUUID();
  const emailId = crypto.randomUUID();
  const ticketId = crypto.randomUUID();
  const setup = await request(`/events/${event.id}/registration`, {
    method: "PUT",
    headers: { cookie: owner },
    body: JSON.stringify({
      fields: [
        { id: nameId, label: "Full name", type: "short_text", required: true, options: [] },
        { id: emailId, label: "Email", type: "email", required: true, options: [] },
      ],
      registrationOpens: "2026-12-01",
      registrationCloses: "2027-09-02",
      registrationLimit: 1,
      categories: [{ id: ticketId, name: "General", quantity: 1 }],
    }),
  });
  assert.equal(setup.status, 200);
  const published = await request(`/events/${event.id}/publish`, {
    method: "POST",
    headers: { cookie: owner },
  });
  assert.equal(published.status, 200);

  const register = (label) =>
    request(`/public/events/${event.slug}/registrations`, {
      method: "POST",
      body: JSON.stringify({
        ticketCategoryId: ticketId,
        answers: [
          { fieldId: nameId, value: label },
          { fieldId: emailId, value: `${label}@example.com` },
        ],
      }),
    });

  const [first, second] = await Promise.all([register("asha"), register("meera")]);
  const statuses = [first.status, second.status].sort();
  assert.deepEqual(statuses, [201, 409]);
});

test("a registration file is stored locally until Cloudinary credentials are added", async () => {
  const owner = await registerOrg("files");
  const created = await request("/events", {
    method: "POST",
    headers: { cookie: owner },
    body: JSON.stringify({
      name: "File Check",
      description: "Temporary event for the file upload test.",
      category: "Meetup",
      date: "2027-09-03",
      startTime: "10:00",
      endTime: "12:00",
      mode: "offline",
      venue: "Hall",
      organizerName: "Bonus Owner",
      contactEmail: "files@example.com",
      contactPhone: "9988776655",
    }),
  });
  const event = (await created.json()).data;
  eventIds.push(event.id);
  const ticketId = crypto.randomUUID();
  await request(`/events/${event.id}/registration`, {
    method: "PUT",
    headers: { cookie: owner },
    body: JSON.stringify({
      fields: [
        { id: crypto.randomUUID(), label: "Full name", type: "short_text", required: true, options: [] },
        { id: crypto.randomUUID(), label: "Email", type: "email", required: true, options: [] },
      ],
      registrationOpens: "2026-12-01",
      registrationCloses: "2027-09-03",
      registrationLimit: 5,
      categories: [{ id: ticketId, name: "General", quantity: 5 }],
    }),
  });
  await request(`/events/${event.id}/publish`, { method: "POST", headers: { cookie: owner } });

  const form = new FormData();
  form.set("file", new File(["bonus-file"], "notes.pdf", { type: "application/pdf" }));
  const uploaded = await request(`/public/events/${event.slug}/files`, { method: "POST", body: form });
  const uploadedBody = await uploaded.json();
  assert.equal(uploaded.status, 201, uploadedBody.message);
  assert.match(uploadedBody.data.url, /\/uploads\/registrations\/.+\.pdf$/);
  const filename = uploadedBody.data.url.split("/").pop();
  await fs.unlink(path.resolve("uploads", "registrations", filename));
});

test("admin can deactivate an organization and take an event down", async () => {
  const owner = await registerOrg("admin");
  const created = await request("/events", {
    method: "POST",
    headers: { cookie: owner },
    body: JSON.stringify({
      name: "Takedown Check",
      description: "Temporary event for the admin test.",
      category: "Meetup",
      date: "2027-09-04",
      startTime: "10:00",
      endTime: "12:00",
      mode: "offline",
      venue: "Hall",
      organizerName: "Bonus Owner",
      contactEmail: "admin-test@example.com",
      contactPhone: "9988776655",
    }),
  });
  const event = (await created.json()).data;
  eventIds.push(event.id);
  await request(`/events/${event.id}/registration`, {
    method: "PUT",
    headers: { cookie: owner },
    body: JSON.stringify({
      fields: [
        { id: crypto.randomUUID(), label: "Email", type: "email", required: true, options: [] },
      ],
      registrationOpens: "2026-12-01",
      registrationCloses: "2027-09-04",
      registrationLimit: 5,
      categories: [{ id: crypto.randomUUID(), name: "General", quantity: 5 }],
    }),
  });
  await request(`/events/${event.id}/publish`, { method: "POST", headers: { cookie: owner } });

  const adminLogin = await request("/admin/login", {
    method: "POST",
    body: JSON.stringify({ email: "admin@eventflow.local", password: "adminpass1" }),
  });
  assert.equal(adminLogin.status, 200);
  const adminCookie = cookieFrom(adminLogin);

  const organizationId = orgIds.at(-1);
  const deactivated = await request(`/admin/organizations/${organizationId}/deactivate`, {
    method: "POST",
    headers: { cookie: adminCookie },
  });
  assert.equal(deactivated.status, 200);

  const blocked = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify({
      email: `bonus-admin-${stamp}@example.com`,
      password,
    }),
  });
  assert.equal(blocked.status, 403);

  const takenDown = await request(`/admin/events/${event.id}/takedown`, {
    method: "POST",
    headers: { cookie: adminCookie },
  });
  assert.equal(takenDown.status, 200);
  const hidden = await request(`/public/events/${event.slug}`);
  assert.equal(hidden.status, 404);

  const restored = await request(`/admin/events/${event.id}/restore`, {
    method: "POST",
    headers: { cookie: adminCookie },
  });
  assert.equal(restored.status, 200);
  await request(`/admin/organizations/${organizationId}/activate`, {
    method: "POST",
    headers: { cookie: adminCookie },
  });
});

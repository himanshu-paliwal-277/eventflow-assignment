import { Router } from "express";
import {
  cancelEvent,
  closeRegistrations,
  createEvent,
  deleteEvent,
  getEvent,
  listEvents,
  reopenRegistrations,
  unpublishEvent,
  updateEvent,
} from "../controllers/event.controller.js";
import { saveLandingPage } from "../controllers/landing.controller.js";
import {
  exportParticipants,
  getParticipant,
  listParticipants,
} from "../controllers/participants.controller.js";
import { publishEvent, saveRegistrationSetup } from "../controllers/registration.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { eventSchema } from "../schema/event.schema.js";
import { landingPageSchema } from "../schema/landing.schema.js";
import { participantQuerySchema } from "../schema/participant.schema.js";
import { registrationSetupSchema } from "../schema/registration.schema.js";

export const eventRouter = Router();

const eventImages = upload.fields([
  { name: "banner", maxCount: 1 },
  { name: "logo", maxCount: 1 },
]);

eventRouter.use(requireAuth);
eventRouter.get("/", listEvents);
eventRouter.post("/", eventImages, validate(eventSchema), createEvent);
eventRouter.get("/:id", getEvent);
eventRouter.patch("/:id", eventImages, validate(eventSchema), updateEvent);
eventRouter.put("/:id/landing-page", validate(landingPageSchema), saveLandingPage);
eventRouter.put(
  "/:id/registration",
  validate(registrationSetupSchema),
  saveRegistrationSetup
);
eventRouter.post("/:id/publish", publishEvent);
eventRouter.post("/:id/unpublish", unpublishEvent);
eventRouter.post("/:id/cancel", cancelEvent);
eventRouter.post("/:id/close-registrations", closeRegistrations);
eventRouter.post("/:id/reopen-registrations", reopenRegistrations);
eventRouter.delete("/:id", deleteEvent);
eventRouter.get(
  "/:id/participants/export",
  validate(participantQuerySchema),
  exportParticipants
);
eventRouter.get("/:id/participants", validate(participantQuerySchema), listParticipants);
eventRouter.get("/:id/participants/:registrationId", getParticipant);

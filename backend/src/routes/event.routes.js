import { Router } from "express";
import {
  createEvent,
  getEvent,
  listEvents,
  updateEvent,
} from "../controllers/event.controller.js";
import { saveLandingPage } from "../controllers/landing.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { eventSchema } from "../schema/event.schema.js";
import { landingPageSchema } from "../schema/landing.schema.js";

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

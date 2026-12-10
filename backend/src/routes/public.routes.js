import { Router } from "express";
import {
  getPublicEvent,
  getRegistrationConfirmation,
  registerForEvent,
} from "../controllers/registration.controller.js";
import { validate } from "../middlewares/validate.middleware.js";
import { publicRegistrationSchema } from "../schema/registration.schema.js";

export const publicRouter = Router();

publicRouter.get("/events/:slug", getPublicEvent);
publicRouter.post(
  "/events/:slug/registrations",
  validate(publicRegistrationSchema),
  registerForEvent
);
publicRouter.get("/registrations/:code", getRegistrationConfirmation);

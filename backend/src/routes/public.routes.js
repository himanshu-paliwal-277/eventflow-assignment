import { Router } from "express";
import {
  getPublicEvent,
  getRegistrationConfirmation,
  registerForEvent,
  uploadRegistrationFile,
} from "../controllers/registration.controller.js";
import { registrationFileUpload } from "../middlewares/upload.middleware.js";
import { validate } from "../middlewares/validate.middleware.js";
import { publicRegistrationSchema } from "../schema/registration.schema.js";

export const publicRouter = Router();

publicRouter.get("/events/:slug", getPublicEvent);
publicRouter.post(
  "/events/:slug/files",
  registrationFileUpload.single("file"),
  uploadRegistrationFile
);
publicRouter.post(
  "/events/:slug/registrations",
  validate(publicRegistrationSchema),
  registerForEvent
);
publicRouter.get("/registrations/:code", getRegistrationConfirmation);

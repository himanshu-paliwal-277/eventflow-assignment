import { Router } from "express";
import { uploadContentImage } from "../controllers/landing.controller.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { upload } from "../middlewares/upload.middleware.js";

export const uploadRouter = Router();

uploadRouter.post("/image", requireAuth, upload.single("image"), uploadContentImage);

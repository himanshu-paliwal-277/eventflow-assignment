import { uploadImage } from "../services/upload.service.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { findOwnedEvent } from "./event.controller.js";

export const saveLandingPage = asyncHandler(async (req, res) => {
  const event = await findOwnedEvent(req.organization._id, req.params.id);
  event.landingPage = req.validated.body;
  event.markModified("landingPage");
  await event.save();

  res.status(200).json({
    success: true,
    message: "Landing page saved",
    data: event.landingPage,
  });
});

export const uploadContentImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, "Choose an image");
  }

  const image = await uploadImage(req.file.buffer, "landing", req.file.mimetype);

  res.status(201).json({
    success: true,
    message: "Image uploaded",
    data: { url: image.url },
  });
});

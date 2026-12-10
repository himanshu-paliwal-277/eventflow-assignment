import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const storage = multer.memoryStorage();

const allowedTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const fileFilter = (req, file, callback) => {
  if (allowedTypes.has(file.mimetype)) {
    callback(null, true);
    return;
  }

  callback(new ApiError(400, "Logo must be a JPG, PNG, WEBP, or GIF image"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

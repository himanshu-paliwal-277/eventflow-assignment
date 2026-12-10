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

  callback(new ApiError(400, "Image must be a JPG, PNG, WEBP, or GIF"));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

const documentTypes = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);

export const registrationFileUpload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (documentTypes.has(file.mimetype)) {
      callback(null, true);
      return;
    }

    callback(new ApiError(400, "File must be a JPG, PNG, WEBP, or PDF"));
  },
});

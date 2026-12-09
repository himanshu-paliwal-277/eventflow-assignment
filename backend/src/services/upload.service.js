import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";

export const uploadImage = (buffer, folder = "eventflow") => {
  if (!isCloudinaryConfigured) {
    throw new ApiError(500, "Cloudinary is not configured");
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          reject(new ApiError(500, "Image upload failed"));
          return;
        }

        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

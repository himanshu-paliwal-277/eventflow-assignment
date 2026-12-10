import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const extensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const uploadToCloudinary = (buffer, folder) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `eventflow/${folder}`, resource_type: "image" },
      (error, result) => {
        if (error || !result) {
          reject(new ApiError(500, "Image upload failed"));
          return;
        }

        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );

    stream.end(buffer);
  });

const uploadLocally = async (buffer, folder, mimetype) => {
  const extension = extensions[mimetype];

  if (!extension) {
    throw new ApiError(400, "Only image uploads are allowed");
  }

  const filename = `${crypto.randomUUID()}.${extension}`;
  const directory = path.resolve("uploads", folder);

  await fs.mkdir(directory, { recursive: true });
  await fs.writeFile(path.join(directory, filename), buffer);

  return {
    url: `http://localhost:${env.PORT}/uploads/${folder}/${filename}`,
    publicId: null,
  };
};

export const uploadImage = (buffer, folder = "eventflow", mimetype) => {
  if (isCloudinaryConfigured) {
    return uploadToCloudinary(buffer, folder);
  }

  return uploadLocally(buffer, folder, mimetype);
};

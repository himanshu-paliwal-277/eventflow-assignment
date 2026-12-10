import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { cloudinary, isCloudinaryConfigured } from "../config/cloudinary.js";
import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

const imageExtensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
};

const documentExtensions = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "application/pdf": "pdf",
};

const uploadToCloudinary = (buffer, folder, resourceType) =>
  new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder: `eventflow/${folder}`, resource_type: resourceType },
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

const uploadLocally = async (buffer, folder, mimetype, allowed) => {
  const extension = allowed[mimetype];

  if (!extension) {
    throw new ApiError(400, "This file type is not allowed");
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
    return uploadToCloudinary(buffer, folder, "image");
  }

  return uploadLocally(buffer, folder, mimetype, imageExtensions);
};

export const uploadDocument = (buffer, folder = "registrations", mimetype) => {
  if (isCloudinaryConfigured) {
    return uploadToCloudinary(buffer, folder, "auto");
  }

  return uploadLocally(buffer, folder, mimetype, documentExtensions);
};

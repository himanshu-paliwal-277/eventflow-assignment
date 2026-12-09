import mongoose from "mongoose";
import { isCloudinaryConfigured } from "../config/cloudinary.js";
import { isMailConfigured } from "../config/mail.js";

export const getHealth = (req, res) => {
  const databaseReady = mongoose.connection.readyState === 1;

  res.status(200).json({
    success: true,
    message: "Server is running",
    data: {
      database: databaseReady ? "connected" : "disconnected",
      cloudinary: isCloudinaryConfigured ? "configured" : "not_configured",
      mail: isMailConfigured ? "configured" : "not_configured",
    },
  });
};

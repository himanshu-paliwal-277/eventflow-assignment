import { env } from "../config/env.js";
import { ApiError } from "../utils/ApiError.js";

export const errorHandler = (err, req, res, next) => {
  if (res.headersSent) {
    next(err);
    return;
  }

  if (err.name === "MulterError" && err.code === "LIMIT_FILE_SIZE") {
    res.status(400).json({
      success: false,
      message:
        err.field === "file" ? "File must be 5 MB or smaller" : "Image must be 5 MB or smaller",
      details: null,
    });
    return;
  }

  if (err.code === 11000) {
    res.status(409).json({
      success: false,
      message: "An organization with this email already exists",
      details: null,
    });
    return;
  }

  const statusCode = err instanceof ApiError ? err.statusCode : 500;
  const message =
    err instanceof ApiError ? err.message : "Internal server error";

  res.status(statusCode).json({
    success: false,
    message,
    details: err instanceof ApiError ? err.details : null,
    ...(env.NODE_ENV === "development" && statusCode === 500
      ? { stack: err.stack }
      : {}),
  });
};

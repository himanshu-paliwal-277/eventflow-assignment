import { ZodError } from "zod";
import { ApiError } from "../utils/ApiError.js";

export const validate = (schema) => (req, res, next) => {
  try {
    const parsed = schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });

    req.validated = parsed;
    req.body = parsed.body ?? req.body;
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      next(new ApiError(400, "Validation failed", error.flatten()));
      return;
    }

    next(error);
  }
};

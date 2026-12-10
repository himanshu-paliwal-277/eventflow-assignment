import { z } from "zod";

const email = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Enter a valid email"));

const password = z
  .string()
  .min(8, "Password must be at least 8 characters")
  .max(72, "Password is too long");

const request = (body) =>
  z.object({
    body,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
  });

export const registerSchema = request(
  z.object({
    name: z
      .string()
      .trim()
      .min(2, "Organization name is required")
      .max(120, "Organization name is too long"),
    email,
    phone: z
      .string()
      .trim()
      .regex(/^[0-9+\-()\s]{8,20}$/, "Enter a valid phone number"),
    password,
    description: z
      .string()
      .trim()
      .max(500, "Description is too long")
      .optional()
      .default(""),
  })
);

export const loginSchema = request(
  z.object({
    email,
    password: z.string().min(1, "Password is required"),
  })
);

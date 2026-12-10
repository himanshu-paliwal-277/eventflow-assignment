import { z } from "zod";

const request = (body) =>
  z.object({
    body,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
  });

export const adminLoginSchema = request(
  z.object({
    email: z.string().trim().toLowerCase().pipe(z.email("Enter a valid email")),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
  })
);

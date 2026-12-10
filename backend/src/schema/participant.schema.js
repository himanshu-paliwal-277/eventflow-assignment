import { z } from "zod";
import { isRealDate } from "../utils/registrationDefaults.js";

const optionalText = (max) => z.string().trim().max(max).optional().default("");

export const participantQuerySchema = z.object({
  body: z.object({}).optional(),
  params: z.object({}).optional(),
  query: z
    .object({
      search: optionalText(120),
      ticketCategoryId: optionalText(80),
      from: optionalText(10),
      to: optionalText(10),
    })
    .superRefine((value, context) => {
      if (value.from && !isRealDate(value.from)) {
        context.addIssue({
          code: "custom",
          path: ["from"],
          message: "Choose a valid start date",
        });
      }

      if (value.to && !isRealDate(value.to)) {
        context.addIssue({
          code: "custom",
          path: ["to"],
          message: "Choose a valid end date",
        });
      }

      if (value.from && value.to && value.to < value.from) {
        context.addIssue({
          code: "custom",
          path: ["to"],
          message: "The end date must be on or after the start date",
        });
      }
    }),
});

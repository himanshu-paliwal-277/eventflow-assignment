import { z } from "zod";

const id = z.string().trim().min(1).max(80);
const choiceTypes = ["dropdown", "radio", "checkbox"];
const plainTypes = ["short_text", "long_text", "email", "phone", "number", "date", "file"];

const field = z.object({
  id,
  label: z.string().trim().min(1, "Field label is required").max(80),
  type: z.enum([...plainTypes, ...choiceTypes]),
  required: z.boolean(),
  options: z.array(z.string().trim().min(1).max(80)).max(20),
});

const request = (body) =>
  z.object({
    body,
    query: z.object({}).optional(),
    params: z.object({}).optional(),
  });

export const registrationSetupSchema = request(
  z
    .object({
      fields: z.array(field).min(1, "Add at least one field").max(20),
      registrationOpens: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose an opening date"),
      registrationCloses: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a closing date"),
      registrationLimit: z.number().int().min(1).max(100000),
      categories: z
        .array(
          z.object({
            id,
            name: z.string().trim().min(1, "Ticket name is required").max(80),
            quantity: z.number().int().min(1).max(100000),
          })
        )
        .min(1, "Add at least one ticket category")
        .max(20),
    })
    .superRefine((value, context) => {
      if (!value.fields.some((item) => item.type === "email")) {
        context.addIssue({
          code: "custom",
          path: ["fields"],
          message: "Add an email field so a confirmation can be sent",
        });
      }

      value.fields.forEach((item, index) => {
        const needsOptions = choiceTypes.includes(item.type);

        if (needsOptions && item.options.length < 2) {
          context.addIssue({
            code: "custom",
            path: ["fields", index, "options"],
            message: "Add at least two options",
          });
        }

        if (!needsOptions && item.options.length > 0) {
          context.addIssue({
            code: "custom",
            path: ["fields", index, "options"],
            message: "This field does not use options",
          });
        }
      });

      if (value.registrationCloses < value.registrationOpens) {
        context.addIssue({
          code: "custom",
          path: ["registrationCloses"],
          message: "The closing date must be on or after the opening date",
        });
      }

      const fieldIds = new Set(value.fields.map((item) => item.id));
      const categoryIds = new Set(value.categories.map((item) => item.id));

      if (fieldIds.size !== value.fields.length || categoryIds.size !== value.categories.length) {
        context.addIssue({
          code: "custom",
          path: ["fields"],
          message: "Each field and ticket needs its own id",
        });
      }
    })
);

export const publicRegistrationSchema = request(
  z.object({
    ticketCategoryId: z.string().trim().min(1, "Choose a ticket category"),
    answers: z
      .array(
        z.object({
          fieldId: id,
          value: z.union([z.string().max(2000), z.array(z.string().max(200)).max(20)]),
        })
      )
      .max(30),
  })
);

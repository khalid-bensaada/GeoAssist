const { z } = require("zod");

const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Date must be in YYYY-MM-DD format")
  .refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);

    return (
      !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value
    );
  }, "Invalid date");

const secteurStatsQuerySchema = z
  .object({
    debut: dateStringSchema.optional(),
    fin: dateStringSchema.optional(),
  })
  .refine((data) => !data.debut || !data.fin || data.debut <= data.fin, {
    message: "debut must be before fin",
    path: ["debut"],
  })
  .transform((data) => ({
    debut: data.debut ? new Date(`${data.debut}T00:00:00.000Z`) : undefined,
    fin: data.fin ? new Date(`${data.fin}T23:59:59.999Z`) : undefined,
  }));

module.exports = { secteurStatsQuerySchema };

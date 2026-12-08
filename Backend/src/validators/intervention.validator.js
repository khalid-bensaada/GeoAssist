const { z } = require("zod");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const createInterventionSchema = z.object({
  titre: z.string().trim().min(1, "Titre is required"),
  description: z.string().trim().min(1, "Description is required"),
  site: objectIdSchema,
  
});

module.exports = { createInterventionSchema };
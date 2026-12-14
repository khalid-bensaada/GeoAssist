const { z } = require("zod");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const createInterventionSchema = z.object({
  titre: z.string().trim().min(1, "Titre is required"),
  description: z.string().trim().min(1, "Description is required"),
  site: objectIdSchema,
});

const proximiteQuerySchema = z.object({
  rayon: z
    .string()
    .trim()
    .min(1, "Rayon is required")
    .transform(Number)
    .pipe(
      z
        .number()
        .min(0.1, "Rayon must be >= 0.1 km")
        .max(50, "Rayon must be <= 50 km"),
    ),
});

const interventionIdParamSchema = z.object({
  id: objectIdSchema,
});

const prendreEnChargeSchema = z.object({
  rayon: z
    .number({
      required_error: "Rayon is required",
      invalid_type_error: "Rayon must be a number",
    })
    .min(0.1, "Rayon must be >= 0.1 km")
    .max(50, "Rayon must be <= 50 km"),
});

const changerStatutSchema = z.object({
  statut: z.enum(["en_cours", "terminee"], {
    message: "Statut must be en_cours or terminee",
  }),
});

const addNoteSchema = z.object({
  texte: z
    .string()
    .trim()
    .min(1, "Texte is required")
    .max(1000, "Texte must be at most 1000 characters"),
});

module.exports = {
  createInterventionSchema,
  proximiteQuerySchema,
  interventionIdParamSchema,
  prendreEnChargeSchema,
  changerStatutSchema,
  addNoteSchema,
};

const { z } = require("zod");

const objectIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");

const locationSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([
    z.number().min(-180, "Longitude must be >= -180").max(180, "Longitude must be <= 180"),
    z.number().min(-90, "Latitude must be >= -90").max(90, "Latitude must be <= 90"),
  ]),
});

const nameSchema = z.string().trim().min(1, "Name is required");
const adresseSchema = z.string().trim().min(1, "Adresse is required");

const createSiteSchema = z.object({
  name: nameSchema,
  adresse: adresseSchema,
  secteur: objectIdSchema,
  location: locationSchema,
});

const updateSiteSchema = z
  .object({
    name: nameSchema,
    adresse: adresseSchema,
    secteur: objectIdSchema,
    location: locationSchema,
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

module.exports = { createSiteSchema, updateSiteSchema };
const { z } = require("zod");

const locationSchema = z.object({
  type: z.literal("Point"),
  coordinates: z.tuple([
    z
      .number()
      .min(-180, "Longitude must be >= -180")
      .max(180, "Longitude must be <= 180"),
    z
      .number()
      .min(-90, "Latitude must be >= -90")
      .max(90, "Latitude must be <= 90"),
  ]),
});

const updateLocationSchema = z.object({
  location: locationSchema,
});

const updateAvailabilitySchema = z.object({
  disponible: z.boolean({
    required_error: "Disponible is required",
    invalid_type_error: "Disponible must be a boolean",
  }),
});

module.exports = { updateLocationSchema, updateAvailabilitySchema };

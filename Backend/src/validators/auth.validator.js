const { z } = require("zod");

const loginSchema = z.object({
  email: z.string().trim().min(1, "u need email").email("invalid email"),
  password: z.string().min(1, "u need password"),
});

module.exports = { loginSchema };
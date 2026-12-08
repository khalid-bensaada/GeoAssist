const User = require("../models/User");
const { verifyToken } = require("../utils/jwt");
const asyncHandler = require("../utils/asyncHandler");

function createUnauthorizedError(message) {
  const error = new Error(message);
  error.statusCode = 401;
  return error;
}

const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw createUnauthorizedError("Authentication required");
  }

  const token = header.split(" ")[1];

  let payload;
  try {
    payload = verifyToken(token);
  } catch (error) {
    throw createUnauthorizedError("Invalid or expired token");
  }

  const user = await User.findById(payload.sub);

  if (!user) {
    throw createUnauthorizedError("User no longer exists");
  }

  req.user = user;
  next();
});

module.exports = { protect };

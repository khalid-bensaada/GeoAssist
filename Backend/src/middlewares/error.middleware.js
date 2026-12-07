const AppError = require("../utils/AppError");

const notFound = (req, res, next) => {
  next(new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404));
};

const errorHandler = (err, req, res, next) => {
  let statusCode = 500;
  let message = "Internal server error";
  let details;

  if (err instanceof AppError) {
    statusCode = err.statusCode;
    message = err.message;
    details = err.details;
  } else if (err.name === "ValidationError") {
    statusCode = 400;
    message = "Invalid data";
    details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
  } else if (err.name === "CastError") {
    statusCode = 400;
    message = "Invalid identifier or value";
  } else if (err.type === "entity.parse.failed") {
    statusCode = 400;
    message = "Invalid JSON";
  } else if (err.code === 11000) {
    statusCode = 409;
    message = "Value already in use";
  } else if (
    err.name === "JsonWebTokenError" ||
    err.name === "TokenExpiredError"
  ) {
    statusCode = 401;
    message = "Invalid or expired session";
  } else {
    console.error(err);
  }

  res.status(statusCode).json({ success: false, message, details });
};

module.exports = { notFound, errorHandler };

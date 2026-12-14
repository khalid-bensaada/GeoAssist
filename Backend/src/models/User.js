const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { ROLES } = require("../utils/constants");
const pointSchema = require("./schemas/point.schema");

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: true,
    select: false,
  },

  role: {
    type: String,
    enum: ROLES,
    required: true,
  },

  disponible: {
    type: Boolean,
    default: true,
  },

  location: {
    type: pointSchema,
  },

  positionUpdatedAt: {
    type: Date,
  },

  missionActive: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Intervention",
    default: null,
  },
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

module.exports = mongoose.model("User", userSchema);

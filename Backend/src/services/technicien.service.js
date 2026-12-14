const User = require("../models/User");

function updatePosition(userId, location) {
  return User.findByIdAndUpdate(
    userId,
    { location, positionUpdatedAt: new Date() },
    { new: true, runValidators: true },
  ).select("-password");
}

function updateDisponibilite(userId, disponible) {
  return User.findByIdAndUpdate(
    userId,
    { disponible },
    { new: true, runValidators: true },
  ).select("-password");
}

module.exports = { updatePosition, updateDisponibilite };

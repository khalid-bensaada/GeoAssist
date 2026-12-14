const technicienService = require("../services/technicien.service");
const asyncHandler = require("../utils/asyncHandler");

const updatePosition = asyncHandler(async (req, res) => {
  const user = await technicienService.updatePosition(
    req.user._id,
    req.body.location,
  );

  res.status(200).json({ user });
});

const updateDisponibilite = asyncHandler(async (req, res) => {
  const user = await technicienService.updateDisponibilite(
    req.user._id,
    req.body.disponible,
  );

  res.status(200).json({ user });
});

module.exports = { updatePosition, updateDisponibilite };

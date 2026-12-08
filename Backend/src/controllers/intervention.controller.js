const interventionService = require("../services/intervention.service");
const asyncHandler = require("../utils/asyncHandler");

const create = asyncHandler(async (req, res) => {
  const intervention = await interventionService.create(req.user._id, req.body);

  res.status(201).json({ intervention });
});

const list = asyncHandler(async (req, res) => {
  const { statut, secteur } = req.query;
  const interventions = await interventionService.list(req.user, {
    statut,
    secteur,
  });

  res.status(200).json({ interventions });
});

const getById = asyncHandler(async (req, res) => {
  const intervention = await interventionService.getById(
    req.user,
    req.params.id,
  );

  res.status(200).json({ intervention });
});

module.exports = { create, list, getById };

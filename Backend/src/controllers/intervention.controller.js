const interventionService = require("../services/intervention.service");
const proximiteService = require("../services/proximite.service");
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

const proches = asyncHandler(async (req, res) => {
  const interventions = await proximiteService.rechercher(
    req.user,
    req.validatedQuery.rayon,
  );

  res.status(200).json({ interventions });
});

const getById = asyncHandler(async (req, res) => {
  const intervention = await interventionService.getById(
    req.user,
    req.params.id,
  );

  res.status(200).json({ intervention });
});

const prendreEnCharge = asyncHandler(async (req, res) => {
  const intervention = await interventionService.prendreEnCharge(
    req.user,
    req.params.id,
    req.body.rayon,
  );

  res.status(200).json({ intervention });
});

const changerStatut = asyncHandler(async (req, res) => {
  const intervention = await interventionService.changerStatut(
    req.user,
    req.params.id,
    req.body.statut,
  );

  res.status(200).json({ intervention });
});

const addNote = asyncHandler(async (req, res) => {
  const note = await interventionService.addNote(
    req.user,
    req.params.id,
    req.body.texte,
  );

  res.status(201).json({ note });
});

module.exports = {
  create,
  list,
  proches,
  getById,
  prendreEnCharge,
  changerStatut,
  addNote,
};

const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");
const AppError = require("../utils/AppError");
const { ROLES } = require("../utils/constants");
const { STATUTS } = require("../utils/constants");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

function buildOwnerShipFilter(user) {
  if (user.role === ROLES.CLIENT) {
    return { client: user._id };
  }

  return { technicien: user._id };
}

async function create(clientId, data) {
  const site = await Site.findOne({ _id: data.site, client: clientId });

  if (!site) {
    throw new AppError("Site not found", 404);
  }

  const secteurActif = await Secteur.exists({ _id: site.secteur, actif: true });

  if (!secteurActif) {
    throw new AppError("Secteur not found or inactive", 400);
  }

  const intervention = await Intervention.create({
    titre: data.titre,
    description: data.description,
    client: clientId,
    site: site._id,
    secteur: site.secteur,
    location: site.location,
    historique: [
      {
        statut: STATUTS.A_PRENDRE_EN_CHARGE,
        acteur: clientId,
        date: new Date(),
      },
    ],
  });

  return intervention;
}

function list(user, filtres = {}) {
  const filter = buildOwnershipFilter(user);

  if (filtres.statut !== undefined) {
    const isKnownStatut =
      typeof filtres.statut === "string" &&
      Object.values(STATUTS).includes(filtres.statut);

    if (!isKnownStatut) {
      throw new AppError("Unknown statut", 400);
    }

    filter.statut = filtres.statut;
  }

  if (filtres.secteur !== undefined) {
    const isValidSecteur =
      typeof filtres.secteur === "string" &&
      OBJECT_ID_REGEX.test(filtres.secteur);

    if (!isValidSecteur) {
      throw new AppError("Invalid secteur", 400);
    }

    filter.secteur = filtres.secteur;
  }

  return Intervention.find(filter)
    .select("-notes -historique")
    .populate("site")
    .populate("secteur")
    .sort({ createdAt: -1 });
}

async function getById(user, id) {
  const filter = { _id: id, ...buildOwnershipFilter(user) };

  const intervention = await Intervention.findOne(filter)
    .populate("site")
    .populate("secteur")
    .populate({ path: "historique.acteur", select: "name role" })
    .populate({ path: "notes.auteur", select: "name role" });

  if (!intervention) {
    throw new AppError("Intervention not found", 404);
  }

  return intervention;
}

module.exports = { create, list, getById };

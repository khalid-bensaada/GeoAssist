const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");
const AppError = require("../utils/AppError");
const { ROLES, STATUTS } = require("../utils/constants");
const User = require("../models/User");
const {
  verifierEligibilite,
  construireMiseAJourPriseEnCharge,
  verifierTransition,
} = require("./intervention.rules");

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;
const EARTH_RADIUS_KM = 6378.1;

function buildOwnershipFilter(user) {
  if (user.role === ROLES.CLIENT) {
    return { client: user._id };
  }

  return { technicien: user._id };
}

async function releaseTechnicien(technicienId, interventionId) {
  await User.updateOne(
    { _id: technicienId, missionActive: interventionId },
    { $set: { missionActive: null } },
  );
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
    .populate({ path: "technicien", select: "name" })
    .populate({ path: "historique.acteur", select: "name role" })
    .populate({ path: "notes.auteur", select: "name role" });

  if (!intervention) {
    throw new AppError("Intervention not found", 404);
  }

  return intervention;
}

async function prendreEnCharge(technicien, id, rayonKm) {
  verifierEligibilite(technicien);

  const reservedTechnicien = await User.findOneAndUpdate(
    {
      _id: technicien._id,
      disponible: true,
      missionActive: null,
      "location.coordinates.1": { $exists: true },
    },
    { $set: { missionActive: id } },
    { new: true },
  );

  if (!reservedTechnicien) {
    throw new AppError(
      "Technician is not available, already has an active mission, or has no position",
      409,
    );
  }

  let intervention;

  try {
    intervention = await Intervention.findOneAndUpdate(
      {
        _id: id,
        statut: STATUTS.A_PRENDRE_EN_CHARGE,
        technicien: null,
        location: {
          $geoWithin: {
            $centerSphere: [
              reservedTechnicien.location.coordinates,
              rayonKm / EARTH_RADIUS_KM,
            ],
          },
        },
      },
      construireMiseAJourPriseEnCharge(technicien._id, new Date()),
      { new: true },
    ).select("-historique -notes");
  } catch (error) {
    await releaseTechnicien(technicien._id, id);
    throw error;
  }

  if (!intervention) {
    await releaseTechnicien(technicien._id, id);

    const exists = await Intervention.exists({ _id: id });

    if (!exists) {
      throw new AppError("Intervention not found", 404);
    }

    throw new AppError(
      "Intervention is no longer available or is out of range",
      409,
    );
  }

  return intervention;
}

async function changerStatut(technicien, id, cible) {
  const intervention = await Intervention.findOne({
    _id: id,
    technicien: technicien._id,
  });

  if (!intervention) {
    throw new AppError("Intervention not found", 404);
  }

  verifierTransition(intervention.statut, cible);

  const now = new Date();

  const update = {
    $set: { statut: cible },
    $push: {
      historique: {
        statut: cible,
        acteur: technicien._id,
        date: now,
      },
    },
  };

  if (cible === STATUTS.TERMINEE) {
    update.$set.closedAt = now;
  }

  const updated = await Intervention.findOneAndUpdate(
    {
      _id: id,
      technicien: technicien._id,
      statut: intervention.statut,
    },
    update,
    { new: true },
  ).select("-historique -notes");

  if (!updated) {
    throw new AppError("Intervention status has changed, please retry", 409);
  }

  if (cible === STATUTS.TERMINEE) {
    await releaseTechnicien(technicien._id, id);
  }

  return updated;
}

async function addNote(user, id, texte) {
  const ownershipFilter = [{ client: user._id }, { technicien: user._id }];

  const intervention = await Intervention.findOneAndUpdate(
    {
      _id: id,
      statut: { $ne: STATUTS.TERMINEE },
      $or: ownershipFilter,
    },
    {
      $push: {
        notes: {
          texte,
          auteur: user._id,
          date: new Date(),
        },
      },
    },
    { new: true, runValidators: true },
  ).select("notes");

  if (!intervention) {
    const existing = await Intervention.findOne({
      _id: id,
      $or: ownershipFilter,
    }).select("statut");

    if (!existing) {
      throw new AppError("Intervention not found", 404);
    }

    throw new AppError("Cannot add a note to a closed intervention", 409);
  }

  return intervention.notes[intervention.notes.length - 1];
}

module.exports = {
  create,
  list,
  getById,
  prendreEnCharge,
  changerStatut,
  addNote,
};

const AppError = require("../utils/AppError");
const { STATUTS } = require("../utils/constants");
const { verifierTransition } = require("../utils/transition");

function hasLocation(location) {
  return (
    Array.isArray(location?.coordinates) && location.coordinates.length === 2
  );
}

function verifierEligibilite(technicien) {
  if (technicien.disponible !== true) {
    throw new AppError("Technician is not available", 409);
  }

  if (!hasLocation(technicien.location)) {
    throw new AppError("Technician position is not set", 409);
  }

  if (technicien.missionActive) {
    throw new AppError("Technician already has an active mission", 409);
  }
}

function construireMiseAJourPriseEnCharge(technicienId, date) {
  return {
    $set: {
      statut: STATUTS.AFFECTEE,
      technicien: technicienId,
    },
    $push: {
      historique: {
        statut: STATUTS.AFFECTEE,
        acteur: technicienId,
        date,
      },
    },
  };
}

module.exports = {
  verifierEligibilite,
  construireMiseAJourPriseEnCharge,
  verifierTransition,
};

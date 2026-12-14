const Intervention = require("../models/Intervention");
const { STATUTS } = require("../utils/constants");
const { verifierEligibilite } = require("./intervention.rules");

const MAX_RESULTS = 5;

function rechercher(technicien, rayonKm) {
  verifierEligibilite(technicien);

  const pipeline = [
    {
      $geoNear: {
        near: {
          type: "Point",
          coordinates: technicien.location.coordinates,
        },
        distanceField: "distanceMeters",
        maxDistance: rayonKm * 1000,
        spherical: true,
        query: { statut: STATUTS.A_PRENDRE_EN_CHARGE },
      },
    },
    { $limit: MAX_RESULTS },
    {
      $lookup: {
        from: "sites",
        localField: "site",
        foreignField: "_id",
        as: "site",
      },
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "secteur",
        foreignField: "_id",
        as: "secteur",
      },
    },
    { $unwind: "$site" },
    { $unwind: "$secteur" },
    {
      $project: {
        _id: 1,
        titre: 1,
        location: 1,
        "site.name": 1,
        secteur: {
          code: "$secteur.code",
          libelle: "$secteur.libelle",
        },
        distanceKm: {
          $round: [{ $divide: ["$distanceMeters", 1000] }, 2],
        },
      },
    },
  ];

  return Intervention.aggregate(pipeline);
}

module.exports = { rechercher };

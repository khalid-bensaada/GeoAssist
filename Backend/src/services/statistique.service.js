const mongoose = require("mongoose");
const Intervention = require("../models/Intervention");
const { STATUTS } = require("../utils/constants");

function parSecteur(clientId, debut, fin) {
  const match = { client: new mongoose.Types.ObjectId(clientId) };

  if (debut || fin) {
    match.createdAt = {};

    if (debut) {
      match.createdAt.$gte = debut;
    }

    if (fin) {
      match.createdAt.$lte = fin;
    }
  }

  const isTerminee = { $eq: ["$statut", STATUTS.TERMINEE] };

  const pipeline = [
    { $match: match },
    {
      $group: {
        _id: "$secteur",
        total: { $sum: 1 },
        termines: { $sum: { $cond: [isTerminee, 1, 0] } },
        delaiMoyen: {
          $avg: {
            $cond: [
              isTerminee,
              { $divide: [{ $subtract: ["$closedAt", "$createdAt"] }, 60000] },
              null,
            ],
          },
        },
      },
    },
    {
      $lookup: {
        from: "secteurs",
        localField: "_id",
        foreignField: "_id",
        as: "secteur",
      },
    },
    { $unwind: "$secteur" },
    {
      $project: {
        _id: 0,
        secteurId: "$_id",
        code: "$secteur.code",
        libelle: "$secteur.libelle",
        actif: "$secteur.actif",
        total: 1,
        termines: 1,
        delaiMoyenMinutes: { $round: ["$delaiMoyen", 0] },
      },
    },
    { $sort: { code: 1 } },
  ];

  return Intervention.aggregate(pipeline);
}

module.exports = { parSecteur };

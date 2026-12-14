const statistiqueService = require("../services/statistique.service");
const asyncHandler = require("../utils/asyncHandler");

const parSecteur = asyncHandler(async (req, res) => {
  const { debut, fin } = req.validatedQuery;

  const statistiques = await statistiqueService.parSecteur(
    req.user._id,
    debut,
    fin,
  );

  res.status(200).json({ statistiques });
});

module.exports = { parSecteur };

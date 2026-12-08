const secteurService = require("../services/secteur.service");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {

    const secteurs = await secteurService.list(req.query.actif);
    
    res.status(200).json({secteurs});
});

module.exports = {list};
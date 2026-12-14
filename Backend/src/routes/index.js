const express = require("express");
const authRoutes = require("./auth.routes");
const secteurRoutes = require("./secteur.routes");
const siteRoutes = require("./site.routes");
const interventionRoutes = require("./intervention.routes");
const technicienRoutes = require("./technicien.routes");
const statistiqueRoutes = require("./statistique.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/secteurs", secteurRoutes);
router.use("/sites", siteRoutes);
router.use("/interventions", interventionRoutes);
router.use("/techniciens", technicienRoutes);
router.use("/statistiques", statistiqueRoutes);

module.exports = router;

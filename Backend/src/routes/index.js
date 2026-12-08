const express = require("express");
const authRoutes = require("./auth.routes");
const secteurRoutes = require("./secteur.routes");
const siteRoutes = require("./site.routes");
const interventionRoutes = require("./intervention.routes");

const router = express.Router();

router.use("/auth", authRoutes);
router.use("/secteurs", secteurRoutes);
router.use("/sites", siteRoutes);
router.use("/interventions", interventionRoutes);

module.exports = router;

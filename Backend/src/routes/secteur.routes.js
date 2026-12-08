const express = require("express");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { ROLES } = require("../constants/roles");
const { list } = require("../controllers/secteur.controller");

const router = express.Router();

router.get("/", protect, authorize(ROLES.CLIENT), list);

module.exports = router;
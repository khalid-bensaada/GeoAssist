const express = require("express");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { ROLES } = require("../utils/constants");
const {
  secteurStatsQuerySchema,
} = require("../validators/statistique.validator");
const { parSecteur } = require("../controllers/statistique.controller");

const router = express.Router();

router.use(protect, authorize(ROLES.CLIENT));

router.get("/secteurs", validate(secteurStatsQuerySchema, "query"), parSecteur);

module.exports = router;

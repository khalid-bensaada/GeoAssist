const express = require("express");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { ROLES } = require("../constants/roles");
const {
  createInterventionSchema,
} = require("../validators/intervention.validator");
const {
  create,
  list,
  getById,
} = require("../controllers/intervention.controller");

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorize(ROLES.CLIENT),
  validate(createInterventionSchema),
  create,
);
router.get("/", authorize(ROLES.CLIENT, ROLES.TECHNICIEN), list);
router.get("/:id", authorize(ROLES.CLIENT, ROLES.TECHNICIEN), getById);

module.exports = router;

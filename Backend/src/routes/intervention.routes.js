const express = require("express");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { ROLES } = require("../utils/constants");
const {
  createInterventionSchema,
  proximiteQuerySchema,
  interventionIdParamSchema,
  prendreEnChargeSchema,
  changerStatutSchema,
  addNoteSchema,
} = require("../validators/intervention.validator");
const {
  create,
  list,
  proches,
  getById,
  prendreEnCharge,
  changerStatut,
  addNote,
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
router.get(
  "/proches",
  authorize(ROLES.TECHNICIEN),
  validate(proximiteQuerySchema, "query"),
  proches,
);
router.patch(
  "/:id/prise-en-charge",
  authorize(ROLES.TECHNICIEN),
  validate(interventionIdParamSchema, "params"),
  validate(prendreEnChargeSchema),
  prendreEnCharge,
);
router.patch(
  "/:id/statut",
  authorize(ROLES.TECHNICIEN),
  validate(interventionIdParamSchema, "params"),
  validate(changerStatutSchema),
  changerStatut,
);
router.post(
  "/:id/notes",
  authorize(ROLES.CLIENT, ROLES.TECHNICIEN),
  validate(interventionIdParamSchema, "params"),
  validate(addNoteSchema),
  addNote,
);
router.get("/:id", authorize(ROLES.CLIENT, ROLES.TECHNICIEN), getById);

module.exports = router;

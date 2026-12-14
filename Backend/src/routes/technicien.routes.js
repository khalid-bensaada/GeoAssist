const express = require("express");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { ROLES } = require("../utils/constants");
const {
  updateLocationSchema,
  updateAvailabilitySchema,
} = require("../validators/technicien.validator");
const {
  updatePosition,
  updateDisponibilite,
} = require("../controllers/technicien.controller");

const router = express.Router();

router.use(protect, authorize(ROLES.TECHNICIEN));

router.patch("/me/position", validate(updateLocationSchema), updatePosition);
router.patch(
  "/me/disponibilite",
  validate(updateAvailabilitySchema),
  updateDisponibilite,
);

module.exports = router;

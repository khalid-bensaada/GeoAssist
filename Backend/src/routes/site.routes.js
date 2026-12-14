const express = require("express");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { authorize } = require("../middlewares/role.middleware");
const { ROLES } = require("../utils/constants");
const {
  createSiteSchema,
  updateSiteSchema,
} = require("../validators/site.validator");
const { list, create, update } = require("../controllers/site.controller");

const router = express.Router();

router.use(protect, authorize(ROLES.CLIENT));

router.get("/", list);
router.post("/", validate(createSiteSchema), create);
router.patch("/:id", validate(updateSiteSchema), update);

module.exports = router;

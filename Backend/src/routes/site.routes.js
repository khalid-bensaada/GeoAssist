const validate = require("../middlewares/validate.middleware");
const { createSiteSchema, updateSiteSchema } = require("../validators/site.validator");

router.post("/", protect, validate(createSiteSchema), create);
router.patch("/:id", protect, validate(updateSiteSchema), update);
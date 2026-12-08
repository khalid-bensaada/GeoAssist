const express = require("express");
const validate = require("../middlewares/validate.middleware");
const { protect } = require("../middlewares/auth.middleware");
const { loginSchema } = require("../validators/auth.validator");
const { login, me } = require("../controllers/auth.controller");

const router = express.Router();

router.post("/login", validate(loginSchema), login);
router.get("/me", protect, me);


module.exports = router;

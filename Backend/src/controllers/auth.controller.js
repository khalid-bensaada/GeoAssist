const authService = require("../services/auth.service");
const asyncHandler = require("../utils/asyncHandler");

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { token, user } = await authService.login(email, password);

  res.status(200).json({ token, user });
});

const me = (req, res) => {
  res.status(200).json({ user: req.user });
};

module.exports = { login, me };

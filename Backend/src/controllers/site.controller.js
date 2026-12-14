const siteService = require("../services/site.service");
const asyncHandler = require("../utils/asyncHandler");

const list = asyncHandler(async (req, res) => {
  const sites = await siteService.list(req.user._id);

  res.status(200).json({ sites });
});

const create = asyncHandler(async (req, res) => {
  const site = await siteService.create(req.user._id, req.body);

  res.status(201).json({ site });
});

const update = asyncHandler(async (req, res) => {
  const site = await siteService.update(req.user._id, req.params.id, req.body);

  res.status(200).json({ site });
});

module.exports = { list, create, update };

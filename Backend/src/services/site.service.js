const Site = require("../models/Site");
const Secteur = require("../models/Secteur");
const Intervention = require("../models/Intervention");
const AppError = require("../utils/AppError");

async function verifierSecteurActif(secteurId) {
  const exists = await Secteur.exists({ _id: secteurId, actif: true });

  if (!exists) {
    throw new AppError("Secteur not found or inactive", 400);
  }
}

function list(clientId) {
  return Site.find({ client: clientId }).populate("secteur");
}

async function create(clientId, data) {
  await verifierSecteurActif(data.secteur);

  const site = await Site.create({
    name: data.name,
    adresse: data.adresse,
    secteur: data.secteur,
    location: data.location,
    client: clientId,
  });

  return site;
}

async function update(clientId, siteId, data) {
  const site = await Site.findOne({ _id: siteId, client: clientId });

  if (!site) {
    throw new AppError("Site not found", 404);
  }

  if (data.location !== undefined || data.secteur !== undefined) {
    const hasInterventions = await Intervention.exists({ site: siteId });

    if (hasInterventions) {
      throw new AppError(
        "Location and secteur cannot be changed once the site has interventions",
        409,
      );
    }
  }
  

  if (data.secteur !== undefined) {
    await verifierSecteurActif(data.secteur);
  }

  const fields = ["name", "adresse", "secteur", "location"];

  for (const field of fields) {
    if (data[field] !== undefined) {
      site[field] = data[field];
    }
  }

  await site.save();

  return site;
}

module.exports = { list, create, update };

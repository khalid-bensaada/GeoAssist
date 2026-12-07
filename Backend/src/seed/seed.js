const mongoose = require("mongoose");
const env = require("../config/env");
const User = require("../models/User");
const Secteur = require("../models/Secteur");
const Site = require("../models/Site");
const Intervention = require("../models/Intervention");
const { STATUTS } = require("../constants");

const MOT_DE_PASSE = "Password123!";
const pt = (lng, lat) => ({ type: "Point", coordinates: [lng, lat] });
const minutes = (n) => n * 60 * 1000;
const jours = (n) => n * 24 * 60 * 60 * 1000;

async function seed() {
  await mongoose.connect(env.mongoUri);
  await Promise.all([
    User.deleteMany(),
    Secteur.deleteMany(),
    Site.deleteMany(),
    Intervention.deleteMany(),
  ]);

  const [casaN, casaS, rabat] = await Secteur.create([
    { code: "CASA-N", libelle: "Casablanca Nord", actif: true },
    { code: "CASA-S", libelle: "Casablanca Sud", actif: true },
    { code: "RABAT", libelle: "Rabat (désactivé)", actif: false },
  ]);

  const centre = pt(-7.5898, 33.5731);
  const idMissionTech2 = new mongoose.Types.ObjectId();

  const [client1, client2, tech1, tech2] = await User.create([
    {
      nom: "Sara Client",
      email: "client1@geoassist.test",
      password: MOT_DE_PASSE,
      role: "client",
    },
    {
      nom: "Omar Client",
      email: "client2@geoassist.test",
      password: MOT_DE_PASSE,
      role: "client",
    },
    {
      nom: "Yassine Technicien",
      email: "tech1@geoassist.test",
      password: MOT_DE_PASSE,
      role: "technicien",
      disponible: true,
      location: centre,
      positionUpdatedAt: new Date(),
    },
    {
      nom: "Salma Technicienne",
      email: "tech2@geoassist.test",
      password: MOT_DE_PASSE,
      role: "technicien",
      disponible: false,
      location: pt(-7.64, 33.535),
      positionUpdatedAt: new Date(),
      missionActive: idMissionTech2,
    },
  ]);

  const [siteA, siteB, siteC, siteD, siteE, siteF] = await Site.create([
    {
      nom: "Entrepôt Maârif",
      adresse: "Bd Zerktouni, Casablanca",
      client: client1._id,
      secteur: casaS._id,
      location: pt(-7.633, 33.58),
    },
    {
      nom: "Boutique Mers Sultan",
      adresse: "Rue Allal Ben Abdellah, Casablanca",
      client: client1._id,
      secteur: casaN._id,
      location: pt(-7.605, 33.585),
    },
    {
      nom: "Usine Aïn Sebaâ",
      adresse: "Zone industrielle Aïn Sebaâ",
      client: client1._id,
      secteur: casaS._id,
      location: pt(-7.53, 33.61),
    },
    {
      nom: "Clinique Hay Hassani",
      adresse: "Hay Hassani, Casablanca",
      client: client2._id,
      secteur: casaS._id,
      location: pt(-7.68, 33.56),
    },
    {
      nom: "Agence Sidi Maârouf",
      adresse: "Sidi Maârouf, Casablanca",
      client: client2._id,
      secteur: casaN._id,
      location: pt(-7.64, 33.535),
    },
    {
      nom: "Bureau Rabat Agdal",
      adresse: "Agdal, Rabat",
      client: client2._id,
      secteur: rabat._id,
      location: pt(-6.8498, 34.0),
    },
  ]);

  const maintenant = Date.now();
  const nouvelle = (site, client, titre, description, statut, extra = {}) => {
    const createdAt = extra.createdAt || new Date(maintenant - jours(2));
    const doc = {
      titre,
      description,
      client: client._id,
      site: site._id,
      secteur: site.secteur,
      location: { type: "Point", coordinates: [...site.location.coordinates] },
      statut: STATUTS.A_PRENDRE,
      createdAt,
      historique: [
        { statut: STATUTS.A_PRENDRE, acteur: client._id, date: createdAt },
      ],
      ...extra,
      statutFinal: statut,
    };
    if (!doc._id) delete doc._id;
    return doc;
  };

  const construire = (def, technicien, delaiMin) => {
    const { statutFinal, ...doc } = def;
    if (statutFinal === STATUTS.A_PRENDRE) return doc;
    const t0 = doc.createdAt.getTime();
    doc.technicien = technicien._id;
    doc.historique.push({
      statut: STATUTS.AFFECTEE,
      acteur: technicien._id,
      date: new Date(t0 + minutes(5)),
    });
    doc.statut = STATUTS.AFFECTEE;
    if (statutFinal === STATUTS.EN_COURS || statutFinal === STATUTS.TERMINEE) {
      doc.historique.push({
        statut: STATUTS.EN_COURS,
        acteur: technicien._id,
        date: new Date(t0 + minutes(10)),
      });
      doc.statut = STATUTS.EN_COURS;
    }
    if (statutFinal === STATUTS.TERMINEE) {
      doc.closedAt = new Date(t0 + minutes(delaiMin));
      doc.historique.push({
        statut: STATUTS.TERMINEE,
        acteur: technicien._id,
        date: doc.closedAt,
      });
      doc.statut = STATUTS.TERMINEE;
    }
    return doc;
  };

  const docs = [
    construire(
      nouvelle(
        siteB,
        client1,
        "Panne de climatisation",
        "La climatisation de la boutique ne démarre plus.",
        STATUTS.A_PRENDRE,
      ),
    ),
    construire(
      nouvelle(
        siteA,
        client1,
        "Chariot élévateur en panne",
        "Le chariot ne se lève plus.",
        STATUTS.A_PRENDRE,
      ),
    ),
    construire(
      nouvelle(
        siteC,
        client1,
        "Ligne de production arrêtée",
        "Arrêt de la ligne 2, capteur défectueux.",
        STATUTS.A_PRENDRE,
      ),
    ),
    construire(
      nouvelle(
        siteE,
        client2,
        "Onduleur HS",
        "L onduleur de l agence émet un bip continu.",
        STATUTS.A_PRENDRE,
      ),
    ),
    construire(
      nouvelle(
        siteD,
        client2,
        "Scanner médical bloqué",
        "Le scanner affiche une erreur au démarrage.",
        STATUTS.A_PRENDRE,
      ),
    ),
    construire(
      nouvelle(
        siteF,
        client2,
        "Serveur inaccessible",
        "Serveur de fichiers hors ligne (Rabat).",
        STATUTS.A_PRENDRE,
      ),
    ),

    construire(
      nouvelle(
        siteB,
        client1,
        "Porte automatique bloquée",
        "La porte reste fermée.",
        STATUTS.TERMINEE,
        { createdAt: new Date(maintenant - jours(6)) },
      ),
      tech1,
      90,
    ),
    construire(
      nouvelle(
        siteB,
        client1,
        "Caisse enregistreuse",
        "Écran noir.",
        STATUTS.TERMINEE,
        { createdAt: new Date(maintenant - jours(4)) },
      ),
      tech1,
      30,
    ),

    construire(
      nouvelle(
        siteF,
        client2,
        "Imprimante réseau",
        "Impression impossible.",
        STATUTS.TERMINEE,
        { createdAt: new Date(maintenant - jours(8)) },
      ),
      tech2,
      45,
    ),

    construire(
      nouvelle(
        siteD,
        client2,
        "Groupe électrogène",
        "Ne démarre pas lors des tests.",
        STATUTS.EN_COURS,
        { _id: idMissionTech2, createdAt: new Date(maintenant - jours(1)) },
      ),
      tech2,
    ),
  ];
  await Intervention.create(docs);
  await Intervention.syncIndexes();

  console.log(
    "Base initialisée. Mot de passe de tous les comptes :",
    MOT_DE_PASSE,
  );
  console.log("Clients : client1@geoassist.test, client2@geoassist.test");
  console.log(
    "Techniciens : tech1@geoassist.test (libre), tech2@geoassist.test (mission en cours)",
  );
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

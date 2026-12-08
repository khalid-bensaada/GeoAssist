import mongoose from "mongoose";
import bcrypt from "bcrypt";
import env from "../config/env.js";
import User from "../models/User.js";
import Secteur from "../models/Secteur.js";
import Site from "../models/Site.js";
import Intervention from "../models/Intervention.js";
import { STATUTS } from "../utils/constants.js";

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
  await Intervention.syncIndexes();

  const [casaN, casaS, rabat] = await Secteur.create([
    { code: "CASA-N", libelle: "Casablanca Nord", actif: true },
    { code: "CASA-S", libelle: "Casablanca Sud", actif: true },
    { code: "RABAT", libelle: "Rabat (désactivé)", actif: false },
  ]);

  const centre = pt(-7.5898, 33.5731);
  const hash = await bcrypt.hash(MOT_DE_PASSE, 10);
  const compte = (name, email, role, extra = {}) => ({
    name,
    email,
    role,
    password: hash,
    location: centre,
    ...extra,
  });
  const technicien = (name, email, extra = {}) =>
    compte(name, email, "technicien", {
      disponible: true,
      positionUpdatedAt: new Date(),
      ...extra,
    });

  // Missions actives : identifiants préparés pour remplir missionActive
  const missionTech2 = new mongoose.Types.ObjectId();
  const missionTech3 = new mongoose.Types.ObjectId();

  const [client1, client2, tech1, tech2, tech3] = await User.create([
    compte("Sara Client", "client1@geoassist.test", "client"),
    compte("Omar Client", "client2@geoassist.test", "client"),
    technicien("Yassine Technicien", "tech1@geoassist.test"),
    technicien("Salma Technicienne", "tech2@geoassist.test", {
      disponible: false,
      location: pt(-7.64, 33.535),
      missionActive: missionTech2,
    }),
    technicien("Hamza Technicien", "tech3@geoassist.test", {
      missionActive: missionTech3,
    }),
    technicien("Nadia Technicienne", "tech4@geoassist.test"),
  ]);

  const site = (name, adresse, client, secteur, location) => ({
    name,
    adresse,
    client: client._id,
    secteur: secteur._id,
    location,
  });

  const [siteA, siteB, siteC, siteD, siteE, siteF] = await Site.create([
    site(
      "Entrepôt Maârif",
      "Bd Zerktouni, Casablanca",
      client1,
      casaS,
      pt(-7.633, 33.58),
    ),
    site(
      "Boutique Mers Sultan",
      "Rue Allal Ben Abdellah, Casablanca",
      client1,
      casaN,
      pt(-7.605, 33.585),
    ),
    site(
      "Usine Aïn Sebaâ",
      "Zone industrielle Aïn Sebaâ",
      client1,
      casaS,
      pt(-7.53, 33.61),
    ),
    site(
      "Clinique Hay Hassani",
      "Hay Hassani, Casablanca",
      client2,
      casaS,
      pt(-7.68, 33.56),
    ),
    site(
      "Agence Sidi Maârouf",
      "Sidi Maârouf, Casablanca",
      client2,
      casaN,
      pt(-7.64, 33.535),
    ),
    site(
      "Bureau Rabat Agdal",
      "Agdal, Rabat",
      client2,
      rabat,
      pt(-6.8498, 34.0),
    ),
  ]);

  const maintenant = Date.now();

  const intervention = (lieu, client, titre, description, options = {}) => {
    const {
      id,
      statut = STATUTS.A_PRENDRE_EN_CHARGE,
      age = 2,
      technicien,
      delaiMin,
    } = options;
    const t0 = maintenant - jours(age);
    const historique = [];
    const ajouter = (etat, acteur, apres) =>
      historique.push({
        statut: etat,
        acteur: acteur._id,
        date: new Date(t0 + minutes(apres)),
      });

    ajouter(STATUTS.A_PRENDRE_EN_CHARGE, client, 0);

    if (statut !== STATUTS.A_PRENDRE_EN_CHARGE) {
      ajouter(STATUTS.AFFECTEE, technicien, 5);
    }
    if (statut === STATUTS.EN_COURS || statut === STATUTS.TERMINEE) {
      ajouter(STATUTS.EN_COURS, technicien, 10);
    }
    if (statut === STATUTS.TERMINEE) {
      ajouter(STATUTS.TERMINEE, technicien, delaiMin);
    }

    const dernier = historique[historique.length - 1];

    return {
      ...(id && { _id: id }),
      titre,
      description,
      client: client._id,
      site: lieu._id,
      secteur: lieu.secteur,
      technicien: technicien?._id ?? null,
      location: pt(...lieu.location.coordinates),
      statut,
      historique,
      closedAt: statut === STATUTS.TERMINEE ? dernier.date : undefined,
      createdAt: new Date(t0),
      updatedAt: dernier.date,
    };
  };

  const docs = [
    // 7 demandes ouvertes (6 à moins de 50 km, 1 à Rabat)
    intervention(
      siteB,
      client1,
      "Panne de climatisation",
      "La climatisation de la boutique ne démarre plus.",
    ),
    intervention(
      siteA,
      client1,
      "Chariot élévateur en panne",
      "Le chariot ne se lève plus.",
    ),
    intervention(
      siteC,
      client1,
      "Ligne de production arrêtée",
      "Arrêt de la ligne 2, capteur défectueux.",
    ),
    intervention(
      siteE,
      client2,
      "Onduleur HS",
      "L'onduleur de l'agence émet un bip continu.",
    ),
    intervention(
      siteD,
      client2,
      "Scanner médical bloqué",
      "Le scanner affiche une erreur au démarrage.",
    ),
    intervention(
      siteA,
      client1,
      "Éclairage défaillant",
      "Plusieurs luminaires sont éteints.",
    ),
    intervention(
      siteF,
      client2,
      "Serveur inaccessible",
      "Serveur de fichiers hors ligne (Rabat).",
    ),

    // 3 terminées
    intervention(
      siteB,
      client1,
      "Porte automatique bloquée",
      "La porte reste fermée.",
      {
        statut: STATUTS.TERMINEE,
        age: 6,
        technicien: tech1,
        delaiMin: 90,
      },
    ),
    intervention(siteB, client1, "Caisse enregistreuse", "Écran noir.", {
      statut: STATUTS.TERMINEE,
      age: 4,
      technicien: tech1,
      delaiMin: 30,
    }),
    intervention(
      siteF,
      client2,
      "Imprimante réseau",
      "Impression impossible.",
      {
        statut: STATUTS.TERMINEE,
        age: 8,
        technicien: tech2,
        delaiMin: 45,
      },
    ),

    // 1 en cours et 1 affectée
    intervention(
      siteD,
      client2,
      "Groupe électrogène",
      "Ne démarre pas lors des tests.",
      {
        id: missionTech2,
        statut: STATUTS.EN_COURS,
        age: 1,
        technicien: tech2,
      },
    ),
    intervention(
      siteE,
      client2,
      "Caméra de surveillance",
      "La caméra d'entrée ne répond plus.",
      {
        id: missionTech3,
        statut: STATUTS.AFFECTEE,
        age: 1,
        technicien: tech3,
      },
    ),
  ];

  await Intervention.insertMany(docs, { timestamps: false });

  console.log(
    "Base initialisée. Mot de passe de tous les comptes :",
    MOT_DE_PASSE,
  );
  console.log("Clients : client1@geoassist.test, client2@geoassist.test");
  console.log(
    "Techniciens libres : tech1, tech4. Occupés : tech2 (en cours), tech3 (affectée)",
  );

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

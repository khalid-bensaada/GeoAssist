const mongoose = require("mongoose");
const pointSchema = require("./schemas/point.schema");
const { STATUTS } = require("../utils/constants");

const interventionSchema = new mongoose.Schema(
  {
    titre: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    site: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Site",
      required: true,
    },

    secteur: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Secteur",
      required: true,
    },

    technicien: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    location: {
      type: pointSchema,
      required: true,
    },

    statut: {
      type: String,
      enum: STATUTS,
      default: "a_prendre_en_charge",
    },

    closedAt: {
      type: Date,
    },

    historique: [
      {
        statut: {
          type: String,
          enum: STATUTS,
          required: true,
        },

        acteur: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
          required: true,
        },

        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],

    notes: [
      {
        texte: {
          type: String,
          required: true,
          trim: true,
          minlength: 1,
          maxlength: 1000,
        },

        auteur: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        date: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  {
    timestamps: true,
  },
);

interventionSchema.index({ location: "2dsphere" });
interventionSchema.index({ client: 1, createdAt: -1 });


module.exports = mongoose.model("Intervention", interventionSchema);
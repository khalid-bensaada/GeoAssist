import mongoose from "mongoose";
import pointSchema from "./schemas/point.schema.js";

const siteSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },

  adresse: {
    type: String,
    required: true,
    trim: true,
  },

  client: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "User",
    index: true,
  },

  secteur: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "Secteur",
  },

  location: {
    type: pointSchema,
    required: true,
  },
});

export default mongoose.model("Site", siteSchema);

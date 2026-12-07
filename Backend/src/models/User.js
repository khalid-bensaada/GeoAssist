import { ROLES } from "../utils/constants.js";
import pointSchema from "./schemas/point.schema";
import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name : {
    type : String,
    required : true,
    trim : true,
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },

  password : {
    type : String,
    required : true,
  },

  role : {
    type : String,
    enum : ROLES,
    required : true,
  },

  disponible : {
    type : Boolean,
    default : true
  },

  location : {
    type : pointSchema,
    required : true
  },

  positionUpdatedAt : {
    type : Date
  }


});

export default mongoose.model("User", userSchema);
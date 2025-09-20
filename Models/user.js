const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  Name: {
    type: String,
    required: true,
  },
  Email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
  },
  Password: {
    type: String,
    required: true,
  },
  IsVerified: {
    type: Boolean,
    default: false, // default value is false
  }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);

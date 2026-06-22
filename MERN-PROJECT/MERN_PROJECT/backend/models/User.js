const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true
    },

    password: {
      type: String,
      required: true
    },

    profile: {
      name: String,
      email: String,
      age: Number,
      height: Number,
      weight: Number,
      skills: String
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
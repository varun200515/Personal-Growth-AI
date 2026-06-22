const mongoose = require("mongoose");

const foodLogSchema = new mongoose.Schema(
  {
    username: String,
    foodName: String,
    calories: Number,
    protein: Number,
    carbs: Number,
    fat: Number,
    date: String
  },
  { timestamps: true }
);

module.exports = mongoose.model("FoodLog", foodLogSchema);
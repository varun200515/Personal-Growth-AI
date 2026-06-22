const express = require("express");

const {
  addFood,
  getFoods,
  deleteFood
} = require("../controllers/foodController");

const router = express.Router();

router.post("/", addFood);

router.get("/:username", getFoods);

router.delete("/:id", deleteFood);

module.exports = router;
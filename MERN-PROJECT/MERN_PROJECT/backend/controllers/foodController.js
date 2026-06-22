const FoodLog = require("../models/FoodLog");

exports.addFood = async (req, res) => {
  try {
    const food = await FoodLog.create(req.body);

    res.status(201).json(food);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.getFoods = async (req, res) => {
  try {
    const foods = await FoodLog.find({
      username: req.params.username
    }).sort({ createdAt: -1 });

    res.json(foods);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.deleteFood = async (req, res) => {
  try {
    await FoodLog.findByIdAndDelete(req.params.id);

    res.json({
      message: "Food entry deleted"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
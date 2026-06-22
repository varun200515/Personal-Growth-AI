const User = require("../models/User");

exports.register = async (req, res) => {
  try {
    const { username, password, profile } = req.body;

    const user = new User({
      username,
      password,
      profile
    });

    await user.save();

    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { username, password } = req.body;

    const user = await User.findOne({
      username,
      password
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials"
      });
    }

    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
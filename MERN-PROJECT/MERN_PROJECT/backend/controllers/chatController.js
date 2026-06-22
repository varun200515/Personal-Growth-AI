const Chat = require("../models/Chat");

exports.saveMessage = async (req, res) => {
  try {
    const chat = await Chat.create(req.body);

    res.status(201).json(chat);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.getMessages = async (req, res) => {
  try {
    const { username, section } = req.params;

    const messages = await Chat.find({
      username,
      section
    }).sort({ timestamp: 1 });

    res.json(messages);
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.deleteChat = async (req, res) => {
  try {
    await Chat.findByIdAndDelete(req.params.id);

    res.json({
      message: "Chat deleted"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};

exports.clearSection = async (req, res) => {
  try {
    const { username, section } = req.params;

    await Chat.deleteMany({
      username,
      section
    });

    res.json({
      message: "Section chat cleared"
    });
  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
};
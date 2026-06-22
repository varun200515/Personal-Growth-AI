const express = require("express");

const {
  saveMessage,
  getMessages,
  deleteChat,
  clearSection
} = require("../controllers/chatController");

const router = express.Router();

router.post("/", saveMessage);

router.get("/:username/:section", getMessages);

router.delete("/:id", deleteChat);

router.delete(
  "/clear/:username/:section",
  clearSection
);

module.exports = router;
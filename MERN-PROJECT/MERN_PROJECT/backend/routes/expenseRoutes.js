const express = require("express");

const {
  addExpense,
  getExpenses
} = require("../controllers/expenseController");

const router = express.Router();

router.post("/", addExpense);
router.get("/:username", getExpenses);

module.exports = router;
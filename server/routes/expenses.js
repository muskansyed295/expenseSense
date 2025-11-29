// routes/expenses.js
const express = require('express');
const router = express.Router();

const auth = require('../middleware/auth');
const upload = require('../middleware/upload');

const {
  addExpense,
  listExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  getExpensesSummary,
  debugUserExpenses
} = require('../controllers/expenseController');

// -----------------------------
// Create expense (with receipt upload)
router.post(
  '/',
  auth,
  upload.single('receipt'),
  addExpense
);

// -----------------------------
// List expenses with query params (pagination, search, filter, sort)
router.get(
  '/',
  auth,
  listExpenses
);

// -----------------------------
// Summary (category totals + monthly totals)
router.get(
  '/summary',
  auth,
  getExpensesSummary
);

// -----------------------------
// Debug route (authenticated) — returns parsed user + sample expenses
router.get('/debug', auth, debugUserExpenses);

// -----------------------------
// Get single expense by ID
router.get(
  '/:id',
  auth,
  getExpense
);
// -----------------------------
// Update expense (supports new receipt upload)
router.put(
  '/:id',
  auth,
  upload.single('receipt'),
  updateExpense
);

// -----------------------------
// Delete expense
router.delete(
  '/:id',
  auth,
  deleteExpense
);

module.exports = router;

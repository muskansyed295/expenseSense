// routes/budget.js
const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { setBudget, getBudget } = require('../controllers/budgetController');

router.post('/', auth, setBudget);
router.get('/', auth, getBudget);

module.exports = router;

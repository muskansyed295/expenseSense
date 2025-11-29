// controllers/budgetController.js
const Budget = require('../models/budget');

const setBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const { monthlyLimit, categories } = req.body;

    let budget = await Budget.findOne({ userId });
    if (!budget) {
      budget = await Budget.create({ userId, monthlyLimit: monthlyLimit || 0, categories: categories || [] });
    } else {
      budget.monthlyLimit = monthlyLimit !== undefined ? monthlyLimit : budget.monthlyLimit;
      if (categories) budget.categories = categories;
      budget.updatedAt = new Date();
      await budget.save();
    }

    res.json(budget);
  } catch (err) {
    console.error('Set budget error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

const getBudget = async (req, res) => {
  try {
    const userId = req.user.id;
    const budget = await Budget.findOne({ userId });
    if (!budget) return res.status(404).json({ message: 'No budget found' });
    res.json(budget);
  } catch (err) {
    console.error('Get budget error:', err);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { setBudget, getBudget };

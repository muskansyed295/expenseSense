const Expense = require('../models/expense');
const { classify } = require('../utils/classifier');
const mongoose = require('mongoose'); 

// -----------------------------
// Create new expense
const addExpense = async (req, res) => {
  try {
    const userId = req.user.id;
    const { amount, date, merchant, description, currency, category } = req.body;

    if (!amount || !date) {
      return res.status(400).json({ message: 'Amount and date are required' });
    }

    const receiptUrl = req.file ? `/uploads/${req.file.filename}` : null;
    const parsedDate = new Date(date);

    const userCategory =
      category && typeof category === "string" && category.trim() !== ""
        ? category.trim()
        : null;

    const resolvedCategory =
      userCategory ||
      classify({
        merchant: merchant || "",
        description: description || "",
        amount: Number(amount),
      });

    const expense = await Expense.create({
      userId,
      amount: Number(amount),
      currency: currency || "INR",
      date: parsedDate,
      merchant: merchant || "",
      description: description || "",
      category: resolvedCategory,
      receiptUrl,
    });

    res.status(201).json(expense);
  } catch (err) {
    console.error("Add expense error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// -----------------------------
// List expenses
const listExpenses = async (req, res) => {
  try {
    const userId = req.user.id;
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.max(Number(req.query.limit) || 20, 1);
    const { category, startDate, endDate, sort = "-date", search } = req.query;

    const query = { userId };

    if (category) query.category = category;

    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }

    if (search) {
      const s = search.trim();
      query.$or = [
        { merchant: { $regex: s, $options: "i" } },
        { description: { $regex: s, $options: "i" } },
        { category: { $regex: s, $options: "i" } },
      ];
    }

    const sortField = sort.startsWith('-') ? sort.substring(1) : sort;
    const sortOrder = sort.startsWith('-') ? -1 : 1;
    const sortOption = { [sortField]: sortOrder };

    const skip = (page - 1) * limit;

    const items = await Expense.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(limit);

    const total = await Expense.countDocuments(query);

    res.json({
      items,
      total,
      page,
      pages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error("List expenses error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// -----------------------------
// Get single expense
const getExpense = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const expense = await Expense.findOne({ _id: id, userId });
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    res.json(expense);
  } catch (err) {
    console.error("Get expense error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// -----------------------------
// Update expense
const updateExpense = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;
    const { amount, date, merchant, description, currency, category } = req.body;

    const expense = await Expense.findOne({ _id: id, userId });
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    if (amount !== undefined) expense.amount = Number(amount);
    if (currency) expense.currency = currency;
    if (date) expense.date = new Date(date);
    if (merchant !== undefined) expense.merchant = merchant;
    if (description !== undefined) expense.description = description;
    if (req.file) expense.receiptUrl = `/uploads/${req.file.filename}`;

    if (category !== undefined) {
      const catVal = typeof category === "string" ? category.trim() : category;
      if (catVal) {
        expense.category = catVal;
      } else {
        expense.category = classify({
          merchant: expense.merchant,
          description: expense.description,
          amount: expense.amount,
        });
      }
    }

    await expense.save();
    res.json(expense);
  } catch (err) {
    console.error("Update expense error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// -----------------------------
// Delete expense
const deleteExpense = async (req, res) => {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    const expense = await Expense.findOneAndDelete({ _id: id, userId });
    if (!expense) return res.status(404).json({ message: "Expense not found" });

    res.json({ message: "Expense deleted" });
  } catch (err) {
    console.error("Delete expense error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// -----------------------------
// Summary (CATEGORY + MONTHLY analytics)
// -----------------------------
// Summary (CATEGORY + MONTHLY analytics)
const getExpensesSummary = async (req, res) => {
  try {
    const userId = req.user.id;

    // Ensure type matches the schema; if userId in Expense is ObjectId:
    const userObjectId = new mongoose.Types.ObjectId(userId);

    const byCategory = await Expense.aggregate([
      { $match: { userId: userObjectId } }, // ✅ casted id
      {
        $group: {
          _id: {
            $cond: [
              {
                $or: [
                  { $eq: ["$category", null] },
                  { $eq: ["$category", ""] }
                ]
              },
              "Uncategorized",
              "$category"
            ]
          },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { total: -1 } }
    ]);

    const monthly = await Expense.aggregate([
      { $match: { userId: userObjectId } }, // ✅ casted id
      {
        $group: {
          _id: { $substr: ["$date", 0, 7] }, // "YYYY-MM"
          total: { $sum: "$amount" }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.json({
      byCategory: byCategory.map(i => ({ category: i._id, total: i.total })),
      monthly: monthly.map(i => ({ month: i._id, total: i.total })),
    });
  } catch (err) {
    console.error("Summary error:", err);
    res.status(500).json({ message: "Failed to fetch summary" });
  }
};
// -----------------------------
const debugUserExpenses = async (req, res) => {
  try {
    const items = await Expense.find({ userId: req.user.id })
      .sort({ date: -1 })
      .limit(50);
    res.json({ user: req.user, count: items.length, items });
  } catch (err) {
    console.error("Debug expenses error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

// EXPORTS
module.exports = {
  addExpense,
  listExpenses,
  getExpense,
  updateExpense,
  deleteExpense,
  getExpensesSummary,
  debugUserExpenses
};

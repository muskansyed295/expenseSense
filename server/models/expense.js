// models/Expense.js
const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'INR' },
  date: { type: Date, required: true },
  merchant: { type: String, trim: true },
  description: { type: String, trim: true },
  category: { type: String, default: 'Uncategorized' },
  receiptUrl: { type: String }, // path to uploads or remote URL
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Expense', expenseSchema);

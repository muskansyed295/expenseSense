// utils/classifier.js
const KEYWORDS = {
  Food: ['cafe', 'restaurant', 'dine', 'dominos', 'zomato', 'uber eats', 'ubereats', 'eat', 'meal', 'canteen', 'tea', 'coffee', 'chai', 'snack'],
  Travel: ['uber', 'ola', 'taxi', 'train', 'bus', 'flight', 'air', 'indigo', 'go first', 'redbus'],
  Groceries: ['bigbasket', 'grocery', 'dmart', 'supermarket', 'grocery store', 'groceries'],
  Bills: ['electricity', 'gas', 'water', 'bill', 'internet', 'phone', 'recharge'],
  Shopping: ['amazon', 'flipkart', 'myntra', 'store', 'shopping', 'mall'],
  Entertainment: ['netflix', 'prime', 'spotify', 'movie', 'cinema', 'bookmyshow']
};

function normalizeText(s) {
  if (!s) return '';
  return s.toLowerCase().replace(/[^a-z0-9\s]/g, ' ');
}

function classify({ merchant = '', description = '', amount = 0 }) {
  const text = `${merchant} ${description}`.toLowerCase();

  // keyword scanning
  for (const [cat, words] of Object.entries(KEYWORDS)) {
    for (const w of words) {
      if (text.includes(w)) return cat;
    }
  }

  // amount heuristics
  if (amount && amount < 100 && /tea|coffee|chai|snack|biscuits|lolly/.test(text)) return 'Food';

  // last fallback: simple token match
  const tokens = normalizeText(text).split(/\s+/).filter(Boolean);
  for (const token of tokens) {
    for (const [cat, words] of Object.entries(KEYWORDS)) {
      if (words.includes(token)) return cat;
    }
  }

  return 'Uncategorized';
}

module.exports = { classify, KEYWORDS };

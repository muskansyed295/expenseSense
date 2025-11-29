const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

// LOGIN
export async function loginRequest(email, password) {
  const res = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return res.json();
}

// REGISTER
export async function registerRequest(name, email, password) {
  const res = await fetch(`${API}/api/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  return res.json();
}

// ADD EXPENSE (multipart)
export async function addExpenseRequest(formData, token) {
  const res = await fetch(`${API}/api/expenses`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
  });
  return res.json();
}

// LIST EXPENSES  🔥 FIXED — allows unlimited expenses for analytics
export async function getExpensesRequest(token, query = "") {
  const params = query
    ? query.replace(/^\?/, "")                     // allow custom query
    : `page=1&limit=10000`;                        // big limit for summary

  const res = await fetch(`${API.replace(/\/$/, "")}/api/expenses?${params}`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

// SUMMARY
export async function getExpensesSummaryRequest(token) {
  const res = await fetch(`${API.replace(/\/$/, "")}/api/expenses/summary`, {
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Failed to fetch summary");
  return data;
}

// DELETE EXPENSE
export async function deleteExpenseRequest(id, token) {
  const res = await fetch(`${API}/api/expenses/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return res.json();
}

// UPDATE EXPENSE
export async function updateExpenseRequest(id, expense, token) {
  const res = await fetch(`${API}/api/expenses/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      title: expense.title,
      amount: expense.amount,
      date: expense.date,
      category: expense.category,
    }),
  });
  return res.json();
}

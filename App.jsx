import { useState, useEffect } from "react";
import "./App.css";
import {
  CATEGORIES, today, validateExpense, createExpense, totalAmount, formatINR,
} from "./utils/expenses";

const STORAGE_KEY = "expense-tracker:v1";

/** Reads saved expenses; falls back to [] if storage is empty, blocked or corrupted. */
function loadExpenses() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

const emptyForm = () => ({ amount: "", category: CATEGORIES[0], date: today(), note: "" });

/**
 * Form for adding one expense.
 * @param {{onAdd: (expense: import("./utils/expenses").Expense) => void}} props
 */
function ExpenseForm({ onAdd }) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState(null);

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    const problem = validateExpense(form);
    if (problem) return setError(problem);
    onAdd(createExpense(form));
    setForm(emptyForm());
    setError(null);
  };

  return (
    <form className="form" onSubmit={handleSubmit} noValidate>
      <label>Amount (₹)
        <input type="number" min="0" step="0.01" value={form.amount} onChange={update("amount")} />
      </label>
      <label>Category
        <select value={form.category} onChange={update("category")}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </label>
      <label>Date
        <input type="date" value={form.date} onChange={update("date")} />
      </label>
      <label>Note
        <input type="text" value={form.note} onChange={update("note")} placeholder="Lunch" />
      </label>
      {error && <p className="error" role="alert">{error}</p>}
      <button type="submit">Add expense</button>
    </form>
  );
}

/**
 * Lists expenses, newest first.
 * @param {{expenses: import("./utils/expenses").Expense[], onDelete: (id: number) => void}} props
 */
function ExpenseList({ expenses, onDelete }) {
  if (expenses.length === 0) return <p className="empty">No expenses yet. Add your first one above.</p>;

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  return (
    <ul className="list">
      {sorted.map((e) => (
        <li key={e.id}>
          <div>
            <strong>{formatINR(e.amount)}</strong> <span className="tag">{e.category}</span>
            <div className="meta">{e.date}{e.note && ` — ${e.note}`}</div>
          </div>
          <button className="link" onClick={() => onDelete(e.id)} aria-label={`Delete ${e.note || e.category} expense`}>
            Delete
          </button>
        </li>
      ))}
    </ul>
  );
}

function App() {
  const [expenses, setExpenses] = useState(loadExpenses);

  // Persist on every change.
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    } catch {
      /* storage full or blocked: app keeps working in memory */
    }
  }, [expenses]);

  const addExpense = (expense) => setExpenses((prev) => [...prev, expense]);
  const deleteExpense = (id) => setExpenses((prev) => prev.filter((e) => e.id !== id));

  return (
    <div className="app">
      <h1>Expense Tracker</h1>
      <p>Manage your daily expenses easily.</p>
      <ExpenseForm onAdd={addExpense} />
      <h2>Your Expenses</h2>
      {expenses.length > 0 && <p className="total">Total: {formatINR(totalAmount(expenses))}</p>}
      <ExpenseList expenses={expenses} onDelete={deleteExpense} />
    </div>
  );
}

export default App;

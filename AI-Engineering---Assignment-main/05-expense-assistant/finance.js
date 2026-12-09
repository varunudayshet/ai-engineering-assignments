// Deterministic business logic. All arithmetic happens here, never in the model.

export const normaliseCategory = (category) => category.trim().toLowerCase().replace(/\s+/g, " ");

const round = (amount) => Math.round(amount * 100) / 100;
const sum = (expenses) => round(expenses.reduce((total, expense) => total + expense.amount, 0));

export function totalExpenses(expenses) {
  return { total: sum(expenses), currency: "INR" };
}

export function categoryExpenses(expenses, category) {
  const wanted = normaliseCategory(category);
  const matches = expenses.filter((expense) => expense.category === wanted);
  if (matches.length === 0) {
    return {
      found: false,
      category: wanted,
      message: "No expenses are recorded under this category.",
      availableCategories: [...new Set(expenses.map((expense) => expense.category))],
    };
  }
  return { found: true, category: wanted, total: sum(matches), currency: "INR" };
}

export function expenseBreakdown(expenses) {
  const totals = new Map();
  for (const { category, amount } of expenses) {
    totals.set(category, round((totals.get(category) ?? 0) + amount));
  }
  const total = sum(expenses);
  const categories = [...totals]
    .map(([category, amount]) => ({
      category,
      amount,
      percentOfSpending: round((amount / total) * 100),
    }))
    .sort((a, b) => b.amount - a.amount);

  const highest = categories.filter((entry) => entry.amount === categories[0].amount);
  return { categories, highestCategories: highest.map((entry) => entry.category), total, currency: "INR" };
}

export function budgetStatus(expenses, budget, proposedAmount) {
  const total = sum(expenses);
  const remaining = round(budget - total);
  const status = { budget, total, remaining, overBudget: remaining < 0, currency: "INR" };

  if (proposedAmount !== undefined) {
    const remainingAfter = round(remaining - proposedAmount);
    status.proposedPurchase = {
      amount: proposedAmount,
      fitsBudget: remainingAfter >= 0,
      remainingAfter,
      exceedsBy: remainingAfter < 0 ? round(-remainingAfter) : 0,
    };
  }
  return status;
}

/** In-memory store. Works on a copy, so the starter data is never mutated. */
export function createExpenseStore(initial, budget) {
  const expenses = initial.map((expense) => ({ ...expense }));
  return {
    budget,
    list: () => expenses.map((expense) => ({ ...expense })),
    add(category, amount) {
      if (!Number.isFinite(amount) || amount <= 0) throw new Error("Amount must be a positive number.");
      const id = Math.max(0, ...expenses.map((expense) => expense.id)) + 1;
      const expense = { id, category: normaliseCategory(category), amount };
      expenses.push(expense);
      return { ...expense };
    },
  };
}

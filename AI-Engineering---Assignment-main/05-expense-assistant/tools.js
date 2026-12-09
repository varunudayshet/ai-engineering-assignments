import { tool } from "langchain";
import { z } from "zod";
import {
  budgetStatus, categoryExpenses, expenseBreakdown, normaliseCategory, totalExpenses,
} from "./finance.js";

function respond(name, input, result) {
  console.log(`[tool] ${name} input=${JSON.stringify(input)}`);
  return JSON.stringify(result);
}

/**
 * Build the tools for one request.
 * `authorization` is the exact expense the user approved in the request body (or null).
 * `onAdd` is called after a successful write.
 */
export function createExpenseTools(store, { authorization = null, onAdd = () => {} } = {}) {
  let pending = authorization;

  const getTotal = tool(
    (input) => respond("get_total_expenses", input, totalExpenses(store.list())),
    {
      name: "get_total_expenses",
      description: "Total amount spent this month across all categories.",
      schema: z.object({}),
    },
  );

  const getCategory = tool(
    (input) => respond("get_category_expenses", input, categoryExpenses(store.list(), input.category)),
    {
      name: "get_category_expenses",
      description: "Amount spent in one named category. Returns found=false if nothing is recorded.",
      schema: z.object({
        category: z.string().trim().min(1).describe("Spending category, e.g. food, travel, rent."),
      }),
    },
  );

  const getBreakdown = tool(
    (input) => respond("get_expense_breakdown", input, expenseBreakdown(store.list())),
    {
      name: "get_expense_breakdown",
      description: "Spending grouped by category, largest first. Use for highest category and saving advice.",
      schema: z.object({}),
    },
  );

  const getBudget = tool(
    (input) =>
      respond("get_budget_status", input, budgetStatus(store.list(), store.budget, input.proposedAmount)),
    {
      name: "get_budget_status",
      description:
        "Monthly budget, total spent and remaining balance. Pass proposedAmount to check whether a further purchase fits.",
      schema: z.object({
        proposedAmount: z.number().finite().positive().optional()
          .describe("Optional amount in INR of a purchase being considered."),
      }),
    },
  );

  // Bonus. The permission check is enforced here in code, not by the prompt.
  const addExpense = tool(
    (input) => {
      const approved =
        pending &&
        normaliseCategory(input.category) === normaliseCategory(pending.category) &&
        input.amount === pending.amount;

      if (!approved) {
        return respond("add_expense", input, {
          added: false,
          reason: "Not authorized. The request body must include authorizedExpense matching this category and amount.",
        });
      }
      pending = null; // one authorization allows one write
      const expense = store.add(input.category, input.amount);
      onAdd(expense);
      return respond("add_expense", input, {
        added: true,
        expense,
        note: "Stored in memory only; it is lost when the server restarts.",
      });
    },
    {
      name: "add_expense",
      description: "Record a new expense. Only works when the user has explicitly authorized this exact expense.",
      schema: z.object({
        category: z.string().trim().min(1).max(50),
        amount: z.number().finite().positive().describe("Amount in INR."),
      }),
    },
  );

  return [getTotal, getCategory, getBreakdown, getBudget, addExpense];
}

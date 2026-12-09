import { createAgent } from "langchain";
import { createApiApp } from "../shared/http.js";
import { ValidationError, requireObject, requireString } from "../shared/validate.js";
import { finalText, runAgent } from "../shared/agent.js";
import { monthlyBudget, starterExpenses } from "./data.js";
import { createExpenseStore } from "./finance.js";
import { createExpenseTools } from "./tools.js";

export const SYSTEM_PROMPT = `You are a personal expense assistant. All money is in INR for one month.

Rules:
- State a figure only if a tool returned it. Never do arithmetic yourself.
- Call several tools when a question needs them.
- For "can I spend X more?", call get_budget_status with proposedAmount=X.
- If a category is not found, say nothing is recorded under it.
- For savings advice, call get_expense_breakdown first and refer to the actual categories and amounts. Label suggestions as suggestions, and do not promise savings figures.
- Use add_expense only when the user asks to record an expense. Never say it was saved unless the tool returned added=true. Mention that changes reset when the server restarts.
- Reply in short, plain language.`;

export function validate(body) {
  const prompt = requireString(body.prompt, "prompt", 2000);
  let authorization = null;

  if (body.authorizedExpense !== undefined) {
    const expense = requireObject(body.authorizedExpense);
    const category = requireString(expense.category, "authorizedExpense.category", 50);
    if (!Number.isFinite(expense.amount) || expense.amount <= 0) {
      throw new ValidationError('"authorizedExpense.amount" must be a positive number.');
    }
    authorization = { category, amount: expense.amount };
  }
  return { prompt, authorization };
}

export function createApp({ model, store = createExpenseStore(starterExpenses, monthlyBudget) }) {
  return createApiApp({
    path: "/expenses/chat",
    validate,
    async generate({ prompt, authorization }) {
      let added = null;
      // Tools are built per request so that authorization cannot leak between users.
      const tools = createExpenseTools(store, { authorization, onAdd: (expense) => (added = expense) });
      const agent = createAgent({ model, tools, systemPrompt: SYSTEM_PROMPT });
      const content = authorization
        ? `${prompt}\n\n(The user has authorized recording this expense: ${JSON.stringify(authorization)})`
        : prompt;

      const savedNote = () =>
        `Saved: INR ${added.amount} under ${added.category}. This is held in memory and resets when the server restarts.`;

      try {
        const text = finalText(await runAgent(agent, content));
        return added && text ? `${text}\n\n${savedNote()}` : text;
      } catch (error) {
        // If the write already happened, say so; a 502 would invite a duplicate retry.
        if (added) return savedNote();
        throw error;
      }
    },
  });
}

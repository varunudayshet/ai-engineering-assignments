import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel } from "langchain";
import { post } from "./helpers.js";
import { monthlyBudget, starterExpenses } from "../05-expense-assistant/data.js";
import * as finance from "../05-expense-assistant/finance.js";
import { createExpenseTools } from "../05-expense-assistant/tools.js";
import { createApp } from "../05-expense-assistant/assistant.js";

const newStore = () => finance.createExpenseStore(starterExpenses, monthlyBudget);

test("05: reference values", () => {
  assert.equal(finance.totalExpenses(starterExpenses).total, 13500);
  const breakdown = finance.expenseBreakdown(starterExpenses);
  const totals = Object.fromEntries(breakdown.categories.map((c) => [c.category, c.amount]));
  assert.deepEqual(totals, { shopping: 5500, food: 2200, entertainment: 2200, travel: 1800, utilities: 1800 });
  assert.deepEqual(breakdown.highestCategories, ["shopping"]);
  assert.equal(finance.categoryExpenses(starterExpenses, " Food ").total, 2200);
  assert.equal(finance.categoryExpenses(starterExpenses, "rent").found, false);
  assert.equal(finance.budgetStatus(starterExpenses, monthlyBudget).remaining, 6500);
  assert.equal(finance.budgetStatus(starterExpenses, monthlyBudget, 8000).proposedPurchase.exceedsBy, 1500);
});

test("05: empty data and exceeded budget", () => {
  assert.equal(finance.totalExpenses([]).total, 0);
  assert.deepEqual(finance.expenseBreakdown([]).categories, []);
  assert.equal(finance.budgetStatus(starterExpenses, 10000).overBudget, true);
});

test("05: add_expense needs matching authorization, once", async () => {
  const store = newStore();
  const add = (tools) => tools.find((t) => t.name === "add_expense");
  const run = async (tool, input) => JSON.parse(await tool.invoke(input)).added;

  assert.equal(await run(add(createExpenseTools(store)), { category: "food", amount: 100 }), false);
  const tool = add(createExpenseTools(store, { authorization: { category: "Food", amount: 100 } }));
  assert.equal(await run(tool, { category: "food", amount: 999 }), false);
  assert.equal(await run(tool, { category: "food", amount: 100 }), true);
  assert.equal(await run(tool, { category: "food", amount: 100 }), false);
  await assert.rejects(tool.invoke({ category: "food", amount: -5 }));
  assert.equal(finance.totalExpenses(store.list()).total, 13600);
  assert.equal(starterExpenses.length, 10);
});

test("05: multi-tool request returns final text", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "get_expense_breakdown", args: {} }, { name: "get_budget_status", args: {} }])
    .respond(new AIMessage("Shopping; INR 6,500 left."));
  const result = await post(createApp({ model }), "/expenses/chat", { prompt: "Most spend and budget left?" });
  assert.deepEqual(result.body, { response: "Shopping; INR 6,500 left." });
  const outputs = model.calls[1].messages.filter((m) => m.type === "tool").map((m) => m.text).join();
  assert.match(outputs, /"remaining":6500/);
});

test("05: a failure after a write reports the save instead of 502", async () => {
  const model = fakeModel()
    .respondWithTools([{ name: "add_expense", args: { category: "food", amount: 300 } }])
    .respond(new Error("down"));
  const result = await post(createApp({ model, store: newStore() }), "/expenses/chat",
    { prompt: "Add 300 food", authorizedExpense: { category: "food", amount: 300 } });
  assert.equal(result.status, 200);
  assert.match(result.body.response, /Saved: INR 300/);
});

test("05: validation", async () => {
  for (const body of [{}, { prompt: "x", authorizedExpense: { category: "food", amount: -1 } },
    { prompt: "x", authorizedExpense: true }]) {
    assert.equal((await post(createApp({ model: fakeModel() }), "/expenses/chat", body)).status, 400);
  }
});

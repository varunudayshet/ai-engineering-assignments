import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import { post } from "./helpers.js";
import * as shop from "../06-shopping-advisor/catalogue.js";
import { filterProductsTool } from "../06-shopping-advisor/tools.js";
import { createApp } from "../06-shopping-advisor/advisor.js";

const names = (filter) => shop.filterProducts(filter).products.map((p) => p.name);
const searchTool = new TavilySearch({ tavilyApiKey: "test-key" });

test("06: business rules", () => {
  assert.equal(shop.searchProduct("macbook air").product.price, 90000);
  assert.equal(shop.searchProduct("MacBook Pro").found, false);
  assert.equal(shop.checkStock("Dell Inspiron").inStock, false);
  assert.deepEqual(names({ category: "laptops", maxPrice: 60000 }),
    ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(names({ category: "laptop", maxPrice: 60000, minRamGB: 16 }),
    ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(names({ category: "laptop", minRamGB: 64 }), []);
  assert.deepEqual(names({ category: "accessories", minRamGB: 8 }), []);
});

test("06: bundle totals, stock and unknown items", () => {
  const bundle = shop.calculateBundle(
    [{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 1 },
      { productName: "Mechanical Keyboard", quantity: 1 }], 60000);
  assert.equal(bundle.total, 60000);
  assert.equal(bundle.withinBudget, true);
  assert.equal(shop.calculateBundle([{ productName: "Dell Inspiron", quantity: 1 }]).allAvailable, false);
  assert.equal(shop.calculateBundle([{ productName: "Tablet", quantity: 1 }]).ok, false);
});

test("06: tool schema rejects bad arguments", async () => {
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(filterProductsTool.invoke({ category: "laptop", minRamGB: 0 }));
});

test("06: search failure is disclosed and invented links removed", async (t) => {
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (url, options) =>
    String(url).includes("tavily") ? new Response("{}", { status: 500 }) : realFetch(url, options);
  t.after(() => (globalThis.fetch = realFetch));

  const model = fakeModel()
    .respondWithTools([{ name: "search_product", args: { productName: "ASUS Vivobook" } }])
    .respondWithTools([{ name: "tavily_search", args: { query: "ASUS Vivobook price India" } }])
    .respond(new AIMessage("Our store: INR 55,000. Online: https://invented.test/p"));
  const result = await post(createApp({ model, searchTool }), "/shopping/chat", { prompt: "Compare online" });
  assert.equal(result.status, 200);
  assert.doesNotMatch(result.body.response, /invented\.test/);
  assert.match(result.body.response, /online search failed/);
});

test("06: direct answer needs no tools; blank prompt is 400", async () => {
  const model = fakeModel().respond(new AIMessage("An OS manages hardware."));
  const app = () => createApp({ model, searchTool });
  assert.equal((await post(app(), "/shopping/chat", { prompt: " " })).status, 400);
  const result = await post(app(), "/shopping/chat", { prompt: "What is an operating system?" });
  assert.deepEqual(result.body, { response: "An OS manages hardware." });
});

import { tool } from "langchain";
import { z } from "zod";
import { calculateBundle, checkStock, filterProducts, searchProduct } from "./catalogue.js";

function logged(name, run) {
  return (input) => {
    console.log(`[tool] ${name} input=${JSON.stringify(input)}`);
    return JSON.stringify(run(input));
  };
}

const productName = z.string().trim().min(1).describe("Product name, e.g. 'ASUS Vivobook'.");
const budget = z.number().finite().nonnegative();

export const searchProductTool = tool(
  logged("search_product", (input) => searchProduct(input.productName)),
  {
    name: "search_product",
    description: "Look up one named product in OUR STORE: price, RAM and stock.",
    schema: z.object({ productName }),
  },
);

export const filterProductsTool = tool(logged("filter_products", filterProducts), {
  name: "filter_products",
  description: "List OUR STORE products in a category, optionally limited by price (inclusive) and minimum RAM.",
  schema: z.object({
    category: z.string().trim().min(1).describe("'laptop' or 'accessories'."),
    maxPrice: budget.optional().describe("Maximum price in INR, inclusive."),
    minRamGB: z.number().int().positive().optional().describe("Minimum RAM in GB."),
  }),
});

export const checkStockTool = tool(
  logged("check_stock", (input) => checkStock(input.productName)),
  {
    name: "check_stock",
    description: "Check whether one named product is currently in stock in OUR STORE.",
    schema: z.object({ productName }),
  },
);

export const bundleTool = tool(
  logged("calculate_bundle", (input) => calculateBundle(input.items, input.budget)),
  {
    name: "calculate_bundle",
    description: "Exact combined price of several OUR STORE products, with stock and optional budget check.",
    schema: z.object({
      items: z.array(z.object({ productName, quantity: z.number().int().positive().max(100) })).min(1).max(20),
      budget: budget.optional().describe("Total budget in INR."),
    }),
  },
);

export const storeTools = [searchProductTool, filterProductsTool, checkStockTool, bundleTool];

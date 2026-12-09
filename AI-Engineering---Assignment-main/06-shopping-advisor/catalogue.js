import { products } from "./data.js";

const normalise = (text) => text.trim().toLowerCase().replace(/\s+/g, " ");
const CATEGORY_ALIASES = { laptops: "laptop", accessory: "accessories" };

const describe = (product) => ({ ...product, inStock: product.stock > 0, currency: "INR" });

/** Exact name first; otherwise a partial name is accepted only if it identifies one product. */
function findProduct(productName) {
  const wanted = normalise(productName);
  const exact = products.find((product) => normalise(product.name) === wanted);
  if (exact) return { product: exact };

  const words = wanted.split(" ");
  const candidates = products.filter((product) => {
    const nameWords = normalise(product.name).split(" ");
    return words.every((word) => nameWords.includes(word));
  });
  return candidates.length === 1
    ? { product: candidates[0] }
    : { candidates: candidates.map((product) => product.name) };
}

const notFound = (productName, candidates) => ({
  found: false,
  productName,
  message: candidates.length ? "Several products match; ask which one." : "This product is not in the store catalogue.",
  candidates,
});

export function searchProduct(productName) {
  const { product, candidates } = findProduct(productName);
  return product ? { found: true, product: describe(product) } : notFound(productName, candidates);
}

export function checkStock(productName) {
  const { product, candidates } = findProduct(productName);
  if (!product) return notFound(productName, candidates);
  return { found: true, name: product.name, stock: product.stock, inStock: product.stock > 0 };
}

export const ramInGB = (ram) => {
  const match = /^(\d+)\s*GB$/i.exec(ram ?? "");
  return match ? Number(match[1]) : null;
};

export function filterProducts({ category, maxPrice, minRamGB }) {
  const wanted = CATEGORY_ALIASES[normalise(category)] ?? normalise(category);
  const matches = products.filter(
    (product) =>
      product.category === wanted &&
      (maxPrice === undefined || product.price <= maxPrice) &&
      // Products without a RAM value never satisfy a RAM requirement.
      (minRamGB === undefined || (ramInGB(product.ram) ?? -1) >= minRamGB),
  );
  return {
    count: matches.length,
    products: matches.map(describe),
    note: "Products with inStock=false cannot be bought now.",
  };
}

/** Bonus: combined price of selected products, with budget and stock checks. */
export function calculateBundle(items, budget) {
  const quantities = new Map();
  const unknown = [];

  for (const { productName, quantity } of items) {
    const { product } = findProduct(productName);
    if (!product) unknown.push(productName);
    else quantities.set(product, (quantities.get(product) ?? 0) + quantity);
  }
  if (unknown.length) {
    return { ok: false, message: "Some products are unknown or ambiguous.", unknown };
  }

  const lines = [...quantities].map(([product, quantity]) => ({
    name: product.name,
    quantity,
    unitPrice: product.price,
    lineTotal: product.price * quantity,
    available: product.stock >= quantity,
  }));
  const total = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const result = {
    ok: true,
    items: lines,
    total,
    allAvailable: lines.every((line) => line.available),
    currency: "INR",
  };
  if (budget !== undefined) {
    result.budget = budget;
    result.withinBudget = total <= budget;
    result.remaining = Math.max(budget - total, 0);
    result.exceedsBy = Math.max(total - budget, 0);
  }
  return result;
}

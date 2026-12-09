// Send an assignment's sample requests to its running server.
// Usage: npm run demo -- 01        (all requests)
//        npm run demo -- 01 3      (only the third, handy for screenshots)
import "dotenv/config";
import { readdirSync, readFileSync } from "node:fs";

const [id, only] = process.argv.slice(2);
const folder = id && readdirSync(".").find((name) => name.startsWith(`${id}-`));
if (!folder) {
  console.error("Usage: npm run demo -- <01..06> [request number]");
  process.exit(1);
}

const { port, path, requests } = JSON.parse(readFileSync(`${folder}/requests.json`, "utf8"));
const url = `http://localhost:${process.env.PORT || port}${path}`;

for (const [index, { name, body }] of requests.entries()) {
  if (only && Number(only) !== index + 1) continue;
  console.log(`\n=== ${index + 1}. ${name} ===\nPOST ${url}\n${JSON.stringify(body, null, 2)}`);
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await response.json();
    console.log(`\nHTTP ${response.status}\n${json.response ?? JSON.stringify(json)}`);
  } catch (error) {
    console.error(`Request failed (is the server running?): ${error.cause?.code ?? error.message}`);
    process.exit(1);
  }
}

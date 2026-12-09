import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel } from "langchain";
import { TavilySearch } from "@langchain/tavily";
import { post } from "./helpers.js";
import { createApp } from "../03-career-research/career.js";

const profile = {
  targetRole: "Backend Developer", currentSkills: ["Node.js"],
  experienceLevel: "Fresher", location: "India",
};
const searchTool = new TavilySearch({ tavilyApiKey: "test-key", maxResults: 5 });
const realFetch = globalThis.fetch;

/** Fake only the Tavily HTTP API; everything else uses the network as normal. */
function stubTavily(t, { status = 200, results = [] }) {
  globalThis.fetch = async (url, options) =>
    String(url).includes("tavily")
      ? new Response(JSON.stringify(status === 200 ? { results } : { detail: { error: "down" } }), { status })
      : realFetch(url, options);
  t.after(() => (globalThis.fetch = realFetch));
}

const searchThenAnswer = (answer) =>
  fakeModel()
    .respondWithTools([{ name: "tavily_search", args: { query: "backend fresher India" } }])
    .respond(new AIMessage(answer));

const run = (model, body = profile) => post(createApp({ model, searchTool }), "/career/analyze", body);

test("03: keeps retrieved URLs and removes invented ones", async (t) => {
  stubTavily(t, { results: [{ url: "https://example.com/jobs", title: "Jobs", content: "Node, SQL" }] });
  const result = await run(searchThenAnswer("See https://example.com/jobs. Also https://made-up.test/x."));
  assert.equal(result.status, 200);
  assert.equal(result.body.response, "See https://example.com/jobs. Also [unverified link removed].");
});

test("03: appends retrieved URLs if the model cited none", async (t) => {
  stubTavily(t, { results: [{ url: "https://example.com/a" }] });
  const result = await run(searchThenAnswer("Roadmap"));
  assert.match(result.body.response, /Pages retrieved by search:\n- https:\/\/example\.com\/a/);
});

test("03: search failure and empty results give a clear 502", async (t) => {
  for (const stub of [{ status: 500 }, { results: [] }]) {
    stubTavily(t, stub);
    const result = await run(searchThenAnswer("The market wants everything."));
    assert.equal(result.status, 502);
    assert.match(result.body.error, /research failed/);
  }
});

test("03: an answer with no search at all is rejected", async () => {
  const result = await run(fakeModel().respond(new AIMessage("From memory")));
  assert.equal(result.status, 502);
});

test("03: validation", async () => {
  const bad = [
    { ...profile, targetRole: undefined }, { ...profile, currentSkills: "Node" },
    { ...profile, currentSkills: [1] }, { ...profile, weeksAvailable: 0 },
    { ...profile, weeksAvailable: "6" }, { ...profile, location: "" },
  ];
  for (const body of bad) assert.equal((await run(fakeModel(), body)).status, 400);
});

test("03: empty skills and weeksAvailable are accepted and passed to the agent", async (t) => {
  stubTavily(t, { results: [{ url: "https://example.com/a" }] });
  const model = searchThenAnswer("Plan");
  const result = await run(model, { ...profile, currentSkills: [], weeksAvailable: 8 });
  assert.equal(result.status, 200);
  assert.match(model.calls[0].messages.at(-1).text, /Roadmap length: 8 week/);
});

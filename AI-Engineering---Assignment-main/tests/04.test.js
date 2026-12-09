import { test } from "node:test";
import assert from "node:assert/strict";
import { AIMessage, fakeModel } from "langchain";
import { post } from "./helpers.js";
import { lookupUniversityInformation } from "../04-university-helpdesk/lookup.js";
import { getUniversityInformation } from "../04-university-helpdesk/tools.js";
import { createApp } from "../04-university-helpdesk/helpdesk.js";

test("04: lookup normalises input and reports unknown topics", () => {
  assert.match(lookupUniversityInformation("  LIBRARY ").information, /8 AM to 10 PM/);
  assert.equal(lookupUniversityInformation("hostel wifi").found, false);
});

test("04: tool validates its input", async () => {
  assert.match(await getUniversityInformation.invoke({ topic: "fees" }), /December 5/);
  await assert.rejects(getUniversityInformation.invoke({ topic: 42 }));
});

test("04: agent calls the tool for two topics and returns only final text", async () => {
  const model = fakeModel()
    .respondWithTools([
      { name: "get_university_information", args: { topic: "examination" } },
      { name: "get_university_information", args: { topic: "fees" } },
    ])
    .respond(new AIMessage("Exams Dec 15, fees Dec 5."));
  const result = await post(createApp({ model }), "/helpdesk/chat", { prompt: "Exams and fees?" });
  assert.deepEqual(result, { status: 200, body: { response: "Exams Dec 15, fees Dec 5." } });
  const toolResults = model.calls[1].messages.filter((m) => m.type === "tool").map((m) => m.text);
  assert.equal(toolResults.length, 2);
});

test("04: blank prompt is 400, model failure is 502", async () => {
  const model = fakeModel().alwaysThrow(new Error("down"));
  assert.equal((await post(createApp({ model }), "/helpdesk/chat", { prompt: "" })).status, 400);
  assert.equal((await post(createApp({ model }), "/helpdesk/chat", { prompt: "hi" })).status, 502);
});

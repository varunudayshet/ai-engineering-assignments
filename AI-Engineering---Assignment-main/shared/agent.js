const AGENT_TIMEOUT_MS = 120_000;

/** Run the agent, log the tool trace to the terminal and return the full message list. */
export async function runAgent(agent, prompt) {
  const { messages } = await agent.invoke(
    { messages: [{ role: "user", content: prompt }] },
    { recursionLimit: 25, signal: AbortSignal.timeout(AGENT_TIMEOUT_MS) },
  );
  logTrace(messages);
  return messages;
}

/** Text of the last message, only if it is a finished AI answer (not a tool request or result). */
export function finalText(messages) {
  const last = messages.at(-1);
  if (!last || last.type !== "ai" || last.tool_calls?.length) return "";
  return last.text.trim();
}

function logTrace(messages) {
  for (const message of messages) {
    if (message.type === "ai") {
      for (const call of message.tool_calls ?? []) {
        console.log(`[agent] model requested ${call.name} ${JSON.stringify(call.args)}`);
      }
    } else if (message.type === "tool") {
      console.log(`[agent] ${message.name} returned (${String(message.content).length} chars)`);
    }
  }
}

import { ChatGoogle } from "@langchain/google";
import { requireEnv } from "./env.js";

/** One LangChain Gemini client. Call once at startup and reuse it. */
export function createChatModel() {
  return new ChatGoogle({
    apiKey: requireEnv("GOOGLE_API_KEY"),
    model: requireEnv("GEMINI_MODEL"),
    maxRetries: 2,
  });
}

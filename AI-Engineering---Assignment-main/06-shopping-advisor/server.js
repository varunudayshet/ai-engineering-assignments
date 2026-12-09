import { TavilySearch } from "@langchain/tavily";
import { requireEnv } from "../shared/env.js";
import { createChatModel } from "../shared/model.js";
import { startServer } from "../shared/http.js";
import { createApp } from "./advisor.js";

const model = createChatModel();
const searchTool = new TavilySearch({
  tavilyApiKey: requireEnv("TAVILY_API_KEY"),
  maxResults: 5,
  topic: "general",
  searchDepth: "basic",
});

startServer(createApp({ model, searchTool }), 3006, "/shopping/chat");

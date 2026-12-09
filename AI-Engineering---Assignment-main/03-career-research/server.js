import { TavilySearch } from "@langchain/tavily";
import { requireEnv } from "../shared/env.js";
import { createChatModel } from "../shared/model.js";
import { startServer } from "../shared/http.js";
import { createApp } from "./career.js";

const model = createChatModel();
const searchTool = new TavilySearch({
  tavilyApiKey: requireEnv("TAVILY_API_KEY"),
  maxResults: 5,
  topic: "general", // job postings and hiring guides are not "news"
  searchDepth: "basic",
});

startServer(createApp({ model, searchTool }), 3003, "/career/analyze");

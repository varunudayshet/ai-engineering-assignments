import { GoogleGenAI } from "@google/genai";
import { requireEnv } from "../shared/env.js";
import { startServer } from "../shared/http.js";
import { createApp } from "./support.js";

// SDK v3 defaults to the v1 API; v1beta is pinned because this app uses systemInstruction.
const client = new GoogleGenAI({
  apiKey: requireEnv("GOOGLE_API_KEY"),
  apiVersion: "v1beta",
  httpOptions: {
    retryOptions: { attempts: 3, initialDelay: 1, maxDelay: 4 },
  },
});
const app = createApp({ client, model: requireEnv("GEMINI_MODEL") });

startServer(app, 3001, "/support/reply");

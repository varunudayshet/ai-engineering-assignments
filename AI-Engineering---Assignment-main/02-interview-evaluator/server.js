import { createChatModel } from "../shared/model.js";
import { startServer } from "../shared/http.js";
import { createApp } from "./evaluator.js";

const app = createApp({ llm: createChatModel() });

startServer(app, 3002, "/interview/evaluate");

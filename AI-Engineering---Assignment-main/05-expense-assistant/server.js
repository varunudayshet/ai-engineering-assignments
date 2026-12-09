import { createChatModel } from "../shared/model.js";
import { startServer } from "../shared/http.js";
import { createApp } from "./assistant.js";

startServer(createApp({ model: createChatModel() }), 3005, "/expenses/chat");

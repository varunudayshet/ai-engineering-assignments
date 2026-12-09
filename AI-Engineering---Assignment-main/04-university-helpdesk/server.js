import { createChatModel } from "../shared/model.js";
import { startServer } from "../shared/http.js";
import { createApp } from "./helpdesk.js";

startServer(createApp({ model: createChatModel() }), 3004, "/helpdesk/chat");

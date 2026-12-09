import express from "express";
import { ValidationError, requireObject } from "./validate.js";

/**
 * Build an Express app with one POST route.
 * validate(body) runs first, so invalid requests never reach a model.
 * generate(input) must return the final text.
 */
export function createApiApp({ path, validate, generate }) {
  const app = express();
  app.use(express.json({ limit: "100kb" }));

  app.post(path, async (req, res) => {
    let input;
    try {
      input = validate(requireObject(req.body));
    } catch (error) {
      if (error instanceof ValidationError) return res.status(400).json({ error: error.message });
      throw error;
    }

    try {
      const text = await generate(input);
      if (typeof text !== "string" || !text.trim()) throw new Error("The model returned an empty answer.");
      return res.status(200).json({ response: text.trim() });
    } catch (error) {
      // Details stay in the terminal; clients get a generic message.
      console.error(`[error] ${error.name}: ${error.message}`);
      const message = error.publicMessage ?? "The AI service could not complete the request. Please try again.";
      return res.status(502).json({ error: message });
    }
  });

  app.use((req, res) => res.status(404).json({ error: `Not found. Use POST ${path}.` }));

  // Handles malformed JSON and oversized bodies.
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    const status = error.status >= 400 && error.status < 500 ? error.status : 500;
    res.status(status).json({ error: status === 500 ? "Internal server error." : "Invalid request body." });
  });

  return app;
}

export function startServer(app, defaultPort, path) {
  const port = Number(process.env.PORT) || defaultPort;
  app.listen(port, (error) => {
    if (error) {
      console.error(`Could not start on port ${port}: ${error.message}`);
      process.exit(1);
    }
    console.log(`Listening on http://localhost:${port}  (POST ${path})`);
  });
}

import { createApp } from "./app.js";
import { config } from "./config.js";

const app = createApp();

const server = app.listen(config.port, () => {
  console.log(`Store API listening on http://localhost:${config.port} (${config.nodeEnv})`);
});

// Hosts like Render send SIGTERM before stopping the app. Closing the server
// lets requests already in progress finish instead of being cut off.
function shutdown(signal: string) {
  console.log(`${signal} received, closing server`);
  server.close(() => process.exit(0));
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

import { createApp } from "./app.js";
import { config } from "./config.js";
import type { ClientKey } from "./middleware/auth.js";

// Turn the configured keys into clients with scopes. Only keys that are set are added.
const apiKeys: ClientKey[] = [
  { name: "agent", key: config.agentApiKey, scopes: ["stock:read", "orders:read"] },
];
if (config.stockOnlyApiKey) {
  apiKeys.push({ name: "stock-only", key: config.stockOnlyApiKey, scopes: ["stock:read"] });
}

const app = createApp({ apiKeys });

const server = app.listen(config.port, () => {
  console.log(`Store API listening on http://localhost:${config.port} (${config.nodeEnv})`);
  console.log(`API clients: ${apiKeys.map((k) => k.name).join(", ")}`); // names only, never keys
});

// Hosts like Render send SIGTERM before stopping the app. Closing the server
// lets requests already in progress finish instead of being cut off.
function shutdown(signal: string) {
  console.log(`${signal} received, closing server`);
  server.close(() => process.exit(0));
}
process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

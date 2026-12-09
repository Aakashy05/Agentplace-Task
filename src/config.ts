// All settings come from environment variables, read once at startup.
// If one is wrong we fail immediately, instead of failing later on a request.

// Locally, read .env if there is one. On Render the variables are set in the
// dashboard and there is no .env file, so a missing file is fine.
try {
  process.loadEnvFile();
} catch {
  // no .env file: use the real environment
}

function readPort(): number {
  const raw = process.env.PORT ?? "3000";
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number from 1 to 65535, got "${raw}"`);
  }
  return port;
}

// A short or missing key is a setup mistake, so refuse to start rather than run unprotected.
function readKey(name: string, required: boolean): string | undefined {
  const value = process.env[name]?.trim();
  if (!value) {
    if (required) throw new Error(`${name} is not set. Copy .env.example to .env and fill it in.`);
    return undefined;
  }
  if (value.length < 24) throw new Error(`${name} must be at least 24 characters long.`);
  return value;
}

export const config = {
  port: readPort(),
  nodeEnv: process.env.NODE_ENV ?? "development",
  // Key the Agentplace agent uses: may read stock and orders.
  agentApiKey: readKey("AGENT_API_KEY", true)!,
  // Optional second key that may read stock only. Used to prove a 403 on scope.
  stockOnlyApiKey: readKey("STOCK_ONLY_API_KEY", false),
} as const;

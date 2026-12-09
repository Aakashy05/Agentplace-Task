// All settings come from environment variables, read once at startup.
// If one is wrong we fail immediately, instead of failing later on a request.

function readPort(): number {
  const raw = process.env.PORT ?? "3000";
  const port = Number(raw);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`PORT must be a whole number from 1 to 65535, got "${raw}"`);
  }
  return port;
}

export const config = {
  port: readPort(),
  nodeEnv: process.env.NODE_ENV ?? "development",
} as const;

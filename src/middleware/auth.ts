import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";
import { ForbiddenError, UnauthorizedError } from "../errors.js";

// Two separate questions, answered by two separate middlewares:
//   authenticate   -> WHO is calling?          (fails with 401)
//   requireScope   -> MAY they do this?        (fails with 403)

export type Scope = "stock:read" | "orders:read";

export interface ApiClient {
  name: string;
  scopes: readonly Scope[];
}

export interface ClientKey extends ApiClient {
  key: string;
}

// Lets TypeScript know res.locals.client exists and what shape it has.
declare global {
  namespace Express {
    interface Locals {
      client?: ApiClient;
    }
  }
}

// SHA-256 turns any key into exactly 32 bytes. timingSafeEqual needs equal-length
// inputs, and we keep only hashes in memory, never the raw keys.
const sha256 = (value: string) => createHash("sha256").update(value).digest();

export function createAuthenticator(clients: ClientKey[]): RequestHandler {
  const known = clients.map(({ name, scopes, key }) => ({ name, scopes, keyHash: sha256(key) }));

  return (req, res, next) => {
    // Expect exactly: Authorization: Bearer <key>
    const match = /^Bearer ([^\s]+)$/.exec(req.get("authorization") ?? "");
    if (!match?.[1]) throw new UnauthorizedError();

    const presented = sha256(match[1]);

    // Compare against every key, without stopping early. A normal === returns as
    // soon as one byte differs, so its timing would hint how close a guess was.
    let matched: ApiClient | undefined;
    for (const client of known) {
      if (timingSafeEqual(presented, client.keyHash)) {
        matched = { name: client.name, scopes: client.scopes };
      }
    }
    if (!matched) throw new UnauthorizedError();

    res.locals.client = matched; // later middleware reads who is calling from here
    next();
  };
}

export function requireScope(scope: Scope): RequestHandler {
  return (_req, res, next) => {
    const client = res.locals.client;
    // If authenticate didn't run (a wiring mistake), refuse rather than allow: "fail closed".
    if (!client) throw new UnauthorizedError();
    if (!client.scopes.includes(scope)) {
      throw new ForbiddenError(`This API key is not allowed to use ${scope}.`);
    }
    next();
  };
}

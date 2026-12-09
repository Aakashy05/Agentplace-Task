import type { RequestHandler } from "express";
import type { z } from "zod";
import { ValidationError } from "../errors.js";

// Builds a middleware that checks req.params against a zod schema.
// Runs before the route handler, so services and repositories only ever
// receive IDs that are already in the right format.
//
// The generic <S> carries the schema's type through to Express, so the next
// handler sees req.params.productId as `string` instead of `string | string[] | undefined`.
export function validateParams<S extends z.ZodType<Record<string, string>>>(
  schema: S,
): RequestHandler<z.infer<S>> {
  return (req, _res, next) => {
    const result = schema.safeParse(req.params);
    if (!result.success) {
      // First problem is enough: each route has a single param.
      const message = result.error.issues[0]?.message ?? "Invalid request parameters.";
      throw new ValidationError(message); // Express 5 sends this to errorHandler
    }
    next();
  };
}

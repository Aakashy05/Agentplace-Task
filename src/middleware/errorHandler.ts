import type { NextFunction, Request, Response } from "express";
import { AppError } from "../errors.js";

// The only place that writes error responses. Express recognises an error
// handler by its four parameters, so `next` must stay even though it's unused.
// Express 5 sends both thrown errors and rejected promises from routes here.
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  if (err instanceof AppError) {
    // HTTP says a 401 must name the auth scheme the caller should use.
    if (err.status === 401) res.set("WWW-Authenticate", "Bearer");
    res.status(err.status).json({ error: { code: err.code, message: err.message } });
    return;
  }

  // Anything else is a bug. Log the details for us; tell the caller nothing internal.
  console.error(`Unhandled error on ${req.method} ${req.originalUrl}`, err);
  res.status(500).json({
    error: { code: "INTERNAL_ERROR", message: "Something went wrong on our side." },
  });
}

// Errors the API expects and knows how to describe to a caller.
// Any layer can throw one; the error handler turns it into an HTTP response.
// Services choose the status and code, but never touch req or res.

export class AppError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = new.target.name;
  }
}

// 400: the request itself is malformed. The caller must fix it; retrying won't help.
export class ValidationError extends AppError {
  constructor(message: string, code = "INVALID_ID") {
    super(400, code, message);
  }
}

// 401: we don't know who you are (key missing, malformed or wrong).
export class UnauthorizedError extends AppError {
  constructor(message = "Missing or invalid API key.") {
    super(401, "UNAUTHORIZED", message);
  }
}

// 403: we know who you are, and you may not do this.
export class ForbiddenError extends AppError {
  constructor(message: string) {
    super(403, "FORBIDDEN", message);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, "NOT_FOUND", message);
  }
}

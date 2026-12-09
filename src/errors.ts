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

export class NotFoundError extends AppError {
  constructor(message: string) {
    super(404, "NOT_FOUND", message);
  }
}

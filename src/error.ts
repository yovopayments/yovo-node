export class YovoError extends Error {
  readonly statusCode?: number;
  readonly code?: string;
  readonly body?: unknown;

  constructor(
    message: string,
    opts: { statusCode?: number; code?: string; body?: unknown } = {},
  ) {
    super(message);
    this.name = "YovoError";
    this.statusCode = opts.statusCode;
    this.code = opts.code;
    this.body = opts.body;
  }
}

export class APIError extends YovoError {
  constructor(
    message: string,
    opts: { statusCode?: number; code?: string; body?: unknown } = {},
  ) {
    super(message, opts);
    this.name = "APIError";
  }
}

export class SignatureVerificationError extends YovoError {
  constructor(message: string) {
    super(message);
    this.name = "SignatureVerificationError";
  }
}

export function errorFromResponse(statusCode: number, body: unknown): APIError {
  let message = "Request failed";
  let code: string | undefined;

  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    const error = record.error;
    if (error && typeof error === "object") {
      const errObj = error as Record<string, unknown>;
      if (typeof errObj.message === "string") message = errObj.message;
      if (errObj.code != null) code = String(errObj.code);
    } else if (typeof record.message === "string") {
      message = record.message;
    }
    if (code == null && record.code != null) code = String(record.code);
  }

  return new APIError(message, { statusCode, code, body });
}

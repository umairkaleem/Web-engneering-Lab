// Everything that checks incoming API data lives here, so route.ts stays short.

export class ApiError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export type ListQuery =
  | { mode: "offset"; limit: number; offset: number }
  | { mode: "cursor"; limit: number; after: number };

const MAX_LIMIT = 50;
const DEFAULT_LIMIT = 10;

// Reads a query parameter that must be a whole number such as 0, 5 or 20.
function readWholeNumber(params: URLSearchParams, name: string): number | undefined {
  const values = params.getAll(name);
  if (values.length === 0) return undefined;
  if (values.length > 1) {
    throw new ApiError(400, "INVALID_QUERY", `${name} may only be given once.`);
  }
  if (!/^\d+$/.test(values[0])) {
    throw new ApiError(400, "INVALID_QUERY", `${name} must be a whole number.`);
  }
  const value = Number(values[0]);
  if (!Number.isSafeInteger(value)) {
    throw new ApiError(400, "INVALID_QUERY", `${name} is too large.`);
  }
  return value;
}

export function parseListQuery(params: URLSearchParams): ListQuery {
  const limit = readWholeNumber(params, "limit") ?? DEFAULT_LIMIT;
  if (limit > MAX_LIMIT) {
    throw new ApiError(400, "INVALID_QUERY", `limit must be ${MAX_LIMIT} or fewer.`);
  }

  if (params.has("after") && params.has("offset")) {
    throw new ApiError(
      400,
      "INVALID_QUERY",
      "Use either after or offset, not both.",
    );
  }

  if (params.has("after")) {
    const after = readWholeNumber(params, "after") as number;
    if (after < 1) {
      throw new ApiError(400, "INVALID_QUERY", "after must be a positive whole number.");
    }
    return { mode: "cursor", limit, after };
  }

  const offset = readWholeNumber(params, "offset") ?? 0;
  return { mode: "offset", limit, offset };
}

// A visible ASCII character is anything from "!" to "~" (no spaces).
const KEY_PATTERN = /^[\x21-\x7E]{1,100}$/;

export function readIdempotencyKey(headers: Headers): string {
  const key = headers.get("Idempotency-Key");
  if (key === null) {
    throw new ApiError(400, "INVALID_IDEMPOTENCY_KEY", "The Idempotency-Key header is required.");
  }
  if (!KEY_PATTERN.test(key)) {
    throw new ApiError(
      400,
      "INVALID_IDEMPOTENCY_KEY",
      "Idempotency-Key must be 1 to 100 visible ASCII characters.",
    );
  }
  return key;
}

export async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ApiError(400, "INVALID_JSON", "The request body must be valid JSON.");
  }
}

function cleanText(value: unknown, label: string, maxLength: number): string {
  if (typeof value !== "string") {
    throw new ApiError(422, "VALIDATION_ERROR", `${label} must be a string.`);
  }
  const text = value.trim();
  if (text === "") {
    throw new ApiError(422, "VALIDATION_ERROR", `${label} is required.`);
  }
  if (text.length > maxLength) {
    throw new ApiError(
      422,
      "VALIDATION_ERROR",
      `${label} must be ${maxLength} characters or fewer.`,
    );
  }
  return text;
}

export function validateBody(body: unknown): { name: string; message: string } {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new ApiError(422, "VALIDATION_ERROR", "The body must be a JSON object.");
  }
  const fields = body as Record<string, unknown>;
  return {
    name: cleanText(fields.name, "Name", 80),
    message: cleanText(fields.message, "Message", 1000),
  };
}

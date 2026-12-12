export class InputError extends Error {
  code: string;
  field?: string;
  status: 400 | 404 | 405 | 413 | 415 | 422;
  path: string[] = [];
  fromQuery = false;

  constructor(code: string, message: string, field?: string, status: InputError["status"] = 400) {
    super(message);
    this.code = code;
    this.field = field;
    this.status = status;
  }

  prepend(...segments: string[]) {
    this.path.unshift(...segments);
    return this;
  }
}

export const errorDocs = "https://unitprice.nuttakul-sv.workers.dev/#errors";

export function errorBody(code: string, message: string, field: string | null = null, pointer: string | null = null) {
  return { error: { code, message, field, pointer, docs: errorDocs } };
}

export function describeInput(error: InputError, method: string, route: string) {
  const { field, path, fromQuery } = error;
  let pointer: string | null = null;
  if (method === "GET" && field !== undefined && (error.status !== 413 || error.code === "UNKNOWN_PARAMETER")) {
    pointer = route === "/v1/compare" && (path[0] === "offers" || (field === "offers" && error.code !== "UNKNOWN_PARAMETER")) ? "offer" : field;
  } else if (method === "POST" && !fromQuery && field !== undefined && (error.code === "UNKNOWN_PARAMETER" || !["query", "pretty"].includes(field))) {
    if (error.code === "WORK_LIMIT_EXCEEDED" && field !== "need") pointer = "";
    else if (!["INVALID_CONTENT_TYPE", "BODY_TOO_LARGE", "INVALID_JSON"].includes(error.code)) {
      const parts = field === "body" && error.code !== "UNKNOWN_PARAMETER" ? path : [...path, field];
      pointer = parts.map(key => "/" + key.replace(/~/g, "~0").replace(/\//g, "~1")).join("");
    }
  }
  const prefix = path.map((key, i) => /^\d+$/.test(key) ? `[${key}]` : (i ? "." : "") + key).join("");
  return errorBody(error.code, error.message, prefix ? prefix + (field && field !== "body" ? "." + field : "") : field, pointer);
}

export function fail(message: string, field?: string, code = "INVALID_INPUT"): never {
  throw new InputError(code, message, field);
}

export function invalid(message: string, field?: string, code = "INVALID_INPUT"): never {
  throw new InputError(code, message, field, 422);
}

export function record(value: unknown, field = "body"): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) fail("Expected a JSON object.", field);
  return value as Record<string, unknown>;
}

export function keys(value: Record<string, unknown>, allowed: readonly string[]): void {
  for (const key of Object.keys(value)) {
    if (!allowed.includes(key)) fail("Unknown parameter.", key, "UNKNOWN_PARAMETER");
  }
}

export function string(value: unknown, field: string, max = 200): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) {
    fail(`Expected non-empty text of at most ${max} characters.`, field);
  }
  return value.trim();
}

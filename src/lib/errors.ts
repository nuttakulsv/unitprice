export class InputError extends Error {
  constructor(
    public code: string,
    message: string,
    public field?: string,
    public status: 400 | 404 | 405 | 413 | 422 = 400,
  ) {
    super(message);
  }
}

export function fail(message: string, field?: string, code = "INVALID_INPUT"): never {
  throw new InputError(code, message, field);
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

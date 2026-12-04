export function camelToSnake(key: string): string {
  return key.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
}

export function snakeToCamel(key: string): string {
  return key.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
}

export function mapKeysDeep(
  value: unknown,
  transform: (key: string) => string,
): unknown {
  if (Array.isArray(value)) {
    return value.map((item) => mapKeysDeep(item, transform));
  }
  if (value && typeof value === "object" && !(value instanceof Date)) {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      out[transform(k)] = mapKeysDeep(v, transform);
    }
    return out;
  }
  return value;
}

export function toSnakeCaseParams(
  params: Record<string, unknown> | null | undefined,
): Record<string, unknown> | undefined {
  if (!params) return undefined;
  return mapKeysDeep(params, camelToSnake) as Record<string, unknown>;
}

export function toCamelCaseResponse(value: unknown): unknown {
  return mapKeysDeep(value, snakeToCamel);
}

export function dropUndefined(
  params: Record<string, unknown> | null | undefined,
): Record<string, unknown> {
  if (!params) return {};
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

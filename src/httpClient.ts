import { APIError, YovoError, errorFromResponse } from "./error.js";
import {
  dropUndefined,
  sleep,
  toCamelCaseResponse,
  toSnakeCaseParams,
} from "./utils.js";

export const DEFAULT_API_VERSION = "2026-11-19";
export const SANDBOX_BASE_URL = "https://pay-sandbox.yovo.de";
export const LIVE_BASE_URL = "https://pay.yovo.de";

const RETRYABLE = new Set([409, 429, ...Array.from({ length: 100 }, (_, i) => 500 + i)]);

export type RequestOptions = {
  idempotencyKey?: string;
};

export type YovoConfig = {
  publishableKey?: string;
  apiVersion?: string;
  /** @internal Tests / local only — host normally follows the secret key. */
  apiBase?: string;
  /** @internal Alias of `apiBase`. */
  baseURL?: string;
  timeout?: number;
  maxNetworkRetries?: number;
  /** Injected fetch for tests */
  fetch?: typeof fetch;
};

export function inferBaseUrl(secretKey: string): string {
  if (secretKey.startsWith("sk_test_")) return SANDBOX_BASE_URL;
  if (secretKey.startsWith("sk_live_")) return LIVE_BASE_URL;
  return SANDBOX_BASE_URL;
}

export class HttpClient {
  readonly secretKey: string;
  readonly publishableKey?: string;
  readonly apiVersion: string;
  readonly baseURL: string;
  readonly timeout: number;
  readonly maxNetworkRetries: number;
  private readonly fetchImpl: typeof fetch;

  constructor(secretKey: string, config: YovoConfig = {}) {
    this.secretKey = secretKey;
    this.publishableKey = config.publishableKey;
    this.apiVersion = config.apiVersion ?? DEFAULT_API_VERSION;
    this.baseURL = (
      config.apiBase ??
      config.baseURL ??
      inferBaseUrl(secretKey)
    ).replace(/\/$/, "");
    this.timeout = config.timeout ?? 80_000;
    this.maxNetworkRetries = config.maxNetworkRetries ?? 2;
    this.fetchImpl = config.fetch ?? fetch;
  }

  private buildHeaders(idempotencyKey?: string): Record<string, string> {
    const headers: Record<string, string> = {
      Accept: "application/json",
      "X-Secret-Key": this.secretKey,
      "Yovo-Version": this.apiVersion,
      "User-Agent": "Yovo/Node",
    };
    if (this.publishableKey) {
      headers["X-Publishable-Key"] = this.publishableKey;
    }
    if (idempotencyKey) {
      headers["Idempotency-Key"] = idempotencyKey;
    }
    return headers;
  }

  private shouldRetry(
    method: string,
    status: number,
    idempotencyKey?: string,
  ): boolean {
    if (!RETRYABLE.has(status)) return false;
    if (method.toUpperCase() === "GET") return true;
    if (method.toUpperCase() === "POST" && idempotencyKey) return true;
    return false;
  }

  async request<T = unknown>(
    method: string,
    path: string,
    opts: {
      params?: Record<string, unknown>;
      body?: Record<string, unknown> | null;
      idempotencyKey?: string;
      expectJson?: boolean;
    } = {},
  ): Promise<T> {
    const expectJson = opts.expectJson !== false;
    const headers = this.buildHeaders(opts.idempotencyKey);
    const snakeParams = toSnakeCaseParams(dropUndefined(opts.params));
    let query = "";
    if (snakeParams && Object.keys(snakeParams).length) {
      const search = new URLSearchParams();
      for (const [k, v] of Object.entries(snakeParams)) {
        search.set(k, String(v));
      }
      query = `?${search.toString()}`;
    }

    let body: string | undefined;
    if (opts.body !== undefined && opts.body !== null) {
      headers["Content-Type"] = "application/json";
      body = JSON.stringify(toSnakeCaseParams(opts.body));
    }

    const url = `${this.baseURL}${path}${query}`;
    const methodUpper = method.toUpperCase();
    const maxAttempts = this.maxNetworkRetries + 1;
    let attempt = 0;

    while (true) {
      attempt += 1;
      let response: Response;
      try {
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), this.timeout);
        try {
          response = await this.fetchImpl(url, {
            method: methodUpper,
            headers,
            body,
            signal: controller.signal,
          });
        } finally {
          clearTimeout(timer);
        }
      } catch (err) {
        if (attempt >= maxAttempts) {
          throw new YovoError(
            `Network error communicating with Yovo: ${
              err instanceof Error ? err.message : String(err)
            }`,
          );
        }
        await sleep(Math.min(2 ** (attempt - 1), 4) * 1000);
        continue;
      }

      if (
        this.shouldRetry(methodUpper, response.status, opts.idempotencyKey) &&
        attempt < maxAttempts
      ) {
        await sleep(Math.min(2 ** (attempt - 1), 4) * 1000);
        continue;
      }

      if (!expectJson) {
        if (!response.ok) {
          let parsed: unknown = null;
          try {
            parsed = await response.json();
          } catch {
            /* ignore */
          }
          throw errorFromResponse(response.status, parsed);
        }
        const buf = Buffer.from(await response.arrayBuffer());
        return buf as unknown as T;
      }

      const text = await response.text();
      let json: unknown = null;
      if (text) {
        try {
          json = JSON.parse(text);
        } catch {
          throw new APIError(
            `Yovo ${methodUpper} ${path} returned non-JSON (${response.status})`,
            { statusCode: response.status, body: text.slice(0, 200) },
          );
        }
      }

      if (!response.ok) {
        throw errorFromResponse(response.status, json);
      }

      return toCamelCaseResponse(json) as T;
    }
  }
}

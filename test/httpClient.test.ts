import { describe, expect, it, vi } from "vitest";
import {
  APIError,
  LIVE_BASE_URL,
  SANDBOX_BASE_URL,
  Yovo,
  inferBaseUrl,
} from "../src/index.js";

describe("inferBaseUrl", () => {
  it("picks sandbox for sk_test_", () => {
    expect(inferBaseUrl("sk_test_abc")).toBe(SANDBOX_BASE_URL);
  });
  it("picks live for sk_live_", () => {
    expect(inferBaseUrl("sk_live_abc")).toBe(LIVE_BASE_URL);
  });
});

describe("HttpClient request", () => {
  it("sends auth headers and snake_case body; returns camelCase", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          id: "cs_1",
          object: "checkout.session",
          client_secret: "sec",
          ui_mode: "embedded",
        }),
        { status: 200, headers: { "Content-Type": "application/json" } },
      ),
    );

    const yovo = new Yovo("sk_test_abc", {
      publishableKey: "pk_test_abc",
      fetch: fetchMock as unknown as typeof fetch,
    });

    const session = await yovo.checkout.sessions.create(
      {
        uiMode: "embedded",
        mode: "payment",
        lineItems: [{ product: "prod_1", quantity: 1 }],
        returnUrl: "https://example.com/return",
        // Legacy mistake — SDK must drop successUrl for embedded.
        successUrl: "https://example.com/ok",
      },
      { idempotencyKey: "order-1" },
    );

    expect(session.clientSecret).toBe("sec");
    expect(session.uiMode).toBe("embedded");

    expect(fetchMock).toHaveBeenCalledOnce();
    const [url, init] = fetchMock.mock.calls[0]!;
    expect(String(url)).toBe(`${SANDBOX_BASE_URL}/v1/checkout/sessions`);
    const headers = init!.headers as Record<string, string>;
    expect(headers["X-Secret-Key"]).toBe("sk_test_abc");
    expect(headers["X-Publishable-Key"]).toBe("pk_test_abc");
    expect(headers["Idempotency-Key"]).toBe("order-1");
    expect(headers["Yovo-Version"]).toBe("2026-11-19");
    expect(JSON.parse(String(init!.body))).toEqual({
      ui_mode: "embedded",
      mode: "payment",
      line_items: [{ product: "prod_1", quantity: 1 }],
      return_url: "https://example.com/return",
    });
  });

  it("raises APIError on 4xx", async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          error: { message: "Bad request", code: "invalid_request" },
        }),
        { status: 400, headers: { "Content-Type": "application/json" } },
      ),
    );

    const yovo = new Yovo("sk_test_abc", {
      fetch: fetchMock as unknown as typeof fetch,
    });

    await expect(yovo.products.retrieve("prod_x")).rejects.toMatchObject({
      name: "APIError",
      message: "Bad request",
      code: "invalid_request",
      statusCode: 400,
    } satisfies Partial<APIError>);
  });
});

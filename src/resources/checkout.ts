import type { RequestOptions } from "../httpClient.js";
import { APIResource, type YovoClientLike } from "./base.js";

export class Checkout {
  readonly sessions: CheckoutSessionsResource;

  constructor(client: YovoClientLike) {
    this.sessions = new CheckoutSessionsResource(client);
  }
}

function checkoutSessionCreateBody(
  params: Record<string, unknown>,
): Record<string, unknown> {
  const body = { ...params };
  const uiMode = String(body.uiMode ?? body.ui_mode ?? "")
    .trim()
    .toLowerCase();
  // Stripe twin: embedded → return_url only; hosted → success_url only.
  if (uiMode === "embedded") {
    if (body.returnUrl == null && body.return_url == null) {
      const legacy = body.successUrl ?? body.success_url;
      if (legacy != null) {
        body.returnUrl = legacy;
      }
    }
    delete body.successUrl;
    delete body.success_url;
  } else if (uiMode === "hosted") {
    if (body.successUrl == null && body.success_url == null) {
      const legacy = body.returnUrl ?? body.return_url;
      if (legacy != null) {
        body.successUrl = legacy;
      }
    }
    delete body.returnUrl;
    delete body.return_url;
  }
  return body;
}

export class CheckoutSessionsResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/checkout/sessions", {
      body: checkoutSessionCreateBody(params),
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/checkout/sessions/${id}`, { params });
  }

  expire(id: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/checkout/sessions/${id}/expire`, {
      ...this.requestOpts(options),
    });
  }
}

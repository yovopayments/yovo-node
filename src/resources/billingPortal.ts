import type { RequestOptions } from "../httpClient.js";
import { APIResource, type YovoClientLike } from "./base.js";

export class BillingPortal {
  readonly sessions: BillingPortalSessionsResource;

  constructor(client: YovoClientLike) {
    this.sessions = new BillingPortalSessionsResource(client);
  }
}

export class BillingPortalSessionsResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/billing_portal/sessions", {
      body: params,
      ...this.requestOpts(options),
    });
  }
}

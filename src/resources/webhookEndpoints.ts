import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class WebhookEndpointsResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/webhook_endpoints", {
      body: params,
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/webhook_endpoints/${id}`, { params });
  }

  update(id: string, params: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("PATCH", `/v1/webhook_endpoints/${id}`, { body: params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/webhook_endpoints", { params });
  }

  del(id: string): Promise<Record<string, unknown> | null> {
    return this.request("DELETE", `/v1/webhook_endpoints/${id}`);
  }
}

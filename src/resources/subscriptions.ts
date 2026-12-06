import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class SubscriptionsResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/subscriptions", {
      body: params,
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/subscriptions/${id}`, { params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/subscriptions", { params });
  }

  update(id: string, params: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("PATCH", `/v1/subscriptions/${id}`, { body: params });
  }

  preview(
    id: string,
    params?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/subscriptions/${id}/preview`, {
      body: params ?? {},
      ...this.requestOpts(options),
    });
  }

  cancel(
    id: string,
    params?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/subscriptions/${id}/cancel`, {
      body: params ?? null,
      ...this.requestOpts(options),
    });
  }

  pause(
    id: string,
    params?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/subscriptions/${id}/pause`, {
      body: params ?? null,
      ...this.requestOpts(options),
    });
  }

  resume(
    id: string,
    params?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/subscriptions/${id}/resume`, {
      body: params ?? null,
      ...this.requestOpts(options),
    });
  }
}

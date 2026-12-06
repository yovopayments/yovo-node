import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class CustomersResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/customers", {
      body: params,
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/customers/${id}`, { params });
  }

  update(id: string, params: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("PATCH", `/v1/customers/${id}`, { body: params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/customers", { params });
  }

  delete(
    id: string,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("DELETE", `/v1/customers/${id}`, {
      ...this.requestOpts(options),
    });
  }

  del(
    id: string,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.delete(id, options);
  }
}

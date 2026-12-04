import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class ProductsResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/products", {
      body: params,
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/products/${id}`, { params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/products", { params });
  }
}

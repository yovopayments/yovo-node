import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class PromotionCodesResource extends APIResource {
  create(
    params: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", "/v1/promotion_codes", {
      body: params,
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/promotion_codes/${id}`, { params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/promotion_codes", { params });
  }
}

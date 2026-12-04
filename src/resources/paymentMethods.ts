import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class PaymentMethodsResource extends APIResource {
  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/payment_methods", { params });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/payment_methods/${id}`, { params });
  }

  detach(id: string, options?: RequestOptions): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/payment_methods/${id}/detach`, {
      ...this.requestOpts(options),
    });
  }
}

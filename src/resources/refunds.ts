import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class RefundsResource extends APIResource {
  create(
    paymentId: string,
    params?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/payments/${paymentId}/refund`, {
      body: params ?? null,
      ...this.requestOpts(options),
    });
  }

  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/refunds/${id}`, { params });
  }
}

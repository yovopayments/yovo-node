import { APIResource } from "./base.js";

export class PaymentsResource extends APIResource {
  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/payments/${id}`, { params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/payments", { params });
  }
}

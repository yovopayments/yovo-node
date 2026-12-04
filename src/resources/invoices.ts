import type { RequestOptions } from "../httpClient.js";
import { APIResource } from "./base.js";

export class InvoicesResource extends APIResource {
  retrieve(id: string, params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", `/v1/invoices/${id}`, { params });
  }

  list(params?: Record<string, unknown>): Promise<Record<string, unknown>> {
    return this.request("GET", "/v1/invoices", { params });
  }

  pay(
    id: string,
    params?: Record<string, unknown>,
    options?: RequestOptions,
  ): Promise<Record<string, unknown>> {
    return this.request("POST", `/v1/invoices/${id}/pay`, {
      body: params ?? null,
      ...this.requestOpts(options),
    });
  }

  pdf(id: string): Promise<Buffer> {
    return this.request<Buffer>("GET", `/v1/invoices/${id}/pdf`, {
      expectJson: false,
    });
  }
}

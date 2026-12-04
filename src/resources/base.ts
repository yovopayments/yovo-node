import type { HttpClient, RequestOptions } from "../httpClient.js";

export type YovoClientLike = {
  _requestor: HttpClient;
};

export class APIResource {
  protected readonly _client: YovoClientLike;

  constructor(client: YovoClientLike) {
    this._client = client;
  }

  protected request<T = unknown>(
    method: string,
    path: string,
    opts: {
      params?: Record<string, unknown>;
      body?: Record<string, unknown> | null;
      idempotencyKey?: string;
      expectJson?: boolean;
    } = {},
  ): Promise<T> {
    return this._client._requestor.request<T>(method, path, opts);
  }

  protected requestOpts(options?: RequestOptions): { idempotencyKey?: string } {
    return { idempotencyKey: options?.idempotencyKey };
  }
}

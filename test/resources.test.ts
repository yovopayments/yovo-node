import { describe, expect, it, vi } from "vitest";
import { Yovo } from "../src/index.js";

function jsonResponse(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

describe("resource paths", () => {
  it("hits expected endpoints", async () => {
    const calls: Array<{ method: string; url: string }> = [];
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = (init?.method ?? "GET").toUpperCase();
      calls.push({ method, url });
      return jsonResponse({ ok: true });
    });

    const yovo = new Yovo("sk_test_abc", {
      apiBase: "https://api.test",
      fetch: fetchMock as unknown as typeof fetch,
    });

    await yovo.customers.create({ email: "a@b.com" });
    await yovo.customers.retrieve("cus_1");
    await yovo.customers.update("cus_1", { name: "Ada" });
    await yovo.customers.list({ email: "a@b.com" });

    await yovo.checkout.sessions.expire("cs_1");
    await yovo.subscriptions.cancel("sub_1", { cancelAtPeriodEnd: true });
    await yovo.refunds.create("pay_1", { amount: 100 });
    await yovo.billingPortal.sessions.create({
      customer: "cus_1",
      returnUrl: "https://example.com",
    });
    await yovo.paymentMethods.detach("pm_1");
    await yovo.webhookEndpoints.del("we_1");
    await yovo.promotionCodes.list();
    await yovo.invoices.pay("inv_1");

    const paths = calls.map((c) => `${c.method} ${c.url.replace("https://api.test", "")}`);
    expect(paths).toEqual([
      "POST /v1/customers",
      "GET /v1/customers/cus_1",
      "PATCH /v1/customers/cus_1",
      "GET /v1/customers?email=a%40b.com",
      "POST /v1/checkout/sessions/cs_1/expire",
      "POST /v1/subscriptions/sub_1/cancel",
      "POST /v1/payments/pay_1/refund",
      "POST /v1/billing_portal/sessions",
      "POST /v1/payment_methods/pm_1/detach",
      "DELETE /v1/webhook_endpoints/we_1",
      "GET /v1/promotion_codes",
      "POST /v1/invoices/inv_1/pay",
    ]);
  });
});

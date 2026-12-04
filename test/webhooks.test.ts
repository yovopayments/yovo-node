import { createHmac } from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  SignatureVerificationError,
  computeSignature,
  constructEvent,
} from "../src/index.js";

function sign(secret: string, timestamp: number, body: string): string {
  const sig = createHmac("sha256", secret)
    .update(`${timestamp}.${body}`)
    .digest("hex");
  return `t=${timestamp},v1=${sig}`;
}

describe("webhooks.constructEvent", () => {
  const secret = "whsec_test_secret";
  const body = JSON.stringify({
    id: "evt_123",
    type: "payment.paid",
    data: { object: { id: "pay_1", payment_status: "paid" } },
  });

  it("verifies a valid signature and camelCases the event", () => {
    const ts = Math.floor(Date.now() / 1000);
    const header = sign(secret, ts, body);
    const event = constructEvent(body, header, secret);
    expect(event.id).toBe("evt_123");
    expect(event.type).toBe("payment.paid");
    const data = event.data as { object: { paymentStatus: string } };
    expect(data.object.paymentStatus).toBe("paid");
  });

  it("rejects a bad signature", () => {
    const ts = Math.floor(Date.now() / 1000);
    expect(() =>
      constructEvent(body, `t=${ts},v1=deadbeef`, secret),
    ).toThrow(SignatureVerificationError);
  });

  it("rejects an old timestamp", () => {
    const ts = Math.floor(Date.now() / 1000) - 10_000;
    const header = sign(secret, ts, body);
    expect(() => constructEvent(body, header, secret)).toThrow(
      SignatureVerificationError,
    );
  });

  it("computeSignature matches header v1", () => {
    const ts = 1_700_000_000;
    expect(computeSignature(secret, ts, body)).toBe(
      createHmac("sha256", secret).update(`${ts}.${body}`).digest("hex"),
    );
  });
});

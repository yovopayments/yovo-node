import { createHmac, timingSafeEqual } from "node:crypto";
import { SignatureVerificationError } from "./error.js";
import { toCamelCaseResponse } from "./utils.js";

export const DEFAULT_TOLERANCE = 300;

function parseSignatureHeader(header: string): { timestamp: number; signature: string } {
  const parts: Record<string, string> = {};
  for (const piece of header.split(",")) {
    const trimmed = piece.trim();
    if (!trimmed) continue;
    const eq = trimmed.indexOf("=");
    if (eq === -1) continue;
    parts[trimmed.slice(0, eq)] = trimmed.slice(eq + 1);
  }

  const t = parts.t;
  const v1 = parts.v1;
  if (!t || !v1) {
    throw new SignatureVerificationError(
      "Invalid Yovo-Signature header: expected t= and v1= components.",
    );
  }
  const timestamp = Number(t);
  if (!Number.isFinite(timestamp)) {
    throw new SignatureVerificationError(
      "Invalid Yovo-Signature header: t must be a unix timestamp.",
    );
  }
  return { timestamp, signature: v1 };
}

export function computeSignature(
  secret: string,
  timestamp: number,
  rawBody: string | Buffer,
): string {
  const payload = typeof rawBody === "string" ? rawBody : rawBody.toString("utf8");
  return createHmac("sha256", secret)
    .update(`${timestamp}.${payload}`)
    .digest("hex");
}

export function verifySignature(
  rawBody: string | Buffer,
  header: string,
  secret: string,
  tolerance = DEFAULT_TOLERANCE,
): void {
  const { timestamp, signature } = parseSignatureHeader(header);
  const now = Math.floor(Date.now() / 1000);
  if (Math.abs(now - timestamp) > tolerance) {
    throw new SignatureVerificationError(
      `Timestamp outside the tolerance zone (${tolerance}s).`,
    );
  }

  const expected = computeSignature(secret, timestamp, rawBody);
  const a = Buffer.from(signature, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length || !timingSafeEqual(a, b)) {
    throw new SignatureVerificationError(
      "No signatures found matching the expected signature.",
    );
  }
}

export function constructEvent(
  payload: string | Buffer,
  sigHeader: string,
  secret: string,
  tolerance = DEFAULT_TOLERANCE,
): Record<string, unknown> {
  verifySignature(payload, sigHeader, secret, tolerance);
  const text = typeof payload === "string" ? payload : payload.toString("utf8");
  let event: unknown;
  try {
    event = JSON.parse(text);
  } catch {
    throw new SignatureVerificationError("Webhook payload is not valid JSON.");
  }
  if (!event || typeof event !== "object" || Array.isArray(event)) {
    throw new SignatureVerificationError("Webhook payload must be a JSON object.");
  }
  return toCamelCaseResponse(event) as Record<string, unknown>;
}

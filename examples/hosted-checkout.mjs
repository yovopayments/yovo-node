/**
 * Create a hosted checkout session.
 *
 *   YOVO_SECRET_KEY=sk_test_… YOVO_PUBLISHABLE_KEY=pk_test_… node examples/hosted-checkout.mjs
 */
import Yovo from "../dist/index.js";

const secretKey = process.env.YOVO_SECRET_KEY;
const publishableKey = process.env.YOVO_PUBLISHABLE_KEY;
if (!secretKey) {
  console.error("Set YOVO_SECRET_KEY");
  process.exit(1);
}

const yovo = new Yovo(secretKey, { publishableKey });

const session = await yovo.checkout.sessions.create(
  {
    mode: "payment",
    uiMode: "hosted",
    lineItems: [
      {
        name: "Demo item",
        amount: 4900,
        currency: "eur",
        quantity: 1,
      },
    ],
    successUrl: "https://example.com/success?session_id={CHECKOUT_SESSION_ID}",
    cancelUrl: "https://example.com/cancel",
  },
  { idempotencyKey: `demo-${Date.now()}` },
);

console.log(session);

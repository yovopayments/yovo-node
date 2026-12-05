# `@yovo/node`

Node.js library for the [Yovo](https://yovo.de) Payments API.

```bash
npm install @yovo/node
```

## Usage

```ts
import Yovo from "@yovo/node";

const yovo = new Yovo("sk_test_…", { publishableKey: "pk_test_…" });

const session = await yovo.checkout.sessions.create(
  {
    uiMode: "embedded",
    mode: "payment",
    // Optional: bind a customer so vaulted cards appear in the embed.
    customer: "cus_…",
    lineItems: [{ product: "prod_…", quantity: 1 }],
    // Embedded: return_url only (Stripe twin). Hosted uses success_url instead.
    returnUrl:
      "https://merchant.example/return?session_id={CHECKOUT_SESSION_ID}",
  },
  { idempotencyKey: "order-123" },
);

// Mount with @yovopayments/checkout using session.clientSecret + returnUrl
// Browser calls to /pay/{client_secret} are CORS-allowed for that return_url origin.

// Change payment method: setup + customer (no hand-rolled card list).
const setup = await yovo.checkout.sessions.create(
  {
    uiMode: "embedded",
    mode: "setup",
    customer: "cus_…",
    returnUrl:
      "https://merchant.example/billing?session_id={CHECKOUT_SESSION_ID}",
  },
  { idempotencyKey: "setup-123" },
);
```

### Webhooks

```ts
const event = yovo.webhooks.constructEvent(
  rawBody, // string | Buffer — exact request body
  req.headers["yovo-signature"],
  process.env.YOVO_WEBHOOK_SECRET!,
);
```

Verify with the raw body (before JSON parsing). Header format: `Yovo-Signature: t=…,v1=…`.

## Configuration

| Option | Default |
|--------|---------|
| `publishableKey` | — (sent as `X-Publishable-Key` when set) |
| `apiVersion` | `2026-11-19` (`Yovo-Version`) |
| `timeout` | 80000 ms |
| `maxNetworkRetries` | 2 |

The API host follows the secret key: `sk_test_` → sandbox, `sk_live_` → live.

Request params use **camelCase**; they are converted to snake_case on the wire. Responses are returned in camelCase.

## Resources

`checkout.sessions`, `customers`, `products`, `subscriptions`, `payments`, `invoices`, `paymentMethods`, `refunds`, `billingPortal.sessions`, `webhookEndpoints`, `promotionCodes`, `webhooks.constructEvent`

## Development

```bash
npm install
npm test
npm run build
```

## License

MIT

# `@yovopayments/node`

Node.js library for the [Yovo](https://yovo.de) Payments API.

```bash
npm i @yovopayments/node
```

## Usage

```ts
import Yovo from "@yovopayments/node";

const yovo = new Yovo("sk_test_…", { publishableKey: "pk_test_…" });

// Hosted checkout — redirect the shopper to session.url
const hosted = await yovo.checkout.sessions.create(
  {
    mode: "payment",
    lineItems: [{ product: "prod_…", quantity: 1 }],
    successUrl:
      "https://merchant.example/done?session_id={CHECKOUT_SESSION_ID}",
  },
  { idempotencyKey: "order-123" },
);

// Embedded checkout — mount session.clientSecret with @yovopayments/checkout
const embedded = await yovo.checkout.sessions.create(
  {
    uiMode: "embedded",
    mode: "payment",
    customer: "cus_…", // optional; shows vaulted cards in the embed
    lineItems: [{ product: "prod_…", quantity: 1 }],
    returnUrl:
      "https://merchant.example/return?session_id={CHECKOUT_SESSION_ID}",
  },
  { idempotencyKey: "order-123-embed" },
);
```

Hosted sessions take `successUrl` (and reject `returnUrl`). Embedded sessions take `returnUrl` (and reject `successUrl`).

### Webhooks

```ts
const event = yovo.webhooks.constructEvent(
  rawBody, // string | Buffer — exact request body
  req.headers["yovo-signature"],
  process.env.YOVO_WEBHOOK_SECRET!,
);
```

Verify with the raw body (before JSON parsing). Header format: `Yovo-Signature: t=…,v1=…`. Fulfill on `payment.paid` / `invoice.paid`, not on the success redirect.

## Configuration

| Option | Default |
|--------|---------|
| `publishableKey` | — (sent as `X-Publishable-Key`; required by `/v1`) |
| `apiVersion` | `2026-11-19` (`Yovo-Version`) |
| `timeout` | 80000 ms |
| `maxNetworkRetries` | 2 |

The API host follows the secret key: `sk_test_` → sandbox, `sk_live_` → live.

Request params use **camelCase**; they are converted to snake_case on the wire. Responses are returned in camelCase.

## Resources

`checkout.sessions`, `customers` (`create`, `retrieve`, `update`, `list`, `delete`/`del`), `products`, `subscriptions` (`create`, `retrieve`, `list`, `update`, `preview`, `cancel`, `pause`, `resume`), `payments`, `invoices`, `paymentMethods`, `refunds`, `billingPortal.sessions`, `webhookEndpoints`, `promotionCodes`, `webhooks.constructEvent`

## License

MIT

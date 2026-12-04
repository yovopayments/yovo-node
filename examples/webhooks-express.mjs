/**
 * Minimal Express webhook verifier.
 *
 *   npm i express
 *   YOVO_WEBHOOK_SECRET=whsec_… node examples/webhooks-express.mjs
 */
import express from "express";
import Yovo from "../dist/index.js";

const secret = process.env.YOVO_WEBHOOK_SECRET;
if (!secret) {
  console.error("Set YOVO_WEBHOOK_SECRET");
  process.exit(1);
}

const yovo = new Yovo(process.env.YOVO_SECRET_KEY || "sk_test_placeholder");
const app = express();

app.post(
  "/webhooks",
  express.raw({ type: "application/json" }),
  (req, res) => {
    const sig = req.headers["yovo-signature"];
    try {
      const event = yovo.webhooks.constructEvent(
        req.body,
        Array.isArray(sig) ? sig[0] : String(sig || ""),
        secret,
      );
      console.log("event", event.type, event.id);
      res.json({ received: true });
    } catch (err) {
      console.error(err);
      res.status(400).send(`Webhook Error: ${err.message}`);
    }
  },
);

app.listen(4242, () => console.log("Listening on :4242/webhooks"));

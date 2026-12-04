import { HttpClient, type YovoConfig } from "./httpClient.js";
import { BillingPortal } from "./resources/billingPortal.js";
import { Checkout } from "./resources/checkout.js";
import { CustomersResource } from "./resources/customers.js";
import { InvoicesResource } from "./resources/invoices.js";
import { PaymentMethodsResource } from "./resources/paymentMethods.js";
import { PaymentsResource } from "./resources/payments.js";
import { ProductsResource } from "./resources/products.js";
import { PromotionCodesResource } from "./resources/promotionCodes.js";
import { RefundsResource } from "./resources/refunds.js";
import { SubscriptionsResource } from "./resources/subscriptions.js";
import { WebhookEndpointsResource } from "./resources/webhookEndpoints.js";
import { constructEvent } from "./webhooks.js";

export class WebhooksFacade {
  constructEvent(
    payload: string | Buffer,
    sigHeader: string,
    secret: string,
    tolerance?: number,
  ): Record<string, unknown> {
    return constructEvent(payload, sigHeader, secret, tolerance);
  }
}

export class Yovo {
  /** @internal */
  readonly _requestor: HttpClient;

  readonly checkout: Checkout;
  readonly customers: CustomersResource;
  readonly products: ProductsResource;
  readonly subscriptions: SubscriptionsResource;
  readonly payments: PaymentsResource;
  readonly invoices: InvoicesResource;
  readonly paymentMethods: PaymentMethodsResource;
  readonly refunds: RefundsResource;
  readonly billingPortal: BillingPortal;
  readonly webhookEndpoints: WebhookEndpointsResource;
  readonly promotionCodes: PromotionCodesResource;
  readonly webhooks: WebhooksFacade;

  constructor(secretKey: string, config: YovoConfig = {}) {
    if (!secretKey || typeof secretKey !== "string") {
      throw new Error("Secret API key is required.");
    }
    this._requestor = new HttpClient(secretKey, config);

    this.checkout = new Checkout(this);
    this.customers = new CustomersResource(this);
    this.products = new ProductsResource(this);
    this.subscriptions = new SubscriptionsResource(this);
    this.payments = new PaymentsResource(this);
    this.invoices = new InvoicesResource(this);
    this.paymentMethods = new PaymentMethodsResource(this);
    this.refunds = new RefundsResource(this);
    this.billingPortal = new BillingPortal(this);
    this.webhookEndpoints = new WebhookEndpointsResource(this);
    this.promotionCodes = new PromotionCodesResource(this);
    this.webhooks = new WebhooksFacade();
  }
}

export default Yovo;

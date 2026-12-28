# Test Whop payments on localhost

Set the sandbox credentials in your local `.env`.

```dotenv
WHOP_ENVIRONMENT=sandbox
WHOP_SANDBOX_API_KEY=your_sandbox_account_api_key
WHOP_SANDBOX_WEBHOOK_SECRET=your_sandbox_webhook_signing_secret
```

Use the sandbox dashboard to get the credentials. The key needs read access to
payments and memberships and webhook management access for the delivery API.
Set `WHOP_SANDBOX_COMPANY_ID` if the key cannot resolve the account.

`vibe dev` starts the listener automatically when the sandbox key is set.
Look for the Whop startup line in the dev log. Stop the server to stop its
listener. For a dev server started before the listener was available, use
`vibe whop listen` from the same project and database configuration.

```bash
vibe whop listen
vibe whop listen --port=3002
vibe whop listen --events=payment.succeeded,payment.failed
vibe whop listen --checkout-ids=ch_example
```

Use `--checkout-ids` on a shared sandbox to limit resource polling to the
listed checkouts and their memberships. Only one listener can own a local port
in the project. The terminal prints the
event type and the response from your app. A successful response means the
normal webhook handler acknowledged the event. The listener stores delivered
IDs locally and catches up on the retained history after a restart. The
webhook handler also deduplicates fulfillment when an event is delivered twice.
If the local route returns an error, check the selected port and make sure the
server and listener use the same sandbox signing secret.

## Finish checkout in a second tab

On localhost, Whop sandbox checkout opens in a new tab. The app tab waits
for the listener to deliver the payment. When the checkout is fulfilled,
that tab shows your plan or credits without a reload. If your browser
blocks the new tab, click **Open Whop checkout** on the waiting page.

## How events reach localhost

The listener reuses an enabled account webhook subscribed to all handled
events, or requests a dedicated sandbox webhook for those events. It uses a
reserved `.invalid` domain for the dedicated webhook,
so a payment payload never goes to a third-party receiver. When the delivery
API is usable, the listener pages through its history and forwards the stored
event. Whop returns a JSON object for the body, which the listener serializes
as JSON before signing. It keeps the original event ID and sends a fresh
signature using your sandbox signing secret.

Whop currently requires a publicly reachable URL and rejects the reserved
destination. In that case the listener reads the official payments and
memberships APIs. It recovers recent payments and reconciles membership
state for checkouts and memberships known to the local database. It signs
those events and POSTs them to the same webhook route. This mode recovers
payment outcomes and subscription state. Refund, dispute and other
delivery-only events require the delivery API. If more than one previously
unsettled checkout for the same local account has paid for different
memberships, the listener reports the checkouts for review before it
replays them. Normal fulfillment can close sibling checkout links and
disable a duplicate membership's renewal.

The service runs exclusively against the Whop sandbox and forwards to
localhost. You can use Whop's documented test cards to exercise a purchase
or decline.

## Card form on your own page

The card form opens on `/<locale>/checkout/<id>` of your site, and a paid
checkout returns to your overview. Whop shows Apple Pay and Google Pay there
only on a verified domain. Until your domain is verified, production buyers
get Whop's hosted page, so no wallet disappears. The sandbox always uses your
own page. To switch production over:

1. Deploy. The app serves Apple's file at
   `/.well-known/apple-developer-merchantid-domain-association`.
2. Register the exact host of your site for Apple Pay in the Whop dashboard.
3. Wait up to ten minutes after Whop reports it as ready.

[Apple Pay guide](https://docs.whop.com/payments/apple-pay)

[Sandbox guide](https://docs.whop.com/developer/guides/sandbox) ·
[Webhook guide](https://docs.whop.com/developer/guides/webhooks) ·
[Delivery API](https://docs.whop.com/api-reference/webhooks/list-deliveries)

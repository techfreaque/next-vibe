# Whop authorization delivery and recovery

Whop requires a 2xx response within five seconds. Failed deliveries retain
their webhook ID and are retried after roughly 30 seconds, 2 minutes, 8
minutes, 30 minutes, 1 hour, 3 hours, 6 hours, then every 12 hours. The 12
retries span about 71 hours. Deliveries can arrive out of order. An endpoint
can be disabled after 72 hours of failure, and re-enabling it leaves a gap for
events from the disabled period. [Whop webhook delivery](https://docs.whop.com/developer/guides/webhooks#delivery)

The webhook reads current payment state before executing a hold decision. A
transitioning payment or failed lookup produces a failure response and keeps
the delivery unprocessed. The signed event retains the original checkout and
card details for scoring. Recovery reuses the inventory lookup at renderer
startup, after a failed verified delivery, and on the next verified Whop event.
A successful delivery's inventory pass acts on authorizations already five
minutes old. A database lock allows one inventory run at a time
and a per-payment lock serializes it against delivery. The admin tool defaults
to an inventory preview. An overdue authorization still raises the finance alert.

## Ignored deliveries reviewed on December 27, 2026

The 14-day production query grouped original event type, status and substatus.
Historical rows didn't store an explicit ignore reason.

| Event                                                              | Status / substatus                         | Count | Classification                                                                                                |
| ------------------------------------------------------------------ | ------------------------------------------ | ----: | ------------------------------------------------------------------------------------------------------------- |
| payment.authorized                                                 | authorized / incomplete                    |     1 | Missed review hold with scheduled capture.                                                                    |
| payment.pending                                                    | pending / pending                          |     1 | Delayed checkout. Delivery predates pending-payment support.                                                  |
| dispute_alert.created                                              | unset / unset                              |     8 | Actionable issuer alerts. The stored payloads contained payment references and predate the dedicated handler. |
| payment.created                                                    | open / incomplete                          | 1,190 | Checkout created before any payment decision.                                                                 |
| refund.created                                                     | pending / unset                            |    33 | Refund in progress. The refund handler acts on confirmed refunds.                                             |
| account.updated                                                    | active / unset                             |   405 | Account metadata.                                                                                             |
| card.frozen, card.updated                                          | frozen or active / unset                   |     3 | Card lifecycle notifications.                                                                                 |
| chat.message.created, events.created                               | unset / unset                              | 1,273 | Chat and general event notifications.                                                                         |
| financial_activity.funds_available, ledger_account.funds_available | unset / unset                              |    16 | Settlement notifications outside checkout fulfillment.                                                        |
| identity_profile.needs_action, identity_profile.updated            | unset / unset                              |     4 | Identity profile lifecycle.                                                                                   |
| member.created, member.updated                                     | joined / unset                             |   813 | Membership access uses the membership events.                                                                 |
| payout.created, payout.updated                                     | in_review, completed or processing / unset |    21 | Payout lifecycle.                                                                                             |
| plan.created, plan.updated                                         | unset / unset                              |    21 | Catalog lifecycle.                                                                                            |
| setup_intent.requires_action, setup_intent.succeeded               | requires_action or succeeded / unset       |     2 | Payment method setup.                                                                                         |
| swap.completed                                                     | unset / unset                              |     3 | Balance conversion.                                                                                           |

The historical review did not replay any production delivery or call capture,
void, or refund. An unexpected payment delivery now records diagnostics and
returns a failure response for Whop redelivery.

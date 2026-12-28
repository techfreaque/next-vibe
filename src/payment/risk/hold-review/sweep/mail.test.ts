import { render } from "@react-email/render";
import { expect, it } from "bun:test";

import { SubscriptionPlan } from "@/subscription/enum";

import { HoldOutcome, HoldReason } from "../enum";
import { buildOverdueHoldMail } from "./mail";

const payment = {
  paymentId: "pay_example_hidden",
  holdUserId: "1234abcd-0000-4000-8000-000000000001",
  holdAgeMs: (2 * 60 + 22) * 60_000,
  holdAmountMinor: 2000,
  holdCurrency: "USD",
  holdRiskScore: 91,
  holdPlanId: SubscriptionPlan.PLUS,
  holdReason: HoldReason.CHECKOUT_POLICY,
};

it("reports the observed void with its duration and no operator action", async () => {
  const mail = buildOverdueHoldMail(
    { ...payment, holdOutcome: HoldOutcome.VOIDED },
    "en-US",
    "https://example.invalid",
  );
  expect(mail.subject).toBe(
    "[finance] Reserved card payment of $20.00: Voided, nothing charged.",
  );
  expect(mail.text).toContain("Time reserved: 2 hr 22 min");
  expect(mail.text).toContain("Risk score: 91 / 100");
  expect(mail.text).toContain("Account: 1234abcd\n");
  expect(mail.text).toContain("Card checkout policy");
  expect(mail.text).toContain("Plan: Plus");
  expect(mail.text).not.toContain("subscriptionPlus.name");
  expect(mail.text).toContain("No further action");
  expect(mail.text).not.toContain(payment.paymentId);
  expect(mail.text).not.toContain("Needs you");
  expect(await render(mail.jsx)).toContain(
    "/tools/payment-attempt-dossier?arg.userId=",
  );
});

it("asks for an operator only if the authorization remains open or a decision failed", () => {
  for (const outcome of [
    HoldOutcome.HELD,
    HoldOutcome.PENDING,
    "decision-failed",
  ]) {
    const mail = buildOverdueHoldMail(
      { ...payment, holdOutcome: outcome },
      "en-US",
    );
    expect(mail.text).toContain("Needs you");
    expect(mail.text).not.toContain("nothing charged");
    expect(mail.text).not.toContain(payment.paymentId);
  }
  expect(
    buildOverdueHoldMail(
      { ...payment, holdOutcome: HoldOutcome.VOIDED },
      "de-DE",
    ).text,
  ).toContain("Es wurde nichts abgebucht.");
});

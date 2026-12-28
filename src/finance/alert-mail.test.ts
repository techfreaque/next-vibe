import { render } from "@react-email/render";
import { expect, it } from "bun:test";

import { HoldOutcome, HoldReason } from "@/payment/risk/hold-review/enum";

import { composeFinanceAlertMail } from "./alert-mail";
import { AlertSeverity, FinanceAlertType, FinanceAlertTypeDB, FinanceSource } from "./enum";

it("renders each finance alert from named evidence without dumping its metadata", async () => {
  for (const type of FinanceAlertTypeDB) {
    const mail = composeFinanceAlertMail({
      type,
      subject: FinanceSource.NANO_GPT,
      severity: AlertSeverity.WARNING,
      dedupKey: `test:${type}`,
      message: "private application detail",
      metadata: {
        privateField: "private application detail",
        balanceUsd: 12.48,
        checkoutsStarted: 5,
        coverageMarginPct: -20,
        spendUsd: 27,
        cancellationCount: 6,
        disputeCount: 3,
        refundRatePct: 12,
        upstreamCostUsd: 20,
      },
    }, "en-US");
    expect(mail.subject.startsWith("[finance]")).toBe(true);
    expect(mail.text).toContain("What to do");
    expect(mail.text).not.toContain("private application detail");
    expect(mail.text).not.toContain("privateField");
    expect(await render(mail.jsx)).not.toContain("private application detail");
  }
});

it("routes overdue Whop holds through the decided-payment mail", () => {
  const mail = composeFinanceAlertMail({
    type: FinanceAlertType.CHECKOUT_STALL,
    subject: "payments",
    severity: AlertSeverity.CRITICAL,
    dedupKey: "whop-hold-overdue:pay_example",
    message: "prior overdue warning",
    metadata: {
      holdOutcome: HoldOutcome.VOIDED,
      holdReason: HoldReason.CHECKOUT_POLICY,
      holdAmountMinor: 2000,
      holdCurrency: "USD",
      holdRiskScore: 91,
      holdAgeMs: 8_520_000,
      paymentId: "pay_example",
    },
  }, "en-US");
  expect(mail.subject).toContain("Voided, nothing charged");
  expect(mail.text).toContain("No further action");
  expect(mail.text).not.toContain("pay_example");
  expect(mail.text).not.toContain("prior overdue warning");
});

it("renders the same debit split in the mail for every supported language", async () => {
  for (const locale of ["en-US", "de-DE", "pl-PL", "fr-FR", "it-IT", "sk-SK", "hi-IN", "pt-BR", "id-ID", "es-ES"] as const) {
    const mail = composeFinanceAlertMail({
      type: FinanceAlertType.BALANCE_DRAIN,
      subject: FinanceSource.VENICE,
      severity: AlertSeverity.CRITICAL,
      dedupKey: "test:drain",
      message: "",
      metadata: {
        spendBasis: "provider-api",
        spendUsd: 8,
        explainedUsd: 4,
        unexplainedUsd: 3,
        timingUsd: 1,
        ledgerAvailable: true,
        sharedKey: true,
      },
    }, locale);
    const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD" });
    expect(mail.text).toContain(money.format(3));
    expect(mail.text).toContain(money.format(4));
    expect(mail.text).toContain(money.format(1));
    expect(mail.text).not.toContain("{{");
    expect(await render(mail.jsx)).toContain(money.format(3));
  }
});

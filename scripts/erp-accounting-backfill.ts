import "next-vibe/platforms/cli/runtime/cli-widget-plugin";

import { createHash } from "node:crypto";
import { and, asc, eq, gt, gte, inArray, lt, lte, sql } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { closeDatabase, db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { accountingPeriods, exchangeRates } from "@/chart-of-accounts/db";
import { companies } from "@/companies/db";
import { supplierEvidenceRecords } from "@/finance/supplier-evidence/db";
import {
  persistVerifiedAccountingEvidence,
  readWhopAccountingEvidence,
} from "@/payment/accounting/capture";
import { paymentAccountingOffers } from "@/payment/accounting/db";
import {
  type AccountingEvidence,
  merchantCredentialId,
  mergeHistoricalAccountingEvidence,
  readVerifiedAccountingEvidence,
} from "@/payment/accounting/evidence";
import { SalesAccountingRepository } from "@/payment/accounting/repository";
import { readStripeProcessorFeeEvidence } from "@/payment/accounting/stripe-fee";
import {
  paymentBillLines,
  paymentBills,
  paymentTransactions,
  paymentWebhooks,
} from "@/payment/db";
import { PaymentProvider } from "@/payment/enum";
import { paymentEnv } from "@/payment/env";
import { getWhopCredentials } from "@/payment/providers/whop/config";
import { companyTaxRegimes } from "@/tax/regime/db";

const argsSchema = z.tuple([
  z.uuid(),
  z.iso.date(),
  z.iso.date(),
  z
    .string()
    .regex(/^[a-f0-9]{64}$/u)
    .optional(),
]);
const webhookEventTypes = [
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
  "invoice.paid",
  "invoice.payment_succeeded",
  "charge.succeeded",
  "charge.updated",
  "charge.refunded",
  "refund.created",
  "refund.updated",
  "credit_note.created",
  "credit_note.updated",
];
const envelope = z.object({
  type: z.string().optional(),
  livemode: z.boolean().optional(),
  payment_id: z.union([z.string(), z.number().int()]).optional(),
  invoice_id: z.union([z.string(), z.number().int()]).optional(),
});
const metadata = z.object({ productId: z.string().min(1) });
const apiReference = z.object({
  account: z.string().optional(),
  data: z.object({
    id: z.string().optional(),
    paid_at: z.iso.datetime({ offset: true }).optional(),
    created_at: z.iso.datetime({ offset: true }).optional(),
    object: z
      .object({
        id: z.string().optional(),
        balance_transaction: z
          .union([z.string(), z.object({ id: z.string() })])
          .optional(),
        created: z.number().int().optional(),
      })
      .optional(),
  }),
});
const counts = new Map<string, number>();
const logger = createEndpointLogger(false, defaultLocale);

function count(provider: string, kind: string, status: string): void {
  const key = `${provider}/${kind}/${status}`;
  counts.set(key, (counts.get(key) ?? 0) + 1);
}

function identity(evidence: AccountingEvidence): string {
  return JSON.stringify([
    evidence.provider,
    evidence.merchantId,
    evidence.sourceKind,
    evidence.externalId,
  ]);
}

async function recover(
  data: z.infer<ReturnType<typeof z.json>>,
  body: string,
  until: Date,
  external: Map<string, AccountingEvidence[]>,
): Promise<AccountingEvidence[]> {
  const parsed = envelope.safeParse(data);
  if (!parsed.success) {
    return [];
  }
  const event = parsed.data;
  if (event.livemode === true) {
    const secret = paymentEnv.STRIPE_WEBHOOK_SECRET;
    if (!secret) {
      return [];
    }
    const credentialId = merchantCredentialId(secret);
    const evidence = readVerifiedAccountingEvidence(
      body,
      PaymentProvider.STRIPE,
      credentialId,
    );
    if (evidence) {
      return [evidence];
    }
    const reference = apiReference.safeParse(data);
    const charge = reference.data?.data.object;
    if (
      !charge?.balance_transaction ||
      (charge.created !== undefined && charge.created * 1000 >= until.getTime())
    ) {
      return [];
    }
    const key = JSON.stringify([
      reference.data?.account,
      charge.id,
      typeof charge.balance_transaction === "string"
        ? charge.balance_transaction
        : charge.balance_transaction.id,
    ]);
    const saved = external.get(key);
    if (saved) {
      return saved;
    }
    const hydrated = await readStripeProcessorFeeEvidence(body, credentialId);
    const result = hydrated ? [hydrated] : [];
    if (result.length) {
      external.set(key, result);
    }
    return result;
  }
  if (event.livemode === false) {
    return [];
  }
  if (event.payment_id && event.invoice_id) {
    const secret = paymentEnv.NOWPAYMENTS_IPN_SECRET;
    if (!secret) {
      return [];
    }
    const transactions = await db
      .select({ metadata: paymentTransactions.metadata })
      .from(paymentTransactions)
      .where(
        and(
          eq(paymentTransactions.provider, PaymentProvider.NOWPAYMENTS),
          eq(paymentTransactions.providerSessionId, String(event.invoice_id)),
        ),
      )
      .limit(2);
    const [transaction] = transactions;
    const product = metadata.safeParse(transaction?.metadata);
    const evidence =
      product.success && transactions.length === 1
        ? readVerifiedAccountingEvidence(
            body,
            PaymentProvider.NOWPAYMENTS,
            merchantCredentialId(secret),
            product.data.productId,
          )
        : undefined;
    return evidence ? [evidence] : [];
  }
  if (event.type?.startsWith("payment.") || event.type?.startsWith("refund.")) {
    const merchant = getWhopCredentials();
    if (merchant.environment !== "production" || !merchant.accountId) {
      return [];
    }
    const source = apiReference.safeParse(data).data?.data;
    const sourceDate = source?.paid_at ?? source?.created_at;
    if (
      !source?.id ||
      (sourceDate && Date.parse(sourceDate) >= until.getTime())
    ) {
      return [];
    }
    return readWhopAccountingEvidence(
      body,
      merchant.environment,
      merchant.accountId,
    );
  }
  return [];
}

async function loadEvidence(
  from: Date,
  until: Date,
): Promise<AccountingEvidence[]> {
  const candidates = new Map<string, AccountingEvidence | null>();
  const external = new Map<string, AccountingEvidence[]>();
  let after: string | undefined;
  for (;;) {
    const rows = await db
      .select({ id: paymentWebhooks.id, data: paymentWebhooks.data })
      .from(paymentWebhooks)
      .where(
        and(
          eq(paymentWebhooks.processed, true),
          gte(paymentWebhooks.createdAt, from),
          inArray(paymentWebhooks.eventType, webhookEventTypes),
          after ? gt(paymentWebhooks.id, after) : undefined,
        ),
      )
      .orderBy(asc(paymentWebhooks.id))
      .limit(250);
    if (!rows.length) {
      break;
    }
    for (const row of rows) {
      after = row.id;
      const body =
        typeof row.data === "string" ? row.data : JSON.stringify(row.data);
      let payload: z.infer<ReturnType<typeof z.json>>;
      try {
        const parsed = z.json().safeParse(JSON.parse(body));
        if (!parsed.success) {
          count("source", "webhook", "unreadable");
          continue;
        }
        payload = parsed.data;
      } catch {
        count("source", "webhook", "unreadable");
        continue;
      }
      const recovered = await recover(payload, body, until, external);
      if (!recovered.length) {
        count("source", "webhook", "unsupported");
      }
      for (const evidence of recovered) {
        if (
          evidence.grossMinor <= 0 ||
          evidence.sourceDate < from ||
          evidence.sourceDate >= until
        ) {
          continue;
        }
        const key = identity(evidence);
        const existing = candidates.get(key);
        if (existing === undefined) {
          candidates.set(key, evidence);
          continue;
        }
        const outcome =
          existing && mergeHistoricalAccountingEvidence(existing, evidence);
        candidates.set(key, outcome ?? null);
        count(
          evidence.provider,
          evidence.sourceKind,
          outcome ? "duplicateDelivery" : "conflictingDelivery",
        );
      }
    }
  }
  return [...candidates.values()]
    .flatMap((evidence) => (evidence ? [evidence] : []))
    .toSorted(
      (left, right) =>
        left.sourceDate.getTime() - right.sourceDate.getTime() ||
        identity(left).localeCompare(identity(right)),
    );
}

async function primaryFingerprint(companyId: string): Promise<number> {
  if (!z.uuid().safeParse(companyId).success) {
    return 2;
  }
  const { rows } = await db.execute<{ fingerprint: string }>(sql`
    select md5(current_database() || '|' || extract(epoch from pg_postmaster_start_time())::text || '|' || id::text) as fingerprint
    from ${companies} where id = ${companyId}::uuid and not pg_is_in_recovery()
  `);
  const [result] = rows;
  if (!result?.fingerprint) {
    return 2;
  }
  process.stdout.write(result.fingerprint + "\n");
  return 0;
}

async function supplierPlanFingerprint(args: string[]): Promise<number> {
  const scope = argsSchema.safeParse(args);
  const approvals = z
    .array(z.object({ billId: z.uuid(), evidenceId: z.uuid() }))
    .min(1)
    .safeParse(JSON.parse(await Bun.stdin.text()));
  if (!scope.success || !approvals.success || scope.data[1] > scope.data[2]) {
    return 2;
  }
  const [companyId, fromDay, throughDay] = scope.data;
  const billIds = approvals.data.map(({ billId }) => billId);
  const evidenceIds = approvals.data.map(({ evidenceId }) => evidenceId);
  const [company] = await db
    .select({ currency: companies.currency, owner: companies.ownerUserId })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
  if (!company) {
    return 2;
  }
  const [bills, lines, evidence, periods, regimes] = await Promise.all([
    db
      .select()
      .from(paymentBills)
      .where(
        and(
          eq(paymentBills.companyId, companyId),
          inArray(paymentBills.id, billIds),
        ),
      )
      .orderBy(asc(paymentBills.id)),
    db
      .select({ line: paymentBillLines })
      .from(paymentBillLines)
      .innerJoin(paymentBills, eq(paymentBills.id, paymentBillLines.billId))
      .where(
        and(
          eq(paymentBills.companyId, companyId),
          inArray(paymentBillLines.billId, billIds),
        ),
      )
      .orderBy(asc(paymentBillLines.id)),
    db
      .select()
      .from(supplierEvidenceRecords)
      .where(
        and(
          eq(supplierEvidenceRecords.companyId, companyId),
          inArray(supplierEvidenceRecords.id, evidenceIds),
        ),
      )
      .orderBy(asc(supplierEvidenceRecords.id)),
    db
      .select()
      .from(accountingPeriods)
      .where(eq(accountingPeriods.companyId, companyId))
      .orderBy(asc(accountingPeriods.id)),
    db
      .select()
      .from(companyTaxRegimes)
      .where(eq(companyTaxRegimes.companyId, companyId))
      .orderBy(asc(companyTaxRegimes.effectiveFrom)),
  ]);
  if (
    bills.length !== billIds.length ||
    evidence.length !== evidenceIds.length
  ) {
    return 2;
  }
  const currencies = [
    ...new Set([
      company.currency ?? "EUR",
      ...bills.map(({ currency }) => currency),
    ]),
  ];
  const rates = await db
    .select({ id: exchangeRates.id, rate: exchangeRates.rate })
    .from(exchangeRates)
    .where(
      and(
        inArray(exchangeRates.baseCurrency, currencies),
        inArray(exchangeRates.quoteCurrency, currencies),
        lte(exchangeRates.rateDate, throughDay),
      ),
    )
    .orderBy(asc(exchangeRates.id));
  const fingerprint = createHash("sha256")
    .update(
      JSON.stringify([
        companyId,
        company,
        fromDay,
        throughDay,
        bills,
        lines,
        evidence,
        periods,
        regimes,
        rates,
      ]),
    )
    .digest("hex");
  process.stdout.write(fingerprint + "\n");
  return 0;
}

async function run(): Promise<number> {
  const [mode, companyIdArg] = Bun.argv.slice(2);
  if (mode === "--database-fingerprint" && companyIdArg) {
    return primaryFingerprint(companyIdArg);
  }
  if (mode === "--supplier-plan-state") {
    return supplierPlanFingerprint(Bun.argv.slice(3));
  }
  const args = argsSchema.safeParse(Bun.argv.slice(2));
  if (!args.success || args.data[1] > args.data[2]) {
    process.stderr.write(
      "Usage: bun scripts/erp-accounting-backfill.ts COMPANY_UUID FROM_DAY THROUGH_DAY [REVIEWED_PLAN_SHA256]\n",
    );
    return 2;
  }
  const [companyId, fromDay, throughDay, approvedDigest] = args.data;
  const [company] = await db
    .select({ owner: companies.ownerUserId, currency: companies.currency })
    .from(companies)
    .where(and(eq(companies.id, companyId), eq(companies.isActive, true)));
  if (!company?.owner) {
    process.stderr.write("The active company has no owner.\n");
    return 2;
  }
  const from = new Date(fromDay);
  const until = new Date(throughDay);
  until.setUTCDate(until.getUTCDate() + 1);
  const candidates = await loadEvidence(from, until);
  const ready: AccountingEvidence[] = [];
  const currencies = [
    ...new Set([
      ...candidates.map(({ currency }) => currency),
      company.currency ?? "EUR",
    ]),
  ];
  const [offers, periods, regimes, rates] = await Promise.all([
    db
      .select()
      .from(paymentAccountingOffers)
      .where(eq(paymentAccountingOffers.companyId, companyId))
      .orderBy(asc(paymentAccountingOffers.id)),
    db
      .select()
      .from(accountingPeriods)
      .where(eq(accountingPeriods.companyId, companyId))
      .orderBy(asc(accountingPeriods.id)),
    db
      .select()
      .from(companyTaxRegimes)
      .where(eq(companyTaxRegimes.companyId, companyId))
      .orderBy(asc(companyTaxRegimes.effectiveFrom)),
    db
      .select({ id: exchangeRates.id, rate: exchangeRates.rate })
      .from(exchangeRates)
      .where(
        and(
          inArray(exchangeRates.baseCurrency, currencies),
          inArray(exchangeRates.quoteCurrency, currencies),
          lt(exchangeRates.rateDate, until.toISOString().slice(0, 10)),
        ),
      )
      .orderBy(asc(exchangeRates.id)),
  ]);
  const plan = createHash("sha256").update(
    JSON.stringify([
      companyId,
      company,
      fromDay,
      throughDay,
      offers,
      periods,
      regimes,
      rates,
    ]),
  );
  for (const evidence of candidates) {
    const preview = await SalesAccountingRepository.previewEvidence(
      company.owner,
      companyId,
      evidence,
      logger,
      defaultLocale,
    );
    count(evidence.provider, evidence.sourceKind, preview.status);
    plan.update(JSON.stringify([evidence, preview]));
    if (preview.status === "ready" || preview.status === "feeNeedsBill") {
      ready.push(evidence);
    }
  }
  const digest = plan.digest("hex");
  process.stdout.write(
    JSON.stringify(
      {
        companyId,
        fromDay,
        throughDay,
        digest,
        candidates: candidates.length,
        ready: ready.length,
        counts: Object.fromEntries([...counts].toSorted()),
      },
      null,
      2,
    ) + "\n",
  );
  if (!approvedDigest) {
    return 0;
  }
  if (
    approvedDigest !== digest ||
    process.env.ERP_BACKFILL_BACKUP_VERIFIED !== "true"
  ) {
    process.stderr.write(
      "Apply requires the reviewed plan for this run and a verified pre-write backup.\n",
    );
    return 2;
  }
  counts.clear();
  let failed = false;
  for (const evidence of ready) {
    const evidenceId = await persistVerifiedAccountingEvidence(evidence);
    if (!evidenceId) {
      failed = true;
      count(evidence.provider, evidence.sourceKind, "evidenceConflict");
      continue;
    }
    const result = await SalesAccountingRepository.reconcile(
      company.owner,
      companyId,
      evidenceId,
      false,
      logger,
      defaultLocale,
    );
    count(evidence.provider, evidence.sourceKind, result.status);
    failed ||= ![
      "posted",
      "alreadyPosted",
      "feeNeedsBill",
      "feeBillLinked",
    ].includes(result.status);
  }
  process.stdout.write(
    JSON.stringify(
      { applied: Object.fromEntries([...counts].toSorted()) },
      null,
      2,
    ) + "\n",
  );
  return failed ? 1 : 0;
}

try {
  process.exitCode = await run();
} catch {
  process.stderr.write(
    "Accounting backfill failed. Review the counts and re-run the dry run.\n",
  );
  process.exitCode = 1;
} finally {
  await closeDatabase(logger);
}

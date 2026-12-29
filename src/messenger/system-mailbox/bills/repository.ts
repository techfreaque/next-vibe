import "server-only";

import { and, count, desc, eq, ilike, or, sql } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ErrorResponseTypesElements,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import type { EndpointLogger } from "next-vibe/logger/types";

import { accountNodes } from "@/chart-of-accounts/db";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { getDocumentAccess } from "@/finance/document-company-scope";
import {
  documentAmountMatch,
  documentPage,
  documentSearchPattern,
} from "@/finance/document-list";
import { scopedTranslation as financeTranslation } from "@/finance/i18n";
import type { SupplierEvidenceOutput } from "@/finance/supplier-evidence/definition";
import { SupplierEvidenceRepository } from "@/finance/supplier-evidence/repository";
import {
  evidenceCurrencies,
  parseEvidenceAmount,
} from "@/finance/supplier-evidence/rules";
import {
  mailboxTaxPending,
  parkMailboxTaxPending,
} from "@/finance/supplier-evidence/tax-pending";
import { MailParseError } from "@/messenger/mail-parser/parse-mail";
import { linkEvidenceBillsToBankBookings } from "@/payment/bill/shared/existing-booking-link";
import { paymentBills } from "@/payment/db";

import { resolveSystemMailboxConfig } from "../config";
import { systemMailboxEnv } from "../env";
import { billApproveConflict } from "./approve-refusal";
import type attachmentDefinition from "./attachment/definition";
import {
  decryptEvidence,
  encryptEvidence,
  readSupplierMail,
} from "./attachments";
import { loadMailboxBindings } from "./bindings";
import { billMailboxReview } from "./db";
import type definitions from "./definition";
import type { BillMailboxReasonValue } from "./enum";
import { BillMailboxReason } from "./enum";
import { billMailboxEnv, type MailboxBinding } from "./env";
import { scopedTranslation } from "./i18n";
import {
  type BillMailbox,
  type BillMailboxFailure,
  openBillMailbox,
} from "./imap";
import { BILL_MAILBOX_PAGE_SIZE } from "./limits";
import {
  extractSupplierDocument,
  type SupplierDocument,
  type SupplierReceipt,
} from "./parser";
import type syncDefinition from "./sync/definition";
import type { RecordedBillUids } from "./uid-order";
import { supplierChargesNoTax } from "./zero-tax";

type ErrorType = ErrorResponseTypesElements[keyof ErrorResponseTypesElements];

/**
 * An earlier review of the same mail that stopped only because the tax was
 * not shown (same document, or nothing read at all), so a zero-tax reading
 * may replace it.
 */
function reviewAwaitsTax(
  record: Pick<
    typeof billMailboxReview.$inferSelect,
    | "status"
    | "issue"
    | "billId"
    | "reference"
    | "documentDate"
    | "currency"
    | "grossAmount"
    | "taxAmount"
  >,
  zeroTaxDocument: SupplierDocument,
): boolean {
  if (
    record.status !== "review" ||
    record.issue !== "missingFields" ||
    record.billId ||
    record.taxAmount !== null
  ) {
    return false;
  }
  const unread =
    record.reference === null &&
    record.documentDate === null &&
    record.currency === null &&
    record.grossAmount === null;
  return (
    unread ||
    (record.reference === zeroTaxDocument.reference &&
      record.documentDate === zeroTaxDocument.date &&
      record.currency === zeroTaxDocument.currency &&
      record.grossAmount === zeroTaxDocument.grossAmount)
  );
}

export type BillMailboxScan =
  | {
      ok: true;
      data: typeof syncDefinition.POST.types.ResponseOutput;
    }
  | {
      ok: false;
      reasons: (typeof BillMailboxReasonValue)[];
      errorType: ErrorType;
    };

interface RunConfiguredInput {
  requestedPreview: boolean;
  scheduled: boolean;
  allowScheduledDrafts: boolean;
  configuredActorId: string;
  actorId: string;
  bindings: readonly MailboxBinding[];
  open: (
    bindings: readonly MailboxBinding[],
    dryRun: boolean,
    recordedUids: (
      namespace: string,
      uidValidity: string,
    ) => Promise<RecordedBillUids>,
  ) => Promise<BillMailbox | BillMailboxFailure>;
}

export class BillMailboxRepository {
  private static sourceKey(source: {
    namespace: string;
    uidValidity: string;
    uid: string;
    companyId: string;
  }): string {
    return JSON.stringify([
      source.namespace,
      source.uidValidity,
      source.uid,
      source.companyId,
    ]);
  }

  /** Server settings that stop intake before any mailbox or binding is read. */
  static readiness(userId: string): (typeof BillMailboxReasonValue)[] {
    const reasons: (typeof BillMailboxReasonValue)[] = [];
    const actor = billMailboxEnv.THEA_MAIL_BILLS_ACTOR;
    if (coreEnv.NODE_ENV !== Environment.PRODUCTION) {
      reasons.push(BillMailboxReason.NOT_PRODUCTION);
    }
    if (billMailboxEnv.THEA_MAIL_BILLS_ENABLED !== "true") {
      reasons.push(BillMailboxReason.INTAKE_DISABLED);
    }
    if (!resolveSystemMailboxConfig(null, systemMailboxEnv)) {
      reasons.push(BillMailboxReason.MAILBOX_MISSING);
    }
    if (!actor) {
      reasons.push(BillMailboxReason.ACTOR_MISSING);
    } else if (actor !== userId) {
      reasons.push(BillMailboxReason.ACTOR_MISMATCH);
    }
    return reasons;
  }

  static async sync(
    dryRun: boolean,
    limit: number,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    scheduled = false,
  ): Promise<ResponseType<typeof syncDefinition.POST.types.ResponseOutput>> {
    return BillMailboxRepository.toResponse(
      await BillMailboxRepository.scanMailbox(
        dryRun,
        limit,
        userId,
        locale,
        logger,
        scheduled,
      ),
      locale,
    );
  }

  /**
   * Reads the configured mailbox. A blocked run returns every reason that
   * stopped it, so the operator sees all fixes at once.
   */
  static async scanMailbox(
    dryRun: boolean,
    limit: number,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    scheduled = false,
    costs?: {
      companyId: string;
      supplierVendorIds: ReadonlySet<string>;
      receivedRange?: { since: Date; before: Date };
    },
  ): Promise<BillMailboxScan> {
    const blocked = BillMailboxRepository.readiness(userId);
    const config = resolveSystemMailboxConfig(null, systemMailboxEnv);
    const actor = billMailboxEnv.THEA_MAIL_BILLS_ACTOR;
    if (blocked.length || !config || !actor) {
      return {
        ok: false,
        reasons: blocked,
        errorType: ErrorResponseTypes.FORBIDDEN,
      };
    }
    let configuredBindings: MailboxBinding[];
    try {
      configuredBindings = await loadMailboxBindings(
        costs ? [costs.companyId] : undefined,
      );
    } catch {
      logger.error("Bill mailbox bindings could not be read");
      return {
        ok: false,
        reasons: [BillMailboxReason.READ_FAILED],
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      };
    }
    const bindings = costs
      ? configuredBindings.filter(
          (binding) =>
            binding.companyId === costs.companyId &&
            costs.supplierVendorIds.has(binding.vendorId) &&
            binding.costDocument !== undefined,
        )
      : configuredBindings;
    if (!bindings.length) {
      return {
        ok: false,
        reasons: [
          configuredBindings.length
            ? BillMailboxReason.NO_COST_BINDINGS
            : BillMailboxReason.NO_BINDINGS,
        ],
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      };
    }
    const requestedPreview = dryRun || Boolean(costs?.receivedRange);
    const allowScheduledDrafts =
      billMailboxEnv.THEA_MAIL_BILLS_UNATTENDED_APPLY === "true";
    const scan = await BillMailboxRepository.runConfiguredScan(
      {
        requestedPreview,
        scheduled,
        allowScheduledDrafts,
        configuredActorId: actor,
        actorId: userId,
        bindings,
        open: (usable, readOnly, recordedUids) =>
          openBillMailbox(
            config.imap,
            billMailboxEnv.THEA_MAIL_BILLS_FOLDER,
            usable.map(({ sender }) => sender),
            limit,
            readOnly,
            Boolean(costs?.receivedRange),
            costs?.receivedRange ? undefined : recordedUids,
            costs?.receivedRange,
          ),
      },
      locale,
      logger,
    );
    if (
      scan.ok &&
      !requestedPreview &&
      !(scheduled && !allowScheduledDrafts) &&
      actor === userId
    ) {
      // Receipts whose bank payment is already booked become its evidence
      // right away (only a unique match; nothing is posted).
      for (const companyId of new Set(bindings.map((b) => b.companyId))) {
        await linkEvidenceBillsToBankBookings({
          companyId,
          actorId: userId,
          logger,
        });
      }
    }
    return scan;
  }

  private static toResponse(
    scan: BillMailboxScan,
    locale: CountryLanguage,
  ): ResponseType<typeof syncDefinition.POST.types.ResponseOutput> {
    if (scan.ok) {
      return success(scan.data);
    }
    const { t } = scopedTranslation.scopedT(locale);
    return fail({
      message: t("blocked", {
        reasons: scan.reasons.map((reason) => t(reason)).join(" "),
      }),
      errorType: scan.errorType,
    });
  }

  static async runConfigured(
    input: RunConfiguredInput,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<typeof syncDefinition.POST.types.ResponseOutput>> {
    return BillMailboxRepository.toResponse(
      await BillMailboxRepository.runConfiguredScan(input, locale, logger),
      locale,
    );
  }

  private static async runConfiguredScan(
    input: RunConfiguredInput,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<BillMailboxScan> {
    const { actorId } = input;
    if (actorId !== input.configuredActorId) {
      return {
        ok: false,
        reasons: [BillMailboxReason.ACTOR_MISMATCH],
        errorType: ErrorResponseTypes.FORBIDDEN,
      };
    }
    const dryRun =
      input.requestedPreview ||
      (input.scheduled && !input.allowScheduledDrafts);
    const notices: (typeof BillMailboxReasonValue)[] =
      input.scheduled && !input.requestedPreview && !input.allowScheduledDrafts
        ? [BillMailboxReason.PREVIEW_ONLY]
        : [];
    const ownerRequired = input.scheduled && !dryRun;
    const candidates = input.scheduled
      ? input.bindings.filter(({ autoDraft }) => autoDraft === true)
      : input.bindings;
    if (!candidates.length) {
      return {
        ok: false,
        reasons: [
          input.bindings.length
            ? BillMailboxReason.NO_AUTO_DRAFT
            : BillMailboxReason.NO_BINDINGS,
        ],
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      };
    }
    try {
      // Bindings of companies the intake user cannot manage belong to other
      // tenants and are left out quietly; broken bindings of managed companies
      // are left out and reported.
      const checked = await Promise.all(
        candidates.map(async (binding) => {
          const access = await getDocumentAccess(actorId, {
            companyId: binding.companyId,
          });
          if (!access?.canManage) {
            return "foreign" as const;
          }
          return (await BillMailboxRepository.isUsableBinding(
            binding,
            actorId,
            input.scheduled,
            ownerRequired,
          ))
            ? binding
            : ("invalid" as const);
        }),
      );
      const bindings = checked.filter(
        (item): item is MailboxBinding => typeof item !== "string",
      );
      if (checked.includes("invalid")) {
        notices.push(BillMailboxReason.INVALID_BINDINGS);
      }
      if (!bindings.length) {
        return {
          ok: false,
          reasons: checked.includes("invalid")
            ? [BillMailboxReason.INVALID_BINDINGS]
            : [BillMailboxReason.NO_BINDINGS],
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        };
      }

      const mailbox = await input.open(
        bindings,
        dryRun,
        async (namespace, uidValidity): Promise<RecordedBillUids> => {
          const rows = await db
            .select({
              uid: billMailboxReview.uid,
              billId: billMailboxReview.billId,
            })
            .from(billMailboxReview)
            .where(
              and(
                eq(billMailboxReview.namespace, namespace),
                eq(billMailboxReview.uidValidity, uidValidity),
              ),
            );
          return {
            pending: new Set(
              rows.flatMap(({ uid, billId }) => (billId ? [] : [Number(uid)])),
            ),
            billed: new Set(
              rows.flatMap(({ uid, billId }) => (billId ? [Number(uid)] : [])),
            ),
          };
        },
      );
      if ("failure" in mailbox) {
        logger.error("Bill mailbox could not be opened", {
          failure: mailbox.failure,
        });
        return {
          ok: false,
          reasons: [
            mailbox.failure === "login"
              ? BillMailboxReason.LOGIN_FAILED
              : mailbox.failure === "folder"
                ? BillMailboxReason.FOLDER_MISSING
                : BillMailboxReason.SEARCH_FAILED,
          ],
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        };
      }
      try {
        const result = await BillMailboxRepository.scan(
          mailbox,
          bindings,
          dryRun,
          actorId,
          locale,
          logger,
          ownerRequired,
        );
        return { ok: true, data: { ...result, notices } };
      } finally {
        mailbox.close();
      }
    } catch {
      logger.error("Bill mailbox intake did not complete");
      return {
        ok: false,
        reasons: [BillMailboxReason.READ_FAILED],
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      };
    }
  }

  private static async isUsableBinding(
    binding: MailboxBinding,
    actorId: string,
    scheduled: boolean,
    ownerRequired: boolean,
  ): Promise<boolean> {
    if (
      binding.autoDraft &&
      !(
        binding.recipient &&
        binding.providerSender &&
        binding.providerSubjectPrefix
      )
    ) {
      return false;
    }
    if (
      ownerRequired &&
      !(await BillMailboxRepository.isOwner(binding.companyId, actorId))
    ) {
      return false;
    }
    const [vendor] = await db
      .select({ id: contactPartners.id })
      .from(contactPartners)
      .where(
        and(
          eq(contactPartners.id, binding.vendorId),
          eq(contactPartners.companyId, binding.companyId),
          eq(contactPartners.isVendor, true),
          eq(contactPartners.isActive, true),
        ),
      );
    const [account] = await db
      .select({ type: accountNodes.type, subtype: accountNodes.subtype })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.id, binding.debitAccountId),
          eq(accountNodes.companyId, binding.companyId),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      );
    if (!vendor || !account) {
      return false;
    }
    const prepaid =
      account.type === AccountType.ASSET &&
      account.subtype === AccountSubtype.PREPAID;
    if (binding.costDocument) {
      return binding.costDocument === "prepaidFunding"
        ? prepaid
        : account.type === AccountType.EXPENSE &&
            binding.providerSender !== "receipts@openrouter.ai";
    }
    const fundingReceipt =
      scheduled && binding.providerSender === "receipts@openrouter.ai";
    return prepaid || (!fundingReceipt && account.type === AccountType.EXPENSE);
  }

  private static async isOwner(
    companyId: string,
    actorId: string,
    conn: Pick<LedgerTransaction, "select"> = db,
  ): Promise<boolean> {
    const [company] = await conn
      .select({ id: companies.id })
      .from(companies)
      .where(
        and(
          eq(companies.id, companyId),
          eq(companies.isActive, true),
          eq(companies.ownerUserId, actorId),
        ),
      );
    return Boolean(company);
  }

  static async scan(
    mailbox: BillMailbox,
    bindings: readonly MailboxBinding[],
    dryRun: boolean,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    ownerRequired = false,
  ): Promise<Omit<typeof syncDefinition.POST.types.ResponseOutput, "notices">> {
    const result = {
      dryRun,
      scanned: 0,
      persisted: 0,
      ready: 0,
      review: 0,
      skipped: 0,
      flagged: 0,
      existing: 0,
    };
    const previewedEvidence = new Map<string, string>();
    for (const uid of mailbox.uids) {
      result.scanned++;
      const message = await mailbox.read(uid);
      const mail = message?.raw
        ? await readSupplierMail(message.raw).catch((error: Error) => {
            // The mail stays unrecorded, so the next scan reads it again.
            logger.error("Bill mailbox mail could not be parsed", {
              uid,
              errorType: error.name,
              reason:
                error instanceof MailParseError ? error.message : undefined,
            });
            return null;
          })
        : null;
      if (!mail?.sender || !mail.evidence.length) {
        result.skipped++;
        continue;
      }
      const outerCandidates = bindings.filter(
        (binding) =>
          binding.sender === mail.sender &&
          (!binding.recipient || mail.recipients.includes(binding.recipient)),
      );
      const provider = mail.forwarded ?? {
        sender: mail.sender,
        subject: mail.subject,
      };
      const providerCandidates = outerCandidates.filter(
        ({ providerSender, providerSubjectPrefix }) =>
          providerSender === provider.sender &&
          Boolean(
            providerSubjectPrefix &&
            provider.subject
              ?.toLowerCase()
              .startsWith(providerSubjectPrefix.toLowerCase()),
          ),
      );
      const candidates = providerCandidates.length
        ? providerCandidates
        : outerCandidates.filter(
            ({ autoDraft, providerSender }) => !autoDraft && !providerSender,
          );
      const [binding] = candidates;
      if (candidates.length !== 1 || !binding) {
        result.skipped++;
        continue;
      }
      const trusted =
        binding.autoDraft === true &&
        Boolean(binding.recipient) &&
        providerCandidates.length === 1;
      const prepaidRequired =
        binding.costDocument === "prepaidFunding" ||
        (ownerRequired && provider.sender === "receipts@openrouter.ai");
      const extraction = extractSupplierDocument(
        mail.texts,
        binding.nativeCurrency,
        provider.sender === "receipts@openrouter.ai" ? "openRouter" : undefined,
        mail.date,
      );
      // No tax line from a supplier seated abroad that charges no VAT means
      // zero tax; the company's own reverse-charge tax comes from its books.
      const zeroTax =
        !mail.incomplete &&
        extraction.issue === "missingFields" &&
        extraction.noTaxShown &&
        extraction.receipt &&
        (await supplierChargesNoTax(db, binding.companyId, binding.vendorId))
          ? { ...extraction.receipt, taxAmount: "0.0000" }
          : null;
      const extracted = extraction.document ?? zeroTax;
      const supported =
        extracted &&
        evidenceCurrencies.safeParse(extracted.currency).success &&
        parseEvidenceAmount(extracted.grossAmount) !== null &&
        parseEvidenceAmount(extracted.taxAmount) !== null;
      const issue = mail.incomplete
        ? "unsupportedContent"
        : ((zeroTax ? null : extraction.issue) ??
          (supported ? null : "missingFields"));
      const draftEvidence = issue ? null : extracted;
      const pendingReceipt =
        trusted &&
        !zeroTax &&
        !mail.incomplete &&
        provider.sender === "receipts@openrouter.ai" &&
        extraction.issue === "missingFields" &&
        extraction.taxUndisclosed
          ? extraction.receipt
          : undefined;
      const receipt = mail.incomplete
        ? undefined
        : (extracted ?? (extraction.issue ? extraction.receipt : undefined));

      const source = {
        namespace: mailbox.namespace,
        uidValidity: mailbox.uidValidity,
        uid: String(uid),
        companyId: binding.companyId,
      };
      if (dryRun) {
        const preview = await BillMailboxRepository.previewDraft(
          source,
          binding,
          trusted ? draftEvidence : null,
          pendingReceipt,
          userId,
          locale,
          logger,
          prepaidRequired,
          Boolean(zeroTax),
        );
        if (preview === "skipped") {
          result.skipped++;
        } else if (preview === "review") {
          result.review++;
        } else if (preview === "existing") {
          result.ready++;
          result.existing++;
        } else if (draftEvidence || pendingReceipt) {
          const candidate = draftEvidence ?? pendingReceipt;
          if (!candidate) {
            continue;
          }
          const key = JSON.stringify([
            binding.companyId,
            binding.vendorId,
            candidate.reference.trim().toUpperCase(),
          ]);
          const fingerprint = JSON.stringify([
            binding.debitAccountId,
            candidate.date,
            candidate.currency,
            parseEvidenceAmount(candidate.grossAmount),
            draftEvidence ? parseEvidenceAmount(draftEvidence.taxAmount) : null,
          ]);
          const prior = previewedEvidence.get(key);
          if (prior && prior !== fingerprint) {
            result.review++;
          } else {
            result.ready++;
            if (prior) {
              result.existing++;
            }
            previewedEvidence.set(key, fingerprint);
          }
        }
        continue;
      }
      const saved = await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, binding.companyId);
        const access = await getDocumentAccess(userId, source, tx);
        if (
          !company ||
          !access?.canManage ||
          (ownerRequired &&
            !(await BillMailboxRepository.isOwner(
              binding.companyId,
              userId,
              tx,
            )))
        ) {
          return null;
        }
        const [inserted] = await tx
          .insert(billMailboxReview)
          .values({
            ...source,
            vendorId: binding.vendorId,
            debitAccountId: binding.debitAccountId,
            status: draftEvidence ? "ready" : "review",
            issue,
            aiReviewRequested:
              !draftEvidence && (binding.allowAiReview ?? false),
            evidence: encryptEvidence(
              mail.evidence,
              BillMailboxRepository.sourceKey(source),
            ),
            fileCount: mail.evidence.length,
            reference: receipt?.reference,
            documentDate: receipt?.date,
            currency: receipt?.currency,
            grossAmount: receipt?.grossAmount,
            taxAmount: draftEvidence?.taxAmount,
          })
          .onConflictDoNothing()
          .returning();
        const [stored] = inserted
          ? [inserted]
          : await tx
              .select()
              .from(billMailboxReview)
              .where(
                and(
                  eq(billMailboxReview.namespace, source.namespace),
                  eq(billMailboxReview.uidValidity, source.uidValidity),
                  eq(billMailboxReview.uid, source.uid),
                ),
              )
              .for("update");
        const record =
          stored &&
          zeroTax &&
          trusted &&
          stored.companyId === binding.companyId &&
          stored.vendorId === binding.vendorId &&
          stored.debitAccountId === binding.debitAccountId &&
          reviewAwaitsTax(stored, zeroTax)
            ? await BillMailboxRepository.acceptZeroTax(tx, stored, zeroTax)
            : stored;
        if (
          !record ||
          record.companyId !== binding.companyId ||
          record.vendorId !== binding.vendorId ||
          record.debitAccountId !== binding.debitAccountId
        ) {
          return null;
        }
        const persisted = Boolean(inserted);
        if (record.billId) {
          return { persisted, billId: record.billId, existing: true };
        }
        if (
          pendingReceipt &&
          record.status === "review" &&
          record.issue === "missingFields" &&
          record.reference === pendingReceipt.reference &&
          record.documentDate === pendingReceipt.date &&
          record.currency === pendingReceipt.currency &&
          record.grossAmount === pendingReceipt.grossAmount &&
          record.taxAmount === null
        ) {
          const pending = await parkMailboxTaxPending(tx, {
            ...pendingReceipt,
            companyId: record.companyId,
            vendorId: record.vendorId,
            debitAccountId: record.debitAccountId,
            reviewId: record.id,
          });
          if (pending.billId) {
            await tx
              .update(billMailboxReview)
              .set({ status: "posted", billId: pending.billId, issue: null })
              .where(eq(billMailboxReview.id, record.id));
          }
          return {
            persisted,
            billId: pending.billId ?? null,
            existing: pending.outcome === "existing",
          };
        }
        if (
          !trusted ||
          !draftEvidence ||
          record.status !== "ready" ||
          record.issue ||
          record.reference !== draftEvidence.reference ||
          record.documentDate !== draftEvidence.date ||
          record.currency !== draftEvidence.currency ||
          record.grossAmount !== draftEvidence.grossAmount ||
          record.taxAmount !== draftEvidence.taxAmount
        ) {
          return { persisted, billId: null, existing: false };
        }
        const response = await BillMailboxRepository.createDraft(
          tx,
          record,
          draftEvidence,
          userId,
          locale,
          logger,
          prepaidRequired,
        );
        if (!response.success) {
          await tx
            .update(billMailboxReview)
            .set({ status: "review", issue: "conflictingDocuments" })
            .where(eq(billMailboxReview.id, record.id));
          return { persisted, billId: null, existing: false };
        }
        return {
          persisted,
          billId: response.data.billId,
          existing: response.data.reused,
        };
      });
      if (!saved) {
        result.skipped++;
        continue;
      }
      if (saved.persisted) {
        result.persisted++;
      }
      if (saved.billId) {
        result.ready++;
        if (saved.existing) {
          result.existing++;
        }
        if (await mailbox.markProcessed(uid, logger).catch(() => false)) {
          result.flagged++;
        }
      } else {
        result.review++;
      }
    }
    return result;
  }

  private static async previewDraft(
    source: Pick<
      typeof billMailboxReview.$inferSelect,
      "namespace" | "uidValidity" | "uid" | "companyId"
    >,
    binding: MailboxBinding,
    evidence: SupplierDocument | null,
    pendingReceipt: SupplierReceipt | undefined,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    prepaidRequired: boolean,
    zeroTax: boolean,
  ): Promise<"skipped" | "review" | "existing" | "draft"> {
    return db.transaction(async (tx) => {
      const company = await lockLedgerCompany(tx, binding.companyId);
      if (
        !company ||
        !(await getDocumentAccess(userId, source, tx))?.canManage
      ) {
        return "skipped";
      }
      const [prior] = await tx
        .select()
        .from(billMailboxReview)
        .where(
          and(
            eq(billMailboxReview.namespace, source.namespace),
            eq(billMailboxReview.uidValidity, source.uidValidity),
            eq(billMailboxReview.uid, source.uid),
          ),
        );
      if (
        prior &&
        (prior.companyId !== binding.companyId ||
          prior.vendorId !== binding.vendorId ||
          prior.debitAccountId !== binding.debitAccountId)
      ) {
        return "skipped";
      }
      if (prior?.billId) {
        return "existing";
      }
      if (
        pendingReceipt &&
        (!prior ||
          (prior.status === "review" &&
            prior.issue === "missingFields" &&
            prior.reference === pendingReceipt.reference &&
            prior.documentDate === pendingReceipt.date &&
            prior.currency === pendingReceipt.currency &&
            prior.grossAmount === pendingReceipt.grossAmount &&
            prior.taxAmount === null))
      ) {
        const pending = await parkMailboxTaxPending(tx, {
          ...pendingReceipt,
          companyId: binding.companyId,
          vendorId: binding.vendorId,
          debitAccountId: binding.debitAccountId,
        });
        return pending.outcome;
      }
      if (
        !evidence ||
        (prior && !(zeroTax && reviewAwaitsTax(prior, evidence)))
      ) {
        return "review";
      }
      const result = await BillMailboxRepository.recordEvidence(
        tx,
        binding,
        evidence,
        userId,
        locale,
        logger,
        true,
        prepaidRequired,
      );
      if (!result.success) {
        return "review";
      }
      return result.data.result.outcome === "preview"
        ? "draft"
        : result.data.result.billId
          ? "existing"
          : "review";
    });
  }

  static async list(
    { companyId, search, page }: typeof definitions.GET.types.RequestOutput,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<typeof definitions.GET.types.ResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const canScanMailbox =
        BillMailboxRepository.readiness(userId).length === 0;
      if (!companyId) {
        return success({ canScanMailbox, reviews: [] });
      }
      const access = await getDocumentAccess(userId, { companyId });
      if (!access?.canManage) {
        return fail({
          message: t("errors.forbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const pattern = search ? documentSearchPattern(search) : undefined;
      const where = and(
        eq(billMailboxReview.companyId, companyId),
        pattern
          ? or(
              ilike(contactPartners.name, pattern),
              ilike(contactPartners.email, pattern),
              ilike(billMailboxReview.reference, pattern),
              documentAmountMatch(
                sql`case when ${billMailboxReview.grossAmount} ~ '^[0-9]+([.][0-9]+)?$' then ${billMailboxReview.grossAmount}::numeric end`,
                search,
                locale,
              ),
            )
          : undefined,
      );
      const vendorJoin = eq(billMailboxReview.vendorId, contactPartners.id);
      const [totals] = await db
        .select({ value: count() })
        .from(billMailboxReview)
        .innerJoin(contactPartners, vendorJoin)
        .where(where);
      const total = totals?.value ?? 0;
      const { currentPage } = documentPage(total, page, BILL_MAILBOX_PAGE_SIZE);
      const reviews = await db
        .select({
          id: billMailboxReview.id,
          status: billMailboxReview.status,
          reference: billMailboxReview.reference,
          documentDate: billMailboxReview.documentDate,
          currency: billMailboxReview.currency,
          grossAmount: billMailboxReview.grossAmount,
          taxAmount: billMailboxReview.taxAmount,
          issue: billMailboxReview.issue,
          aiReviewRequested: billMailboxReview.aiReviewRequested,
          fileCount: billMailboxReview.fileCount,
          vendor: contactPartners.name,
          billId: billMailboxReview.billId,
          billMetadata: paymentBills.metadata,
        })
        .from(billMailboxReview)
        .leftJoin(
          paymentBills,
          and(
            eq(paymentBills.id, billMailboxReview.billId),
            eq(paymentBills.companyId, billMailboxReview.companyId),
          ),
        )
        .innerJoin(contactPartners, vendorJoin)
        .where(where)
        .orderBy(desc(billMailboxReview.createdAt), desc(billMailboxReview.id))
        .limit(BILL_MAILBOX_PAGE_SIZE)
        .offset((currentPage - 1) * BILL_MAILBOX_PAGE_SIZE);
      return success({
        canScanMailbox,
        total,
        currentPage,
        reviews: reviews.map(({ billMetadata, ...row }) => ({
          ...row,
          taxPending: Boolean(mailboxTaxPending(billMetadata)),
        })),
      });
    } catch {
      logger.error("Bill mailbox review list failed");
      return fail({
        message: t("errors.read"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async post(
    data: typeof definitions.POST.types.RequestOutput,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<typeof definitions.POST.types.ResponseOutput>> {
    const {
      reviewId,
      reference,
      date,
      currency: correctionCurrency,
      grossAmount,
      taxAmount,
      confirmTax,
    } = data;
    const correction =
      reference && date && correctionCurrency && grossAmount && taxAmount
        ? {
            reference,
            date,
            currency: correctionCurrency,
            grossAmount,
            taxAmount,
          }
        : undefined;
    const { t } = scopedTranslation.scopedT(locale);
    try {
      return await db.transaction(async (tx) => {
        const [scope] = await tx
          .select({ companyId: billMailboxReview.companyId })
          .from(billMailboxReview)
          .where(eq(billMailboxReview.id, reviewId));
        const company = scope && (await lockLedgerCompany(tx, scope.companyId));
        if (
          !scope ||
          !company ||
          !(await getDocumentAccess(userId, scope, tx))?.canManage
        ) {
          return fail({
            message: t("errors.forbidden"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const [record] = await tx
          .select()
          .from(billMailboxReview)
          .where(
            and(
              eq(billMailboxReview.id, reviewId),
              eq(billMailboxReview.companyId, scope.companyId),
            ),
          )
          .for("update");
        if (!record) {
          return fail({
            message: t("errors.forbidden"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (record.billId) {
          const [bill] = await tx
            .select({
              metadata: paymentBills.metadata,
              taxAmount: paymentBills.taxAmount,
            })
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.id, record.billId),
                eq(paymentBills.companyId, record.companyId),
              ),
            );
          if (!bill) {
            return billApproveConflict(t, "billDeleted", logger);
          }
          const pending = mailboxTaxPending(bill.metadata);
          if (!pending) {
            if (
              confirmTax &&
              (taxAmount === undefined ||
                parseEvidenceAmount(taxAmount) !==
                  Math.round(bill.taxAmount * 10_000))
            ) {
              return billApproveConflict(t, "taxMismatch", logger);
            }
            return success({ billId: record.billId });
          }
          if (
            !confirmTax ||
            pending.debitAccountId !== record.debitAccountId ||
            !record.reference ||
            !record.documentDate ||
            !record.currency ||
            !record.grossAmount ||
            taxAmount === undefined
          ) {
            return fail({
              message: t("errors.fields"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }
          return BillMailboxRepository.createDraft(
            tx,
            record,
            {
              reference: record.reference,
              date: record.documentDate,
              currency: record.currency,
              grossAmount: record.grossAmount,
              taxAmount,
            },
            userId,
            locale,
            logger,
            true,
          );
        }
        if (confirmTax) {
          return billApproveConflict(t, "noBillYet", logger);
        }
        const evidence =
          record.status === "ready" &&
          record.reference &&
          record.documentDate &&
          record.currency &&
          record.grossAmount &&
          record.taxAmount
            ? {
                reference: record.reference,
                date: record.documentDate,
                currency: record.currency,
                grossAmount: record.grossAmount,
                taxAmount: record.taxAmount,
              }
            : correction;
        if (!evidence) {
          return fail({
            message: t("errors.fields"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        return BillMailboxRepository.createDraft(
          tx,
          record,
          evidence,
          userId,
          locale,
          logger,
        );
      });
    } catch {
      logger.error("Bill mailbox draft did not complete");
      return fail({
        message: t("errors.read"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Marks a review that only lacked the tax as ready with zero tax. */
  private static async acceptZeroTax(
    tx: LedgerTransaction,
    record: typeof billMailboxReview.$inferSelect,
    zeroTaxDocument: SupplierDocument,
  ): Promise<typeof billMailboxReview.$inferSelect> {
    const fields: Pick<
      typeof billMailboxReview.$inferSelect,
      | "status"
      | "issue"
      | "reference"
      | "documentDate"
      | "currency"
      | "grossAmount"
      | "taxAmount"
    > = {
      status: "ready",
      issue: null,
      reference: zeroTaxDocument.reference,
      documentDate: zeroTaxDocument.date,
      currency: zeroTaxDocument.currency,
      grossAmount: zeroTaxDocument.grossAmount,
      taxAmount: zeroTaxDocument.taxAmount,
    };
    await tx
      .update(billMailboxReview)
      .set(fields)
      .where(eq(billMailboxReview.id, record.id));
    return { ...record, ...fields };
  }

  private static async recordEvidence(
    tx: LedgerTransaction,
    record: Pick<
      typeof billMailboxReview.$inferSelect,
      "companyId" | "vendorId" | "debitAccountId"
    >,
    evidence: SupplierDocument,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    dryRun: boolean,
    prepaidRequired = false,
  ): Promise<ResponseType<SupplierEvidenceOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const { t: financeT } = financeTranslation.scopedT(locale);
    const currency = evidenceCurrencies.safeParse(evidence.currency);
    const gross = parseEvidenceAmount(evidence.grossAmount);
    const tax = parseEvidenceAmount(evidence.taxAmount);
    if (
      !currency.success ||
      gross === null ||
      gross <= 0 ||
      tax === null ||
      tax > gross
    ) {
      return fail({
        message: t("errors.fields"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [account] = await tx
      .select({
        type: accountNodes.type,
        subtype: accountNodes.subtype,
      })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.id, record.debitAccountId),
          eq(accountNodes.companyId, record.companyId),
          eq(accountNodes.isActive, true),
          eq(accountNodes.isPostable, true),
        ),
      )
      .for("share");
    if (!account) {
      return fail({
        message: t("errors.configuration"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const [vendor] = await tx
      .select({ id: contactPartners.id })
      .from(contactPartners)
      .where(
        and(
          eq(contactPartners.id, record.vendorId),
          eq(contactPartners.companyId, record.companyId),
          eq(contactPartners.isVendor, true),
          eq(contactPartners.isActive, true),
        ),
      )
      .for("share");
    if (!vendor) {
      return fail({
        message: t("errors.configuration"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const prepaid =
      account.type === AccountType.ASSET &&
      account.subtype === AccountSubtype.PREPAID;
    if (prepaidRequired && !prepaid) {
      return fail({
        message: t("errors.configuration"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    return SupplierEvidenceRepository.recordInTransaction(
      tx,
      {
        operation: prepaid ? "fundBill" : "bill",
        companyId: record.companyId,
        vendorId: record.vendorId,
        externalReference: evidence.reference,
        date: evidence.date,
        grossAmount: evidence.grossAmount,
        taxAmount: evidence.taxAmount,
        currency: currency.data,
        debitAccountId: record.debitAccountId,
        description: t("billDescription"),
        dryRun,
      },
      userId,
      financeT,
      logger,
    );
  }

  private static async createDraft(
    tx: LedgerTransaction,
    record: Pick<
      typeof billMailboxReview.$inferSelect,
      "id" | "companyId" | "vendorId" | "debitAccountId"
    >,
    evidence: SupplierDocument,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
    prepaidRequired = false,
  ): Promise<ResponseType<{ billId: string; reused: boolean }>> {
    const { t } = scopedTranslation.scopedT(locale);
    const response = await BillMailboxRepository.recordEvidence(
      tx,
      record,
      evidence,
      userId,
      locale,
      logger,
      false,
      prepaidRequired,
    );
    if (!response.success) {
      return response;
    }
    const { billId } = response.data.result;
    if (!billId) {
      return billApproveConflict(t, "needsReview", logger);
    }
    await tx
      .update(billMailboxReview)
      .set({
        status: "posted",
        billId,
        reference: evidence.reference,
        documentDate: evidence.date,
        grossAmount: evidence.grossAmount,
        taxAmount: evidence.taxAmount,
        currency: evidence.currency,
      })
      .where(
        and(
          eq(billMailboxReview.id, record.id),
          eq(billMailboxReview.companyId, record.companyId),
        ),
      );
    return success({
      billId,
      reused: response.data.result.outcome === "replayed",
    });
  }

  static async attachment(
    reviewId: string,
    index: number,
    userId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<
    ResponseType<typeof attachmentDefinition.GET.types.ResponseOutput>
  > {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [record] = await db
        .select()
        .from(billMailboxReview)
        .where(eq(billMailboxReview.id, reviewId));
      if (
        !record ||
        !(await getDocumentAccess(userId, { companyId: record.companyId }))
          ?.canManage
      ) {
        return fail({
          message: t("errors.forbidden"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const item = decryptEvidence(
        record.evidence,
        BillMailboxRepository.sourceKey(record),
      )?.[index];
      if (!item) {
        return fail({
          message: t("errors.read"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      return success({
        filename: `invoice-evidence-${index + 1}.${item.kind === "pdf" ? "pdf" : "txt"}`,
        contents: item.data,
      });
    } catch {
      logger.error("Bill mailbox attachment could not be retrieved");
      return fail({
        message: t("errors.read"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

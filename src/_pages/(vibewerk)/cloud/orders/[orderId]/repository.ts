/** Our side of an order: what we store, and the steps from order to end. */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { companies } from "@/companies/db";
import { contactPartners } from "@/contacts/db";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";
import { InvoiceSendRepository } from "@/payment/invoice/[invoiceId]/send/repository";
import { InvoiceVoidRepository } from "@/payment/invoice/[invoiceId]/void/repository";
import { RecurringToggleRepository } from "@/payment/invoice/recurring/[scheduleId]/toggle/repository";
import { RecurringCreateRepository } from "@/payment/invoice/recurring/create/repository";
import {
  advanceRecurringDate,
  todayIso,
} from "@/payment/invoice/recurring/shared/schedule-math";

import { site } from "../../../site";
import {
  type CloudOrder,
  vibewerkCloudDomains,
  vibewerkCloudOrders,
} from "../../db";
import {
  CloudOrderAction,
  type CloudOrderActionValue,
  CloudOrderStatus,
  type CloudOrderStatusValue,
  CloudSetupTaskDB,
} from "../../enum";
import { type CloudT, scopedTranslation } from "../../i18n";
import { instanceAddress, normalizeInstanceDomain } from "../../shared/address";
import { writeFirstInvoice } from "../../shared/invoice";
import { sendCustomerMail } from "../../shared/mail";
import {
  cloudProductNames,
  firstInvoiceTotals,
  readCloudOffer,
  readCloudSaleVat,
} from "../../shared/offer";
import { endUnpaidOrder } from "../../shared/payment-progress";
import { CLOUD_STEPS } from "../../shared/steps";
import type {
  CloudOrderDetail,
  CloudOrderGetResponse,
  CloudOrderPatchRequest,
  CloudOrderPatchResponse,
} from "./definition";

interface OpenedOrder {
  order: CloudOrder;
  partner: typeof contactPartners.$inferSelect;
  instanceDomain: string | null;
  sellerUserId: string;
}

/** A step is done. `message` is what went wrong beside it, like a lost mail. */
type StepResult = ResponseType<{ message: string | null }>;

interface StepContext extends OpenedOrder {
  adminId: string;
  logger: EndpointLogger;
  /** Language of the admin. The customer's is on the order. */
  locale: CountryLanguage;
  t: CloudT;
}

const done = (message: string | null = null): StepResult =>
  success({ message });

async function openOrder(orderId: string): Promise<OpenedOrder | null> {
  const [row] = await db
    .select({
      order: vibewerkCloudOrders,
      partner: contactPartners,
      instanceDomain: vibewerkCloudDomains.domain,
    })
    .from(vibewerkCloudOrders)
    .leftJoin(
      vibewerkCloudDomains,
      eq(vibewerkCloudDomains.companyId, vibewerkCloudOrders.companyId),
    )
    .innerJoin(
      contactPartners,
      eq(contactPartners.id, vibewerkCloudOrders.partnerId),
    )
    .where(eq(vibewerkCloudOrders.id, orderId));
  if (!row) {
    return null;
  }
  const [seller] = await db
    .select({ ownerUserId: companies.ownerUserId })
    .from(companies)
    .where(eq(companies.id, row.order.sellerCompanyId));
  return seller ? { ...row, sellerUserId: seller.ownerUserId } : null;
}

/** Two clicks at once: only the one that still finds the old state goes on. */
async function moveOrder(
  order: CloudOrder,
  to: typeof CloudOrderStatusValue,
  values: Partial<typeof vibewerkCloudOrders.$inferInsert> = {},
): Promise<CloudOrder | undefined> {
  const [moved] = await db
    .update(vibewerkCloudOrders)
    .set({ ...values, status: to, updatedAt: new Date() })
    .where(
      and(
        eq(vibewerkCloudOrders.id, order.id),
        eq(vibewerkCloudOrders.status, order.status),
      ),
    )
    .returning();
  return moved;
}

const outOfStep = (t: CloudT): ReturnType<typeof fail> =>
  fail({ message: t("errors.step"), errorType: ErrorResponseTypes.CONFLICT });

/** Issues the invoice of a transfer order. It was only a request until now. */
async function confirm(context: StepContext): Promise<StepResult> {
  const { order, partner, sellerUserId, logger, t } = context;
  const written = await db.transaction(async (tx) => {
    await lockLedgerCompany(tx, order.sellerCompanyId);
    const [current] = await tx
      .select({
        invoiceId: vibewerkCloudOrders.invoiceId,
        status: vibewerkCloudOrders.status,
      })
      .from(vibewerkCloudOrders)
      .where(eq(vibewerkCloudOrders.id, order.id));
    if (current?.status !== CloudOrderStatus.REQUESTED) {
      return outOfStep(t);
    }
    // Issuing failed last time: the same draft is used again.
    if (current.invoiceId) {
      return success(current.invoiceId);
    }
    const offer = await readCloudOffer(tx);
    const vat =
      offer?.sellerCompanyId === order.sellerCompanyId
        ? await readCloudSaleVat(tx, offer, partner)
        : null;
    if (!offer || !vat) {
      return fail({
        message: offer ? t("errors.vat") : t("errors.closed"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
    }
    const invoice = await writeFirstInvoice(tx, {
      offer,
      vat,
      partnerId: order.partnerId,
      buyerId: order.userId,
      instanceName: order.instanceName,
      locale: order.locale,
    });
    if (invoice.success) {
      await tx
        .update(vibewerkCloudOrders)
        .set({ invoiceId: invoice.data, updatedAt: new Date() })
        .where(eq(vibewerkCloudOrders.id, order.id));
    }
    return invoice;
  });
  if (!written.success) {
    return written;
  }
  const issued = await InvoiceSendRepository.issueAndSend(
    sellerUserId,
    { invoiceId: written.data },
    partner.email ?? undefined,
    logger,
    order.locale,
  );
  if (!issued.success) {
    return issued;
  }
  return (await moveOrder(order, CloudOrderStatus.AWAITING_PAYMENT))
    ? done(issued.data.message ?? null)
    : outOfStep(t);
}

/** The customer gets the address, and the first month begins. */
async function handOver(context: StepContext): Promise<StepResult> {
  const { order, partner, instanceDomain, sellerUserId, logger, t } = context;
  if (!instanceDomain) {
    return fail({
      message: t("errors.domainMissing"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  if (CloudSetupTaskDB.some((task) => !order.checklist.includes(task))) {
    return fail({
      message: t("errors.checklist"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  const [offer, invoice] = await Promise.all([
    readCloudOffer(db),
    order.invoiceId
      ? db
          .select({ currency: paymentInvoices.currency })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, order.invoiceId))
      : [],
  ]);
  const vat = offer ? await readCloudSaleVat(db, offer, partner) : null;
  const sameSeller = offer?.sellerCompanyId === order.sellerCompanyId;
  if (!offer || !sameSeller || !vat || invoice.length === 0) {
    return fail({
      message: sameSeller ? t("errors.vat") : t("errors.closed"),
      errorType: ErrorResponseTypes.CONFLICT,
    });
  }
  const moved = await moveOrder(order, CloudOrderStatus.READY, {
    readyAt: new Date(),
  });
  if (!moved) {
    return outOfStep(t);
  }
  const monthlyName = cloudProductNames(order.locale).monthly;
  const nextInvoiceDate = advanceRecurringDate(todayIso(), "MONTHLY");
  const schedule = await RecurringCreateRepository.createSchedule(
    { id: sellerUserId, roles: [UserRole.CUSTOMER] },
    {
      companyId: order.sellerCompanyId,
      partnerId: order.partnerId,
      title: `${monthlyName}: ${instanceDomain}`.slice(0, 160),
      frequency: "MONTHLY",
      nextRunDate: nextInvoiceDate,
      delivery: "ISSUE_AND_EMAIL",
      currency: offer.currency,
      vatTreatment: vat.treatment,
      lineItems: [
        {
          description: monthlyName,
          productId: offer.monthly.productId,
          quantity: 1,
          unitPrice: offer.monthly.price,
          taxRate: vat.rate,
        },
      ],
      isEnabled: true,
    },
    logger,
    order.locale,
  );
  if (!schedule.success) {
    // Without the monthly invoice nothing was handed over.
    await moveOrder(moved, order.status, { readyAt: null });
    return schedule;
  }
  await db
    .update(vibewerkCloudOrders)
    .set({ scheduleId: schedule.data.scheduleId })
    .where(eq(vibewerkCloudOrders.id, order.id));
  const mailed = await sendCustomerMail(
    { kind: "ready", domain: instanceDomain, nextInvoiceDate },
    moved,
    logger,
  );
  return done(mailed ? null : t("detail.mailFailed"));
}

async function switchInvoices(
  { order, sellerUserId, logger, locale }: StepContext,
  isEnabled: boolean,
): Promise<StepResult> {
  if (!order.scheduleId) {
    return done();
  }
  const switched = await RecurringToggleRepository.toggle(
    sellerUserId,
    { scheduleId: order.scheduleId },
    { isEnabled },
    logger,
    locale,
  );
  return switched.success ? done() : switched;
}

async function pauseOrResume(
  context: StepContext,
  pause: boolean,
): Promise<StepResult> {
  const switched = await switchInvoices(context, !pause);
  if (!switched.success) {
    return switched;
  }
  const moved = await moveOrder(
    context.order,
    pause ? CloudOrderStatus.PAUSED : CloudOrderStatus.READY,
    { pausedAt: pause ? new Date() : null },
  );
  return moved ? done() : outOfStep(context.t);
}

/** Ends the order. An unpaid invoice is voided, a paid one stays as it is. */
async function end(context: StepContext): Promise<StepResult> {
  const { order, sellerUserId, logger, locale, t } = context;
  if (order.status === CloudOrderStatus.AWAITING_PAYMENT && order.invoiceId) {
    const [invoice] = await db
      .select({ status: paymentInvoices.status })
      .from(paymentInvoices)
      .where(eq(paymentInvoices.id, order.invoiceId));
    if (invoice?.status === InvoiceStatus.DRAFT) {
      return (await endUnpaidOrder(order.id, order.invoiceId))
        ? done()
        : outOfStep(t);
    }
    if (invoice?.status === InvoiceStatus.OPEN) {
      const voided = await InvoiceVoidRepository.voidInvoice(
        sellerUserId,
        { invoiceId: order.invoiceId },
        logger,
        locale,
      );
      if (!voided.success) {
        return voided;
      }
    }
  }
  const switched = await switchInvoices(context, false);
  if (!switched.success) {
    return switched;
  }
  if (
    !(await moveOrder(order, CloudOrderStatus.ENDED, { endedAt: new Date() }))
  ) {
    return outOfStep(t);
  }
  await db
    .delete(vibewerkCloudDomains)
    .where(eq(vibewerkCloudDomains.companyId, order.companyId));
  return done();
}

async function start(context: StepContext): Promise<StepResult> {
  const { order, adminId, t } = context;
  return (await moveOrder(order, CloudOrderStatus.SETTING_UP, {
    assigneeUserId: order.assigneeUserId ?? adminId,
  }))
    ? done()
    : outOfStep(t);
}

const STEP: Readonly<
  Record<
    typeof CloudOrderActionValue,
    (context: StepContext) => Promise<StepResult>
  >
> = {
  [CloudOrderAction.CONFIRM]: confirm,
  [CloudOrderAction.START]: start,
  [CloudOrderAction.READY]: handOver,
  [CloudOrderAction.PAUSE]: (context) => pauseOrResume(context, true),
  [CloudOrderAction.RESUME]: (context) => pauseOrResume(context, false),
  [CloudOrderAction.END]: end,
};

/** Stores person, checklist, domain and note. Returns what is wrong with them. */
async function saveValues(
  opened: OpenedOrder,
  data: CloudOrderPatchRequest,
  t: CloudT,
): Promise<ReturnType<typeof fail> | null> {
  if (data.instanceDomain !== undefined) {
    const domain = data.instanceDomain
      ? normalizeInstanceDomain(data.instanceDomain)
      : null;
    if (data.instanceDomain && !domain) {
      return fail({
        message: t("errors.domain", site),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    const { companyId } = opened.order;
    if (!domain) {
      await db
        .delete(vibewerkCloudDomains)
        .where(eq(vibewerkCloudDomains.companyId, companyId));
    } else {
      const [other] = await db
        .select({ companyId: vibewerkCloudDomains.companyId })
        .from(vibewerkCloudDomains)
        .where(
          and(
            eq(vibewerkCloudDomains.domain, domain),
            ne(vibewerkCloudDomains.companyId, companyId),
          ),
        );
      if (other) {
        return fail({
          message: t("errors.domainUsed"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      await db
        .insert(vibewerkCloudDomains)
        .values({ companyId, domain })
        .onConflictDoUpdate({
          target: vibewerkCloudDomains.companyId,
          set: { domain, updatedAt: new Date() },
        });
    }
  }
  await db
    .update(vibewerkCloudOrders)
    .set({
      assigneeUserId: data.assigneeUserId,
      checklist: data.checklist && [...new Set(data.checklist)],
      note: data.note === undefined ? undefined : data.note || null,
      updatedAt: new Date(),
    })
    .where(eq(vibewerkCloudOrders.id, opened.order.id));
  return null;
}

async function describe(opened: OpenedOrder): Promise<CloudOrderDetail> {
  const { order, partner, instanceDomain } = opened;
  const [[assignee], [invoice], offer] = await Promise.all([
    order.assigneeUserId
      ? db
          .select({ name: users.publicName, email: users.email })
          .from(users)
          .where(eq(users.id, order.assigneeUserId))
      : [],
    order.invoiceId
      ? db
          .select({
            number: paymentInvoices.invoiceNumber,
            amount: paymentInvoices.amount,
            currency: paymentInvoices.currency,
          })
          .from(paymentInvoices)
          .where(eq(paymentInvoices.id, order.invoiceId))
      : [],
    readCloudOffer(db),
  ]);
  // Before the invoice exists: what it is going to say.
  const vat =
    offer && !invoice ? await readCloudSaleVat(db, offer, partner) : null;
  return {
    id: order.id,
    status: order.status,
    paymentMethod: order.paymentMethod,
    address: instanceAddress(order.instanceName),
    instanceDomain,
    assigneeUserId: order.assigneeUserId,
    assigneeName: assignee ? assignee.name || assignee.email : null,
    checklist: order.checklist,
    note: order.note,
    companyId: order.companyId,
    invoiceId: order.invoiceId,
    invoiceNumber: invoice?.number ?? null,
    total: invoice
      ? Number(invoice.amount)
      : offer
        ? firstInvoiceTotals(offer, vat?.rate ?? 0).total
        : 0,
    currency: invoice?.currency ?? offer?.currency ?? "EUR",
    customer: {
      name: partner.name,
      street: partner.addressLine1,
      place: [partner.postalCode, partner.city].filter(Boolean).join(" "),
      country: partner.country,
      vatNumber: partner.vatNumber,
      email: partner.email,
    },
    createdAt: order.createdAt.toISOString(),
    paidAt: order.paidAt?.toISOString() ?? null,
    readyAt: order.readyAt?.toISOString() ?? null,
    actions: [...CLOUD_STEPS[order.status]],
  };
}

export class CloudOrderDetailRepository {
  static async read(
    orderId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudOrderGetResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const opened = await openOrder(orderId);
      return opened
        ? success({ order: await describe(opened) })
        : fail({
            message: t("errors.notFound.description"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
    } catch (error) {
      logger.error("Cloud order could not be read", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async update(
    orderId: string,
    data: CloudOrderPatchRequest,
    adminId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudOrderPatchResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const notFound = fail({
      message: t("errors.notFound.description"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    try {
      const before = await openOrder(orderId);
      if (!before) {
        return notFound;
      }
      const invalid = await saveValues(before, data, t);
      if (invalid) {
        return invalid;
      }
      const opened = await openOrder(orderId);
      if (!opened) {
        return notFound;
      }
      let message: string | null = null;
      if (data.action) {
        if (!CLOUD_STEPS[opened.order.status].includes(data.action)) {
          return outOfStep(t);
        }
        const step = await STEP[data.action]({
          ...opened,
          adminId,
          logger,
          locale,
          t,
        });
        if (!step.success) {
          return step;
        }
        message = step.data.message;
      }
      const after = await openOrder(orderId);
      return after
        ? success({ order: await describe(after), message })
        : notFound;
    } catch (error) {
      logger.error("Cloud order could not be changed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

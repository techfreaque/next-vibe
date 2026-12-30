/** Customers over their limit, late instalments and late fees to decide on. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  countFigure,
  type Scalar,
  wantsFigure,
} from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../credit-control/i18n";
import { CreditControlInstalmentsRepository } from "../credit-control/instalments/repository";
import { LATE_CHARGES_ALIAS } from "../credit-control/late-charges/layout";
import { CreditControlLateChargesRepository } from "../credit-control/late-charges/repository";
import { CreditControlLimitsRepository } from "../credit-control/limits/repository";
import type {
  PaymentFiguresRequestOutput,
  PaymentFiguresResponseOutput,
} from "./definition";

export const CREDIT_CONTROL_FIGURES = [
  "customersOverLimit",
  "lateInstalments",
  "lateFeesToApprove",
  "lateFeesApproved",
  "lateFeesWaived",
  "lateFeeOverdueInvoices",
] as const;

type Figures = Pick<
  PaymentFiguresResponseOutput,
  (typeof CREDIT_CONTROL_FIGURES)[number]
>;

/** The counts above the three lists, so that a tile and its list agree. */
export async function readCreditControl(
  requested: PaymentFiguresRequestOutput,
  companyId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<Figures>> {
  const { t } = scopedTranslation.scopedT(locale);
  const wants = (...names: (keyof Figures)[]): boolean =>
    wantsFigure(requested.figures, ...names);
  const end = requested.range
    ? new Date(Math.min(Date.now(), requested.range.to.getTime() - 1))
    : undefined;
  const invoiceId = requested.lateChargeInvoiceId;
  const asOfDate =
    requested.lateChargeAsOfDate ??
    (wants("lateFeeOverdueInvoices")
      ? end?.toISOString().slice(0, 10)
      : undefined);
  const [limits, plans, fees] = await Promise.all([
    wants("customersOverLimit")
      ? CreditControlLimitsRepository.listLimits(
          userId,
          { companyId },
          logger,
          locale,
        )
      : undefined,
    wants("lateInstalments")
      ? CreditControlInstalmentsRepository.listPlans(
          userId,
          { companyId },
          logger,
          locale,
        )
      : undefined,
    wants(
      "lateFeesToApprove",
      "lateFeesApproved",
      "lateFeesWaived",
      "lateFeeOverdueInvoices",
    )
      ? CreditControlLateChargesRepository.listDrafts(
          userId,
          {
            companyId,
            asOfDate,
            invoiceId,
            status: requested.lateChargeStatus,
          },
          logger,
          locale,
        )
      : undefined,
  ]);
  if (limits && !limits.success) {
    return limits;
  }
  if (plans && !plans.success) {
    return plans;
  }
  if (fees && !fees.success) {
    return fees;
  }
  const data = { companyId };
  const feeCount = (
    value: number,
    status: "DRAFT" | "APPROVED" | "WAIVED",
  ): Scalar =>
    countFigure(value, {
      better: status === "DRAFT" ? "lower" : undefined,
      link: {
        tool: LATE_CHARGES_ALIAS,
        label: t("lateCharges.title"),
        data: {
          companyId,
          status,
          ...(invoiceId ? { invoiceId } : {}),
          ...(asOfDate ? { asOfDate } : {}),
        },
      },
    });
  return success({
    customersOverLimit:
      limits &&
      countFigure(limits.data.summary.breachedCount, {
        better: "lower",
        link: {
          tool: "credit-control-limits",
          label: t("limits.title"),
          data: { ...data, onlyAlerts: true },
        },
      }),
    lateInstalments:
      plans &&
      countFigure(plans.data.summary.overdueInstalmentsCount, {
        better: "lower",
        link: {
          tool: "credit-control-instalments",
          label: t("instalments.title"),
          data: { ...data, status: "ACTIVE" },
        },
      }),
    lateFeesToApprove: fees && feeCount(fees.data.summary.draftCount, "DRAFT"),
    lateFeesApproved:
      fees && feeCount(fees.data.summary.approvedCount, "APPROVED"),
    lateFeesWaived: fees && feeCount(fees.data.summary.waivedCount, "WAIVED"),
    lateFeeOverdueInvoices:
      fees &&
      countFigure(fees.data.summary.overdueInvoiceCount, {
        better: "lower",
        link: {
          tool: "credit-control-overdue-invoices",
          label: t("lateCharges.summaryOverdueInvoices"),
          data: {
            companyId,
            asOfDate: fees.data.evaluatedAsOfDate,
            ...(invoiceId ? { invoiceId } : {}),
          },
        },
      }),
  });
}

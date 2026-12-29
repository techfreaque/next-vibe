/** Customers over their limit, late instalments and late fees to decide on. */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { countFigure, wantsFigure } from "next-vibe/dataflow/dashboard/figures";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../credit-control/i18n";
import { CreditControlInstalmentsRepository } from "../credit-control/instalments/repository";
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
] as const;

type Figures = Pick<
  PaymentFiguresResponseOutput,
  (typeof CREDIT_CONTROL_FIGURES)[number]
>;

/** The counts above the three lists, so that a tile and its list agree. */
export async function readCreditControl(
  asked: PaymentFiguresRequestOutput["figures"],
  companyId: string,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<Figures>> {
  const { t } = scopedTranslation.scopedT(locale);
  const wants = (name: keyof Figures): boolean => wantsFigure(asked, name);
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
    wants("lateFeesToApprove")
      ? CreditControlLateChargesRepository.listDrafts(
          userId,
          { companyId },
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
    lateFeesToApprove:
      fees &&
      countFigure(fees.data.summary.draftCount, {
        better: "lower",
        link: {
          tool: "credit-control-late-charges",
          label: t("lateCharges.title"),
          data: { ...data, status: "DRAFT" },
        },
      }),
  });
}

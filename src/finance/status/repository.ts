import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { scopedTranslation } from "../i18n";
import { FinanceRepository } from "../repository";
import type {
  FinanceStatusRequest,
  FinanceStatusResponseOutput,
} from "./definition";
import { financeStatusFigures } from "./figures";
import { financeStatusDashboard } from "./layout";
import { financeStatusRange } from "./range";

export class FinanceStatusRepository {
  static async open(
    data: FinanceStatusRequest,
    user: JwtPrivatePayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<FinanceStatusResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const customRange = data.defaultStatusWindow ? undefined : data.range;
    const report = await FinanceRepository.status(t, logger, customRange);
    if (!report.success) {
      return report;
    }
    const range = financeStatusRange(new Date(report.data.asOf), customRange);
    if (data.figures?.length) {
      return success({
        ...report.data,
        ...financeStatusFigures(report.data, locale, range),
      });
    }
    const view = await SenseDashboardRepository.open({
      shipped: financeStatusDashboard,
      title: t("status.title"),
      actor: { user, locale },
      companyId: null,
      canShare: false,
      defaultRange: range,
      defaultSourceParams: { defaultStatusWindow: true },
      editing: data.editing,
      period: data.period,
      logger,
    });
    return view.success ? success({ ...report.data, ...view.data }) : view;
  }
}

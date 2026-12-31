import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import type {
  CreditUsageReportRequestOutput,
  CreditUsageReportResponseOutput,
} from "../usage/definition";
import type { CreditUsageReportT } from "../usage/i18n";
import { CreditUsageReportRepository } from "../usage/repository";

/** The ledger of the usage report, opened on value, cost and funding. */
export function openMarginReport(
  data: CreditUsageReportRequestOutput,
  user: JwtPrivatePayloadType,
  logger: EndpointLogger,
  t: CreditUsageReportT,
  locale: CountryLanguage,
): Promise<ResponseType<CreditUsageReportResponseOutput>> {
  return CreditUsageReportRepository.openDashboard(
    data,
    user,
    logger,
    t,
    locale,
    "margin",
  );
}

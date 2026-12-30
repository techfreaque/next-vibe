import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";
import { AnalyticsRange } from "next-vibe/unified-ui/analytics/enum";
import { toDayKey } from "next-vibe/unified-ui/analytics/window";

import acquisitionDefinition from "../acquisition/definition";
import { scopedTranslation } from "../acquisition/i18n";
import { AcquisitionReportRepository } from "../acquisition/repository";
import {
  type AcquisitionFigures,
  acquisitionResults,
} from "../acquisition/sense-results";
import { pickSegmentFilters } from "../filters";
import type { LeadFiguresRequestOutput } from "./definition";

export async function acquisitionFigures(
  data: LeadFiguresRequestOutput,
  logger: EndpointLogger,
  locale: CountryLanguage,
  actor: Parameters<typeof AcquisitionReportRepository.getReport>[3],
): Promise<ResponseType<AcquisitionFigures>> {
  const { t } = scopedTranslation.scopedT(locale);
  const segments = pickSegmentFilters(data);
  const requested = acquisitionDefinition.GET.requestSchema.parse({
    ...segments,
    dimension: data.acquisitionDimension,
    granularity: data.granularity,
    compare: data.compare === false ? "none" : data.acquisitionComparison,
    ...(data.range && {
      range: AnalyticsRange.CUSTOM,
      from: toDayKey(data.range.from),
      to: toDayKey(new Date(data.range.to.getTime() - 1)),
    }),
  });
  const result = await AcquisitionReportRepository.getReport(
    requested,
    t,
    logger,
    actor,
  );
  if (!result.success) {
    return result;
  }

  return success(
    acquisitionResults(result.data, segments, locale, data.figures),
  );
}

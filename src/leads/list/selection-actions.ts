import { mapSourceFilter, mapStatusFilter } from "next-vibe/identity/lead/enum";
import { z } from "zod";

import { SEGMENT_KEYS } from "../analytics/filters";
import type { BatchUpdateRequestOutput } from "../batch/definition";
import type { LeadExportRequestOutput } from "../export/definition";
import { AcquisitionSourceFilter } from "../growth/acquisition";
import type { LeadListGetRequestTypeOutput } from "./definition";

export const leadListIncludeBotsSchema = z
  .union([z.boolean(), z.stringbool()])
  .optional();

export function includesLeadBots(input: string | boolean | undefined): boolean {
  const parsed = leadListIncludeBotsSchema.safeParse(input);
  return parsed.success && parsed.data === true;
}

type LeadListSelection = Omit<LeadListGetRequestTypeOutput, "includeBots"> & {
  includeBots?: string | boolean;
};

export function leadSelectionActions(data: LeadListSelection): {
  batch: Pick<
    BatchUpdateRequestOutput,
    "search" | "status" | "source" | "currentCampaignStage"
  > | null;
  export: Pick<
    LeadExportRequestOutput,
    "search" | "status" | "source" | "country" | "language"
  > | null;
} {
  const { sourceType, ...acquisition } = data.acquisitionFilters ?? {};
  const unsupported =
    includesLeadBots(data.includeBots) ||
    Boolean(sourceType && sourceType !== AcquisitionSourceFilter.ALL) ||
    Object.values(acquisition).some((value) => value?.trim()) ||
    SEGMENT_KEYS.some((key) => data[key]?.trim()) ||
    Boolean(
      data.createdFrom ||
      data.createdTo ||
      data.reached ||
      data.reachedFrom ||
      data.reachedTo,
    );
  if (unsupported) {
    return { batch: null, export: null };
  }

  const { search, status, source, currentCampaignStage } =
    data.statusFilters ?? {};
  const { country, language } = data.locationFilters ?? {};
  const batch =
    country?.length || language?.length
      ? null
      : { search, status, source, currentCampaignStage };
  const exportStatus = mapStatusFilter(status?.[0]) ?? undefined;
  const exportSource = mapSourceFilter(source?.[0]) ?? undefined;
  const exportUnavailable =
    (status?.length ?? 0) > 1 ||
    (source?.length ?? 0) > 1 ||
    (country?.length ?? 0) > 1 ||
    (language?.length ?? 0) > 1 ||
    Boolean(currentCampaignStage?.length) ||
    Boolean(status?.length && !exportStatus) ||
    Boolean(source?.length && !exportSource);

  return {
    batch,
    export: exportUnavailable
      ? null
      : {
          search,
          status: exportStatus,
          source: exportSource,
          country: country?.[0],
          language: language?.[0],
        },
  };
}

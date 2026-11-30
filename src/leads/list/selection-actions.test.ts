import { describe, expect, test } from "bun:test";
import { Countries, Languages } from "next-vibe/core/i18n/core/config";
import {
  EmailCampaignStageFilter,
  LeadSource,
  LeadSourceFilter,
  LeadStatus,
  LeadStatusFilter,
} from "next-vibe/identity/lead/enum";
import { deserializeNavigationData } from "next-vibe/unified-ui/hooks/use-url-nav-stack";

import { TrafficFilter } from "../analytics/enum";
import { AcquisitionSourceFilter } from "../growth/acquisition";
import definition from "./definition";
import { includesLeadBots, leadSelectionActions } from "./selection-actions";

const statusFilters = {
  search: "lead_%@example.com",
  status: [LeadStatusFilter.NEW],
  source: [LeadSourceFilter.REFERRAL],
};

describe("Actions on a filtered lead selection", () => {
  test("guards raw bot flags restored from a direct link like the server does", () => {
    const { requestSchema } = definition.GET;
    for (const includeBots of ["true", "YES", "on", "1"]) {
      const args = deserializeNavigationData({ includeBots }, requestSchema);
      const parsed = requestSchema.parse(args);
      expect(parsed.includeBots).toBe(true);
      expect(includesLeadBots(includeBots)).toBe(true);
      expect(leadSelectionActions({ ...parsed, includeBots })).toEqual({
        batch: null,
        export: null,
      });
    }
    for (const includeBots of ["false", "NO", "off", "0"]) {
      const parsed = requestSchema.parse({ includeBots });
      expect(parsed.includeBots).toBe(false);
      expect(includesLeadBots(includeBots)).toBe(false);
      expect(
        leadSelectionActions({ ...parsed, includeBots }).export,
      ).not.toBeNull();
    }
  });

  test("forwards the original literal search and all supported batch filters", () => {
    const filters = {
      ...statusFilters,
      currentCampaignStage: [EmailCampaignStageFilter.INITIAL],
    };
    const actions = leadSelectionActions(
      definition.GET.requestSchema.parse({ statusFilters: filters }),
    );
    expect(actions.batch).toEqual(filters);
    expect(actions.export).toBeNull();
  });

  test("forwards singleton location, status and source to export", () => {
    const actions = leadSelectionActions(
      definition.GET.requestSchema.parse({
        statusFilters,
        locationFilters: { country: [Countries.US], language: [Languages.EN] },
      }),
    );
    expect(actions.batch).toBeNull();
    expect(actions.export).toEqual({
      search: statusFilters.search,
      status: LeadStatus.NEW,
      source: LeadSource.REFERRAL,
      country: Countries.US,
      language: Languages.EN,
    });
  });

  test("disables export for a status selection that it cannot represent", () => {
    const actions = leadSelectionActions(
      definition.GET.requestSchema.parse({
        statusFilters: {
          ...statusFilters,
          status: [LeadStatusFilter.NEW, LeadStatusFilter.PENDING],
        },
      }),
    );
    expect(actions.batch?.status).toEqual([
      LeadStatusFilter.NEW,
      LeadStatusFilter.PENDING,
    ]);
    expect(actions.export).toBeNull();
  });

  test("disables both actions, even for direct URL filters, when scope cannot carry over", () => {
    const filters = [
      { includeBots: true },
      { traffic: TrafficFilter.ALL },
      { campaign: "fall_%newsletter" },
      { createdFrom: "2026-11-01" },
      { reachedTo: "2026-11-30" },
      {
        acquisitionFilters: {
          sourceType: AcquisitionSourceFilter.ALL,
          source: "fall_%newsletter",
        },
      },
    ];
    for (const filter of filters) {
      expect(
        leadSelectionActions(
          definition.GET.requestSchema.parse({ statusFilters, ...filter }),
        ),
      ).toEqual({ batch: null, export: null });
    }
  });
});

import { expect, spyOn, test } from "bun:test";

import * as availability from "../../../../agent/availability/env-availability";
import generate from "../../../../core/generators/definition";
import { defaultLocale } from "../../../../core/i18n/core/config";
import { createEndpointLogger } from "../../../../logger/server";
import { Platform } from "../../../../platforms/platforms";
import check from "../../../../tooling/check/definition";
import { CliResultFormatter } from "./result-formatter";

test("generation and check render without loading live provider state", async () => {
  const loadAvailability = spyOn(
    availability,
    "getEnvAvailability",
  ).mockResolvedValue(availability.envAvailability);
  const logger = createEndpointLogger(false, defaultLocale);
  try {
    const generated = await CliResultFormatter.renderWithEndpoint(
      {
        generationStats: {
          totalGenerators: 2,
          generatorsRun: 1,
          generatorsSkipped: 1,
        },
      },
      generate.POST,
      defaultLocale,
      logger,
      { isPublic: true, leadId: "test-lead", roles: [] },
      Platform.CLI,
    );
    expect(generated).toContain("Generated: 1");
    const checked = await CliResultFormatter.renderWithEndpoint(
      { items: [], totalIssues: 0, totalErrors: 0, totalFiles: 1 },
      check.POST,
      defaultLocale,
      logger,
      { isPublic: true, leadId: "test-lead", roles: [] },
      Platform.CLI,
    );
    expect(checked).toContain("No issues found");
    expect(loadAvailability).not.toHaveBeenCalled();
  } finally {
    loadAvailability.mockRestore();
  }
});

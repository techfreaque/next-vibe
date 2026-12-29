import "server-only";

import { expect, mock, test } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation as builderTranslation } from "../../../tooling/builder/i18n";
import { ServerFramework } from "../enum";
import { scopedTranslation } from "./i18n";
import { BuildRepository } from "./repository";

const builderT = builderTranslation.scopedT(defaultLocale).t;
void mock.module("../../../tooling/builder/repository", () => ({
  builderRepository: {
    execute: () =>
      Promise.resolve(
        fail({
          message: builderT("messages.bundleFailedUnknown"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        }),
      ),
  },
}));

// The CLI ends with an error code for such a result, and a Docker build stops.
for (const force of [false, true]) {
  test(`a failed package step fails the build, force ${String(force)}`, async () => {
    const result = await BuildRepository.execute(
      {
        generate: false,
        generateEndpoints: false,
        generateSeeds: false,
        nextBuild: false,
        package: true,
        migrate: false,
        seed: false,
        force,
        framework: ServerFramework.NEXT,
        webpack: false,
      },
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
      scopedTranslation.scopedT(defaultLocale).t,
    );
    expect(result).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: { success: false },
    });
  });
}

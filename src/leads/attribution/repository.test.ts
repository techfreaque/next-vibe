import { beforeEach, describe, expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "./i18n";

const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const pairs = Array.from(Array<void>(1_000).keys(), (index) => ({
  leadId1: "lead-0",
  leadId2: `lead-${String(index + 1)}`,
}));
const databaseFailure = fail({
  message: t("post.errors.server.title"),
  errorType: ErrorResponseTypes.DATABASE_ERROR,
});

const findLeadPairsByIp = mock(async (): Promise<ResponseType<typeof pairs>> =>
  success(pairs),
);
const insertIpMatchLinks = mock<
  (links: typeof pairs) => Promise<ResponseType<number>>
>(async () => success(998));

void mock.module("next-vibe/identity/lead/repository", () => ({
  LeadsRepository: { findLeadPairsByIp, insertIpMatchLinks },
}));

describe("IpMatchLinkingRepository", () => {
  beforeEach(() => {
    findLeadPairsByIp.mockClear();
    insertIpMatchLinks.mockClear();
  });

  it("writes the whole batch once and reports only inserted pairs", async () => {
    const { IpMatchLinkingRepository } = await import("./repository");

    const result = await IpMatchLinkingRepository.run(
      { windowDays: 30, dryRun: false },
      logger,
      t,
      defaultLocale,
    );

    expect(result).toEqual(success({ pairsFound: 1_000, pairsLinked: 998 }));
    expect(insertIpMatchLinks).toHaveBeenCalledTimes(1);
    expect(insertIpMatchLinks.mock.calls[0]?.[0]).toEqual(pairs);
  });

  it("skips the write when candidate discovery was aborted", async () => {
    const { IpMatchLinkingRepository } = await import("./repository");
    const controller = new AbortController();
    findLeadPairsByIp.mockImplementationOnce(async () => {
      controller.abort();
      return success(pairs);
    });

    const result = await IpMatchLinkingRepository.run(
      { windowDays: 30, dryRun: false },
      logger,
      t,
      defaultLocale,
      controller.signal,
    );

    expect(result).toEqual(success({ pairsFound: 1_000, pairsLinked: 0 }));
    expect(insertIpMatchLinks).not.toHaveBeenCalled();
  });

  it("returns a discovery failure from a dry run", async () => {
    const { IpMatchLinkingRepository } = await import("./repository");
    findLeadPairsByIp.mockResolvedValueOnce(databaseFailure);

    const result = await IpMatchLinkingRepository.run(
      { windowDays: 30, dryRun: true },
      logger,
      t,
      defaultLocale,
    );

    expect(result).toEqual(databaseFailure);
    expect(insertIpMatchLinks).not.toHaveBeenCalled();
  });

  it("returns a batch write failure to the cron runner", async () => {
    const { IpMatchLinkingRepository } = await import("./repository");
    insertIpMatchLinks.mockResolvedValueOnce(databaseFailure);

    const result = await IpMatchLinkingRepository.run(
      { windowDays: 30, dryRun: false },
      logger,
      t,
      defaultLocale,
    );

    expect(result).toEqual(databaseFailure);
  });
});

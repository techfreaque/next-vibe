/** The start page of Cortex, and files a person uploads. */
import "server-only";

import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale as locale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { scopedTranslation as writeT } from "../../write/i18n";
import { CortexWriteRepository } from "../../write/repository";
import { CortexUploadRepository } from "../../write/upload/repository";
import { scopedTranslation } from "../i18n";
import { CortexOverviewRepository } from "./repository";

const logger = createEndpointLogger(false, locale);

function data<T>(result: ResponseType<T>): T {
  return result.success ? result.data : expect.unreachable(result.message);
}

describe("cortex overview", () => {
  let user: JwtPrivatePayloadType;
  const call = () => ({
    user,
    locale,
    logger,
    platform: Platform.NEXT_PAGE,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const write = async (path: string, content: string) =>
    data(
      await CortexWriteRepository.writeFile({
        ...call(),
        userId: user.id,
        path,
        content,
        t: writeT.scopedT(locale).t,
      }),
    );
  const overview = async () =>
    data(
      await CortexOverviewRepository.overview({
        userId: user.id,
        locale,
        logger,
        t: scopedTranslation.scopedT(locale).t,
      }),
    );

  beforeAll(async () => {
    const account = await createTestUser(`overview-${Date.now()}@example.com`);
    user = data(account).user;
  }, 60_000);
  afterAll(async () => {
    await deleteTestUser(user.id);
  });

  it("sorts what is known by topic and leaves unwritten templates out", async () => {
    expect((await overview()).topics.every(({ total }) => total === 0)).toBe(
      true,
    );
    await write("/memories/life/health.md", "Knee is fine again.");
    await write(
      "/memories/context/preferences.md",
      "---\npinned: true\n---\nAnswer briefly.",
    );
    await write("/memories/loose.md", "Likes trains.");
    const { topics, paths } = await overview();
    expect(
      topics.filter(({ total }) => total > 0).map(({ path }) => path),
    ).toEqual(["/memories/context", "/memories/life", "/memories"]);
    // The same order as on an empty page, whatever is filled.
    expect(topics.map(({ path }) => path)).toEqual([
      "/memories/identity",
      "/memories/expertise",
      "/memories/context",
      "/memories/life",
      "/memories",
    ]);
    expect(topics[2]?.files[0]).toMatchObject({
      path: "/memories/context/preferences.md",
      excerpt: "Answer briefly.",
      pinned: true,
    });
    expect(paths.map(({ path }) => path)).toContain("/memories/loose.md");
  });

  it("keeps both files when one is uploaded twice", async () => {
    const upload = async () =>
      data(
        await CortexUploadRepository.upload({
          ...call(),
          data: {
            folder: "/documents/inbox",
            file: new File(["Name,Amount\nRent,1200"], "costs.csv", {
              type: "text/csv",
            }),
          },
        }),
      ).responsePath;
    expect(await upload()).toBe("/documents/inbox/costs.csv");
    expect(await upload()).toBe("/documents/inbox/costs (2).csv");
    const { recent, documents } = await overview();
    expect(documents).toBe(2);
    expect(recent[0]?.excerpt).toContain("Rent,1200");
  });
});

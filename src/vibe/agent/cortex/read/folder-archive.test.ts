/** A folder downloads as one zip that opens again with every file in it. */
import "server-only";

import { strFromU8, unzipSync } from "fflate";
import { defaultLocale as locale } from "next-vibe/core/i18n/core/config";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { cortexDownloadUrl } from "../_shared/document-download";
import { scopedTranslation as writeT } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import { scopedTranslation } from "./i18n";
import { CortexReadRepository } from "./repository";

const FOLDER = "/documents/Reise 2027";
const logger = createEndpointLogger(false, locale);
const { t } = scopedTranslation.scopedT(locale);

describe("folder download", () => {
  let user: JwtPrivatePayloadType;

  const download = async (path: string): Promise<Response | null> => {
    const result = await CortexReadRepository.readOrDownload({
      userId: user.id,
      user,
      locale,
      path,
      download: true,
      request: new Request(
        `https://example.com${cortexDownloadUrl("", locale, path)}`,
      ),
      logger,
      t,
    });
    return "isStreamingResponse" in result ? result.response : null;
  };
  const unzip = async (response: Response | null): Promise<string[][]> =>
    Object.entries(
      unzipSync(new Uint8Array((await response?.arrayBuffer()) ?? [])),
    ).map(([name, bytes]) => [name, strFromU8(bytes)]);

  beforeAll(async () => {
    const account = await createTestUser(`zip-${Date.now()}@example.com`);
    expect(account.success).toBe(true);
    if (account.success) {
      ({ user } = account.data);
    }
    for (const [name, content] of [
      ["plan.md", "# Plan\nZürich"],
      ["days/one.md", "one"],
      ["empty.txt", ""],
      ["lost.png", "---\nmediaUrl: https://example.com/gone.png\n---\n"],
    ] as const) {
      const written = await CortexWriteRepository.writeFile({
        userId: user.id,
        user,
        locale,
        path: `${FOLDER}/${name}`,
        content,
        createParents: true,
        platform: Platform.NEXT_API,
        toolExecutionContext: rootlessToolExecutionContext(),
        logger,
        t: writeT.scopedT(locale).t,
      });
      expect(written.success).toBe(true);
    }
  });
  afterAll(async () => {
    await deleteTestUser(user.id);
  });

  it("holds every file, and names the one it could not read", async () => {
    const response = await download(FOLDER);
    expect(response?.headers.get("content-type")).toBe("application/zip");
    expect(response?.headers.get("content-disposition")).toContain(
      "Reise 2027.zip",
    );
    const files = Object.fromEntries(await unzip(response));
    expect(files).toEqual({
      "Reise 2027/plan.md": "# Plan\nZürich",
      "Reise 2027/days/one.md": "one",
      "Reise 2027/empty.txt": "",
      "Reise 2027/NOT-INCLUDED.txt": expect.stringContaining(
        `${FOLDER}/lost.png`,
      ),
    });
  });

  it("leaves a file a file and a missing path missing", async () => {
    expect(await download(`${FOLDER}/plan.md`)).toBeNull();
    expect(await download("/documents/nothing-here")).toBeNull();
  });
});

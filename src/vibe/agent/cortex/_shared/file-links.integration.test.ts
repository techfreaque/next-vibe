/**
 * A note points at a file by its id: the link holds after a move, says so when
 * the file is deleted, and a file knows who uses it.
 */
import "server-only";

import {
  rootlessToolExecutionContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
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

import { scopedTranslation as deleteT } from "../delete/i18n";
import { CortexDeleteRepository } from "../delete/repository";
import { scopedTranslation as moveT } from "../move/i18n";
import { CortexMoveRepository } from "../move/repository";
import type { CortexReadResponseOutput } from "../read/definition";
import { scopedTranslation as readT } from "../read/i18n";
import { CortexReadRepository } from "../read/repository";
import { scopedTranslation as writeT } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";
import { fileLink, linkedFileId, linkedFileIds } from "./file-link";

const ROOT = "/documents/links";
const ID = "0b8f0f4e-5a57-4d0e-9a53-1f6f0d8c2a11";
const logger = createEndpointLogger(false, locale);

function data<T>(result: ResponseType<T>): T {
  return result.success ? result.data : expect.unreachable(result.message);
}

describe("link text", () => {
  it("is found once, and is a target only when it stands alone", () => {
    const link = fileLink(ID, "Mira [red]\ncoat", true);
    expect(link).toBe(`![Mira  red  coat](cortex:${ID})`);
    expect(linkedFileIds(`${link} and ${link}`)).toEqual([ID]);
    expect(linkedFileId(`cortex:${ID}`)).toBe(ID);
    expect(linkedFileId(link)).toBeNull();
    expect(linkedFileId("/documents/a.md")).toBeNull();
  });
});

describe("links between files", () => {
  let user: JwtPrivatePayloadType;
  const call = (): {
    userId: string;
    user: JwtPrivatePayloadType;
    locale: typeof locale;
    logger: typeof logger;
    platform: typeof Platform.NEXT_API;
    toolExecutionContext: ToolExecutionContext;
  } => ({
    userId: user.id,
    user,
    locale,
    logger,
    platform: Platform.NEXT_API,
    toolExecutionContext: rootlessToolExecutionContext(),
  });
  const write = async (name: string, content: string): Promise<void> => {
    data(
      await CortexWriteRepository.writeFile({
        ...call(),
        path: `${ROOT}/${name}`,
        content,
        t: writeT.scopedT(locale).t,
      }),
    );
  };
  const read = async (path: string): Promise<CortexReadResponseOutput> =>
    data(
      await CortexReadRepository.readFile({
        ...call(),
        path,
        t: readT.scopedT(locale).t,
      }),
    );

  beforeAll(async () => {
    user = data(await createTestUser(`links-${Date.now()}@example.com`)).user;
  }, 60_000);
  afterAll(async () => {
    await deleteTestUser(user.id);
  });

  it("holds after a move and names a deleted file", async () => {
    await write("mira.md", "# Mira\n\nRed coat.");
    const { link } = await read(`${ROOT}/mira.md`);
    expect(link).toMatch(/^\[Mira\]\(cortex:/);
    await write("scene.md", `Enter ${link}.`);

    data(
      await CortexMoveRepository.moveNode({
        ...call(),
        from: `${ROOT}/mira.md`,
        to: `${ROOT}/people/mira-k.md`,
        t: moveT.scopedT(locale).t,
      }),
    );
    const scene = await read(`${ROOT}/scene.md`);
    expect(scene.links).toMatchObject([
      { path: `${ROOT}/people/mira-k.md`, title: "Mira" },
    ]);
    const target = scene.links?.[0]?.link ?? "";
    const mira = await read(target);
    expect(mira.responsePath).toBe(`${ROOT}/people/mira-k.md`);
    expect(mira.usedIn).toEqual([`${ROOT}/scene.md`]);

    const deleted = data(
      await CortexDeleteRepository.deleteNode({
        ...call(),
        path: `${ROOT}/people/mira-k.md`,
        recursive: false,
        t: deleteT.scopedT(locale).t,
      }),
    );
    expect(deleted.usedIn).toEqual([`${ROOT}/scene.md`]);
    const [left] = (await read(`${ROOT}/scene.md`)).links ?? [];
    expect(left?.path).toBe(`${ROOT}/people/mira-k.md`);
    expect(left?.deletedRevisionId).toBeDefined();
  }, 60_000);
});

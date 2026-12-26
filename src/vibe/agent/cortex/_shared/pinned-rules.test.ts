/**
 * Pinned rules (T-243): only an explicit choice pins a file and it lasts, the tool
 * results say whether a file is pinned and what of it is not loaded, and the
 * prompt names what it leaves out.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { cortexNodes } from "../db";
import editEndpoint from "../edit/definition";
import { CortexNodeType } from "../enum";
import moveEndpoint from "../move/definition";
import readEndpoint from "../read/definition";
import { cortexPinnedRulesFragment } from "../system-prompt";
import writeEndpoint from "../write/definition";
import {
  PINNED_RULES_FILE_CHARS,
  PINNED_RULES_TOTAL_CHARS,
  planPinnedRules,
  resolvePinFlags,
  withUnpinnedHeader,
} from "./pinned-rules";

const RULES = "/memories/context/preferences.md";
const NOTE = "/memories/projects/build.md";

describe("pin rule", () => {
  it("decides the pin for each kind of change", () => {
    const pin = (
      change: "rewrite" | "edit" | "restore",
      header: Record<string, boolean>,
      stored?: Record<string, boolean>,
      previousHeader: Record<string, boolean> = {},
    ): boolean | undefined => {
      const flag = resolvePinFlags({
        header,
        previous: stored ? { stored, header: previousHeader } : null,
        change,
      })["pinned"];
      return typeof flag === "boolean" ? flag : undefined;
    };
    // Nobody decided: nothing is stored.
    expect(pin("rewrite", {})).toBeUndefined();
    expect(pin("rewrite", {}, {})).toBeUndefined();
    expect(pin("edit", {}, {})).toBeUndefined();
    // An explicit answer wins, and lasts.
    expect(pin("edit", { pinned: false }, { pinned: true })).toBe(false);
    expect(pin("rewrite", {}, { pinned: false }, { pinned: false })).toBe(
      false,
    );
    expect(pin("edit", {}, { pinned: true }, { pinned: true })).toBe(false);
    expect(pin("edit", {}, { pinned: false })).toBe(false);
    // A rewrite that forgets the pin keeps it (T-235), and so do later edits.
    expect(pin("rewrite", {}, { pinned: true }, { pinned: true })).toBe(true);
    expect(pin("edit", {}, { pinned: true })).toBe(true);
    // Reverting the edit that added a pin removes it again.
    expect(
      pin("restore", {}, { pinned: true }, { pinned: true }),
    ).toBeUndefined();
    expect(withUnpinnedHeader("---\ntitle: A\n---\nB")).toBe(
      "---\npinned: false\ntitle: A\n---\nB",
    );
    expect(withUnpinnedHeader("B")).toBe("---\npinned: false\n---\nB");
  });

  it("names the first line that is not loaded, in file lines", () => {
    const line = `${"r".repeat(99)}\n`;
    const [cut] = planPinnedRules([
      { path: RULES, content: `---\npinned: true\n---\n\n${line.repeat(150)}` },
    ]);
    // Header is lines 1-3, line 4 is empty, rules start on line 5.
    expect(cut?.shown.split("\n")).toHaveLength(80);
    expect(cut?.shown.length).toBeLessThanOrEqual(PINNED_RULES_FILE_CHARS);
    expect(cut?.notLoadedFromLine).toBe(85);
    expect(cut?.totalLines).toBe(154);
    expect(cut?.cutByTotal).toBe(false);

    const oneLine = planPinnedRules([
      { path: RULES, content: "word ".repeat(3000) },
    ]);
    expect(oneLine[0]?.notLoadedFromLine).toBe(1);
  });

  it("reports files the total limit leaves out instead of dropping them", () => {
    const content = "r".repeat(PINNED_RULES_FILE_CHARS);
    const plan = planPinnedRules(
      ["a", "b", "c", "d"].map((name) => ({ path: name, content })),
    );
    expect(plan.reduce((sum, { shown }) => sum + shown.length, 0)).toBe(
      PINNED_RULES_TOTAL_CHARS,
    );
    expect(plan[3]).toMatchObject({
      path: "d",
      shown: "",
      notLoadedFromLine: 1,
      cutByTotal: true,
    });
  });
});

describe("pinned rule files end to end", () => {
  let id: string;
  let user: JwtPrivatePayloadType;

  beforeAll(async () => {
    const account = await createTestUser(`cortex-pins-${Date.now()}@example.com`);
    expect(account.success, account.message).toBe(true);
    if (account.success) {
      user = account.data.user;
      id = user.id;
    }
  }, 60_000);

  afterAll(async () => {
    if (id) {
      await deleteTestUser(id);
    }
  }, 60_000);

  const write = async (
    path: string,
    content: string,
    platform = Platform.AI,
  ): Promise<{ pinned?: boolean; pinFits?: boolean; note?: string }> => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: writeEndpoint.POST,
      data: { path, content, createParents: true },
      user,
      platform,
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);
    return result.success ? result.data : {};
  };
  const edit = async (
    path: string,
    find: string,
    replace: string,
  ): Promise<{ pinned?: boolean; pinFits?: boolean; note?: string }> => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: editEndpoint.PATCH,
      data: { path, find, replace },
      user,
      platform: Platform.AI,
    });
    expect(result.success, result.success ? "" : result.message).toBe(true);
    return result.success ? result.data : {};
  };
  const node = async (
    path: string,
  ): Promise<typeof cortexNodes.$inferSelect | undefined> =>
    (
      await db
        .select()
        .from(cortexNodes)
        .where(and(eq(cortexNodes.userId, id), eq(cortexNodes.path, path)))
    )[0];
  const prompt = async (): Promise<string> =>
    (await cortexPinnedRulesFragment.build({
      toolExecutionContext: rootlessToolExecutionContext(),
      user,
      logger: createEndpointLogger(false, "en-GLOBAL"),
      locale: "en-GLOBAL",
      rootFolderId: DefaultFolderId.PRIVATE,
      subFolderId: null,
      skillId: null,
      isIncognito: false,
      isExposedFolder: false,
      threadId: undefined,
      subAgentDepth: 0,
    })) ?? "";

  it("never pins by file name: not on write, edit or move", async () => {
    expect((await write(RULES, "Use metric units.")).pinned).toBe(false);
    expect((await edit(RULES, "metric", "SI")).pinned).toBe(false);
    const to = "/memories/context/format-rules.md";
    await write("/memories/context/format.md", "Use tables.");
    const moved = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: moveEndpoint.POST,
      data: { from: "/memories/context/format.md", to },
      user,
    });
    expect(moved.success).toBe(true);
    // No guess is stored that could pass for the user's own choice.
    expect((await node(RULES))?.frontmatter).toEqual({});
    expect((await node(to))?.frontmatter).toEqual({});
    expect(await prompt()).not.toContain("SI units");
  });

  it("keeps an explicit pin across a rewrite without a header and later edits", async () => {
    await write(RULES, "---\npinned: true\n---\nUse metric units.");
    expect(await write(RULES, "Use metric units only.")).toMatchObject({
      pinned: true,
      pinFits: true,
    });
    expect((await edit(RULES, "metric", "SI")).pinned).toBe(true);
    expect(await prompt()).toContain("Use SI units only.");
  });

  it("says in the result, on read and in the prompt which lines are not loaded", async () => {
    const line = `${"r".repeat(99)}\n`;
    const result = await write(
      RULES,
      `---\npinned: true\n---\n${line.repeat(150)}`,
    );
    expect(result).toMatchObject({ pinned: true, pinFits: false });
    expect(result.note).toContain("84-153");
    expect(await prompt()).toContain(`lines 84-153 of ${RULES}`);
    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: RULES },
      user,
    });
    expect(read.success && read.data.note).toContain("84-153");
  });

  it("leaves ordinary notes unpinned", async () => {
    expect(await write(NOTE, "Build 7 is green.")).toMatchObject({
      pinned: false,
    });
    expect((await edit(NOTE, "green", "red")).pinned).toBe(false);
    expect((await node(NOTE))?.frontmatter).toEqual({});
    expect(
      (await write("/documents/preferences.md", "Not a memory.")).pinned,
    ).toBeUndefined();
  });

  it("respects an unpin across later rewrites and edits", async () => {
    await write(RULES, "---\npinned: false\n---\nRule one.");
    expect((await write(RULES, "Rule two.")).pinned).toBe(false);
    expect((await edit(RULES, "two", "three")).pinned).toBe(false);
    expect(await prompt()).not.toContain("Rule three.");

    // Deleting the pin line in the web editor unpins too, visibly.
    await write(RULES, "---\npinned: true\n---\nRule four.");
    expect(
      (await write(RULES, "---\ntitle: R\n---\nRule four.", Platform.NEXT_API))
        .pinned,
    ).toBe(false);
    expect((await node(RULES))?.content).toBe(
      "---\npinned: false\ntitle: R\n---\nRule four.",
    );
  });
});

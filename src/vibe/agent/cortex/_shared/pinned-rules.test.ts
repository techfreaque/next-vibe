/**
 * Pinned rules (T-243): one rule decides the pin for every writer, the tool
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
import { PinBackfillRepository } from "../pin-backfill/repository";
import readEndpoint from "../read/definition";
import { cortexPinnedRulesFragment } from "../system-prompt";
import writeEndpoint from "../write/definition";
import {
  isStandingRulesPath,
  PINNED_RULES_FILE_CHARS,
  PINNED_RULES_TOTAL_CHARS,
  planPinnedRules,
  resolvePinFlags,
  withDefaultPin,
  withUnpinnedHeader,
} from "./pinned-rules";

const RULES = "/memories/context/preferences.md";
const NOTE = "/memories/projects/build.md";

describe("pin rule", () => {
  it("knows rule files by place and name, not ordinary notes", () => {
    for (const path of [
      RULES,
      "/memories/preferences.md",
      "/memories/context/constraints.md",
      "/memories/context/no-guessing-rule.md",
      "/memories/context/code_style_rules.md",
    ]) {
      expect(isStandingRulesPath(path), path).toBe(true);
    }
    for (const path of [
      NOTE,
      "/memories/roleplay-preferences.md",
      "/memories/bugs/skill-rule-regression.md",
      "/memories/protected/images/rules.md",
      "/memories/context/schedules.md",
      "/documents/context/preferences.md",
    ]) {
      expect(isStandingRulesPath(path), path).toBe(false);
    }
  });

  it("decides the pin for each kind of change", () => {
    const pin = (
      change: "rewrite" | "edit" | "restore",
      header: Record<string, boolean>,
      stored?: Record<string, boolean>,
      previousHeader: Record<string, boolean> = {},
      path = NOTE,
    ): boolean | undefined => {
      const flag = resolvePinFlags({
        path,
        header,
        previous: stored ? { stored, header: previousHeader } : null,
        change,
      })["pinned"];
      return typeof flag === "boolean" ? flag : undefined;
    };
    // New files and files saved before the rule existed.
    expect(pin("rewrite", {})).toBeUndefined();
    expect(pin("rewrite", {}, undefined, {}, RULES)).toBe(true);
    expect(pin("edit", {}, {}, {}, RULES)).toBe(true);
    // An explicit answer wins, and lasts.
    expect(pin("edit", { pinned: false }, { pinned: true }, {}, RULES)).toBe(
      false,
    );
    expect(pin("rewrite", {}, { pinned: false }, { pinned: false }, RULES)).toBe(
      false,
    );
    expect(pin("edit", {}, { pinned: true }, { pinned: true }, RULES)).toBe(
      false,
    );
    expect(pin("edit", {}, { pinned: false }, {}, RULES)).toBe(false);
    // A rewrite that forgets the pin keeps it (T-235).
    expect(pin("rewrite", {}, { pinned: true }, { pinned: true })).toBe(true);
    // Reverting the edit that added a pin removes it again.
    expect(
      pin("restore", {}, { pinned: true }, { pinned: true }),
    ).toBeUndefined();
    // Archived rule files stay out of the prompt.
    expect(pin("edit", {}, { archived: true }, {}, RULES)).toBeUndefined();
    expect(withDefaultPin(RULES, { pinned: false })).toEqual({ pinned: false });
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

  it("brings an unpinned rules file from before into the prompt on its next edit", async () => {
    // Travis's file: created without a header, then only ever edited.
    await db.insert(cortexNodes).values({
      userId: id,
      path: RULES,
      nodeType: CortexNodeType.FILE,
      content: "Always answer in metric units.",
      frontmatter: {},
    });
    expect(await prompt()).not.toContain("metric units");

    const result = await edit(RULES, "metric", "SI");
    expect(result).toMatchObject({ pinned: true, pinFits: true });
    expect(result.note).toContain("pinned: false");
    expect(await prompt()).toContain("Always answer in SI units.");
    // The text itself is untouched: line numbers stay valid.
    expect((await node(RULES))?.content).toBe("Always answer in SI units.");
  });

  it("says in the result, on read and in the prompt which lines are not loaded", async () => {
    const line = `${"r".repeat(99)}\n`;
    const result = await write(RULES, line.repeat(150));
    expect(result).toMatchObject({ pinned: true, pinFits: false });
    expect(result.note).toContain("81-150");
    expect(await prompt()).toContain(`lines 81-150 of ${RULES}`);
    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: RULES },
      user,
    });
    expect(read.success && read.data.note).toContain("81-150");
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

  it("pins a note that is renamed into a rules file", async () => {
    const to = "/memories/context/format-rules.md";
    await write("/memories/context/format.md", "Use tables.");
    const moved = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: moveEndpoint.POST,
      data: { from: "/memories/context/format.md", to },
      user,
    });
    expect(moved.success).toBe(true);
    expect((await node(to))?.frontmatter).toEqual({ pinned: true });
  });

  it("backfill: a dry run changes nothing and a second run finds nothing", async () => {
    const paths = {
      old: "/memories/context/constraints.md",
      off: "/memories/preferences.md",
      archived: "/memories/constraints.md",
    };
    const row = { userId: id, nodeType: CortexNodeType.FILE, content: "Rule." };
    await db.insert(cortexNodes).values([
      { ...row, path: paths.old, frontmatter: { priority: 65 } },
      { ...row, path: paths.off, frontmatter: { pinned: false } },
      { ...row, path: paths.archived, frontmatter: { archived: true } },
    ]);
    const logger = createEndpointLogger(false, "en-GLOBAL");
    const run = (
      dryRun: boolean,
    ): ReturnType<typeof PinBackfillRepository.run> =>
      PinBackfillRepository.run({ dryRun, userId: id }, logger, "en-GLOBAL");

    const dry = await run(true);
    expect(dry.success && dry.data).toMatchObject({ files: 1, filesPinned: 0 });
    expect((await node(paths.old))?.frontmatter).toEqual({ priority: 65 });

    const real = await run(false);
    expect(real.success && real.data.filesPinned).toBe(1);
    expect((await node(paths.old))?.frontmatter).toEqual({
      priority: 65,
      pinned: true,
    });
    expect((await node(paths.off))?.frontmatter).toEqual({ pinned: false });
    expect((await node(paths.archived))?.frontmatter).toEqual({
      archived: true,
    });
    const again = await run(false);
    expect(again.success && again.data.files).toBe(0);
  });
});

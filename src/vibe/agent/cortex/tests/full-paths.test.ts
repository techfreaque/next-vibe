/**
 * Cortex files are always named by their full path.
 *
 * Customer report 2026-12-08: models called cortex-read with bare filenames
 * ("preferences.md", "/memories/projects.md") for files that live in
 * subfolders, then needed a second call. Cause: the system-prompt tree listed
 * memory and document files by basename only. Now every listed file shows its
 * full path, and cortex-read resolves a filename that matches exactly one file
 * (saying which path it read) or lists the candidates when several match.
 *
 * Runs on a disposable user. Test descriptions are for developers.
 */

import "server-only";

import { and, eq } from "drizzle-orm";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ChatModelId, getChatModelById } from "../../ai-stream/models";
import { ToolsSetupHandler } from "../../ai-stream/repository/setup/tools-setup-handler";
import { buildSystemPrompt } from "../../ai-stream/system-prompt/builder";
import { cortexNodes } from "../db";
import editEndpoint from "../edit/definition";
import { CortexNodeType } from "../enum";
import readEndpoint from "../read/definition";
import { cortexFragment, cortexGuideFragment } from "../system-prompt";

const TEST_TIMEOUT = 60_000;

const NESTED_MEMORY = "/memories/protected/zq-preferences.md";
const NESTED_DOCUMENT = "/documents/notes/zq-plan.md";
const TWIN_A = "/memories/protected/zq-twin.md";
const TWIN_B = "/documents/notes/zq-twin.md";

/** Lines of real text (40+ characters) that occur more than once. */
function repeatedLines(parts: string[]): string[] {
  const seen = new Set<string>();
  const repeated = new Set<string>();
  for (const line of parts.join("\n").split("\n")) {
    const text = line.trim();
    if (text.length < 40) {
      continue;
    }
    (seen.has(text) ? repeated : seen).add(text);
  }
  return [...repeated];
}

describe("Cortex full paths", () => {
  let user: JwtPrivatePayloadType | undefined;

  beforeAll(async () => {
    const account = await createTestUser(
      `cortex-paths-${Date.now()}@example.com`,
    );
    expect(account.success, account.message).toBe(true);
    if (!account.success) {
      return;
    }
    user = account.data.user;
    const userId = user.id;

    const dirs = [
      "/memories",
      "/memories/protected",
      "/documents",
      "/documents/notes",
    ];
    const files = [NESTED_MEMORY, NESTED_DOCUMENT, TWIN_A, TWIN_B];
    await db.insert(cortexNodes).values([
      ...dirs.map((path) => ({
        userId,
        path,
        nodeType: CortexNodeType.DIR,
        content: null,
        size: 0,
      })),
      ...files.map((path) => ({
        userId,
        path,
        nodeType: CortexNodeType.FILE,
        content: `# Note\n\nContent of ${path}`,
        size: 32,
      })),
    ]);
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (user) {
      await deleteTestUser(user.id);
    }
  }, TEST_TIMEOUT);

  async function buildPrompt(locale: CountryLanguage): Promise<string> {
    const prompt = await cortexFragment.build({
      toolExecutionContext: rootlessToolExecutionContext(),
      user: user!,
      logger: createEndpointLogger(false, locale),
      locale,
      rootFolderId: DefaultFolderId.PRIVATE,
      subFolderId: null,
      skillId: null,
      isIncognito: false,
      isExposedFolder: false,
      subAgentDepth: 0,
      threadId: undefined,
    });
    return prompt ?? "";
  }

  it(
    "lists memory and document files by full path, never by bare name",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const prompt = await buildPrompt("en-GLOBAL");
      expect(prompt).toContain(NESTED_MEMORY);
      expect(prompt).toContain(NESTED_DOCUMENT);
      // Templates live in subfolders too.
      expect(prompt).toContain("/memories/context/projects.md");
      // No tree line names a file without its folders.
      expect(prompt).not.toMatch(/[├└]── (\[📌\] )?[\w.-]+\.md/);
    },
    TEST_TIMEOUT,
  );

  it(
    "shows the user's stored memories under the locale root",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const prompt = await buildPrompt("de-DE");
      expect(prompt).toContain("/erinnerungen/protected/zq-preferences.md");
      expect(prompt).toContain("/dokumente/notes/zq-plan.md");
    },
    TEST_TIMEOUT,
  );

  it(
    "names no cortex tool when the turn's tool set leaves out cortex-read",
    async () => {
      // Prod MwbIun (2026-12-08): a skill without cortex tools followed this
      // section, called cortex-read and was denied by the permission cascade.
      expect(user, "setup failed").toBeTruthy();
      const toolExecutionContext = rootlessToolExecutionContext();
      toolExecutionContext.availableToolsOverride = [
        { toolId: "web-search", requiresConfirmation: false },
      ];
      const params = {
        toolExecutionContext,
        user: user!,
        logger: createEndpointLogger(false, "en-GLOBAL"),
        locale: "en-GLOBAL",
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        isIncognito: false,
        isExposedFolder: false,
        subAgentDepth: 0,
        threadId: undefined,
      } satisfies Parameters<typeof cortexFragment.build>[0];
      const prompt = await cortexGuideFragment.build(params);
      expect(await cortexFragment.build(params)).toBeNull();
      expect(prompt).toContain("Cortex tools are not enabled for this skill");
      expect(prompt).not.toContain("cortex-read");
    },
    TEST_TIMEOUT,
  );

  async function read(
    path: string,
  ): ReturnType<typeof sendTestRequest<typeof readEndpoint.GET>> {
    return sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path },
      user: user!,
    });
  }

  it(
    "sends each pinned file once, in the leading prompt, and rereads it within a turn",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const rule = "Verify claims against the supplied sources.";
      const longBody = `${"A line of reference context.\n".repeat(250)}\n${rule}`;
      await db.insert(cortexNodes).values([
        {
          userId: user!.id,
          path: "/memories/long-rules.md",
          nodeType: CortexNodeType.FILE,
          content: `---\npinned: true\n---\n\n${longBody}`,
          frontmatter: { pinned: true },
        },
        {
          userId: user!.id,
          path: "/memories/archived-rules.md",
          nodeType: CortexNodeType.FILE,
          content: "Archived standing rule",
          frontmatter: { pinned: true, archived: true },
        },
        {
          userId: user!.id,
          path: "/memories/deleted-rules.md",
          nodeType: CortexNodeType.FILE,
          content: "Deleted standing rule",
          frontmatter: { pinned: true },
          isDeleted: true,
        },
      ]);
      const params = {
        toolExecutionContext: rootlessToolExecutionContext(),
        user: user!,
        logger: createEndpointLogger(false, "en-GLOBAL"),
        locale: "en-GLOBAL",
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: "uncensored-coder__deepseek",
        callMode: null,
        threadId: null,
        subAgentDepth: 0,
        toolsDisabled: true,
      } satisfies Parameters<typeof buildSystemPrompt>[0];

      const { systemPrompt, trailingSystemMessage } =
        await buildSystemPrompt(params);
      const request = `${systemPrompt}\n\n${trailingSystemMessage}`;
      expect(request.split("## Pinned Cortex rules")).toHaveLength(2);
      expect(request.split(longBody)).toHaveLength(2);
      expect(request).not.toContain("Archived standing rule");
      expect(request).not.toContain("Deleted standing rule");
      expect(request).not.toContain("pinned: true\n---");
      // Leading: compaction rewrites only the messages, and a relay forwards
      // only this part.
      expect(systemPrompt).toContain(longBody);
      const stepRefresh = await buildSystemPrompt(params, "trailing");
      expect(stepRefresh.systemPrompt).toBe("");
      expect(stepRefresh.trailingSystemMessage).not.toContain(rule);

      const bound = await buildSystemPrompt(
        { ...params, threadId: crypto.randomUUID() },
        undefined,
        true,
      );
      const tools = "\n\nTool catalog.";
      const turn = bound.bindProjectRefresh?.(tools);
      if (!turn) {
        expect.unreachable("Expected the leading prompt to be refreshable");
      }
      // Unchanged rules give the same bytes: the provider cache stays valid.
      expect(await turn.refresh(null, [])).toBe(bound.systemPrompt + tools);
      const changed = "Name every source you used.";
      await db
        .update(cortexNodes)
        .set({ content: `---\npinned: true\n---\n\n${changed}` })
        .where(
          and(
            eq(cortexNodes.userId, user!.id),
            eq(cortexNodes.path, "/memories/long-rules.md"),
          ),
        );
      const next = await turn.refresh(null, []);
      expect(next.split(changed)).toHaveLength(2);
      expect(next).not.toContain(rule);

      for (const privacy of [
        { rootFolderId: DefaultFolderId.INCOGNITO },
        { rootFolderId: DefaultFolderId.PUBLIC },
        { excludeMemories: true, toolsDisabled: false },
      ]) {
        const excluded = await buildSystemPrompt({ ...params, ...privacy });
        expect(excluded.systemPrompt).not.toContain(changed);
        expect(excluded.trailingSystemMessage).not.toContain("long-rules.md");
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "sends no block of the fixed prompt twice",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      await db.insert(cortexNodes).values(
        ["pinned-a", "pinned-b", "plain-c", "plain-d"].map((name) => ({
          userId: user!.id,
          path: `/memories/${name}.md`,
          nodeType: CortexNodeType.FILE,
          content: `# ${name}\n${name}: this sentence belongs to one file and must reach the model once.`,
          frontmatter: { pinned: name.startsWith("pinned") },
        })),
      );
      const base = {
        toolExecutionContext: rootlessToolExecutionContext(),
        user: user!,
        logger: createEndpointLogger(false, "en-GLOBAL"),
        locale: "en-GLOBAL",
        rootFolderId: DefaultFolderId.PRIVATE,
        subFolderId: null,
        skillId: null,
        callMode: null,
        threadId: crypto.randomUUID(),
        subAgentDepth: 0,
      } satisfies Parameters<typeof buildSystemPrompt>[0];
      for (const variant of [
        {},
        { skillId: "hermes__hacker" },
        { skillId: "uncensored-coder__deepseek" },
        { callMode: true },
        { headless: true, subAgentDepth: 1 },
        { rootFolderId: DefaultFolderId.SHARED },
        { rootFolderId: DefaultFolderId.PUBLIC },
        { rootFolderId: DefaultFolderId.INCOGNITO },
        { toolsDisabled: true },
      ]) {
        const prompt = await buildSystemPrompt({ ...base, ...variant });
        const { tools, systemPrompt } =
          await ToolsSetupHandler.setupStreamingTools({
            modelConfig: getChatModelById(ChatModelId.GLM_5_3_UNCENSORED),
            pinnedTools: null,
            availableTools: null,
            confirmationOverrides: null,
            rootFolderId: base.rootFolderId,
            user: base.user,
            locale: base.locale,
            logger: base.logger,
            systemPrompt: prompt.systemPrompt,
            toolConfirmationResults: [],
            toolExecutionContext: rootlessToolExecutionContext(),
          });
        expect(Object.keys(tools ?? {}).length).toBeGreaterThan(0);
        expect(
          repeatedLines([
            systemPrompt,
            prompt.trailingSystemMessage,
            ...Object.values(tools ?? {}).flatMap(({ description }) =>
              typeof description === "string" ? [description] : [],
            ),
          ]),
          JSON.stringify(variant),
        ).toEqual([]);
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "resolves a bare filename that matches exactly one file",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const res = await read("zq-preferences.md");
      expect(res.success, res.success ? "" : res.message).toBe(true);
      if (!res.success) {
        return;
      }
      expect(res.data.responsePath).toBe(NESTED_MEMORY);
      expect(res.data.content).toContain(`Content of ${NESTED_MEMORY}`);
      expect(res.data.note).toContain(NESTED_MEMORY);
      expect(res.data.note).toContain("/zq-preferences.md");
    },
    TEST_TIMEOUT,
  );

  it(
    "resolves a name read straight under the mount, including templates",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const doc = await read("/documents/zq-plan.md");
      expect(doc.success).toBe(true);
      if (doc.success) {
        expect(doc.data.responsePath).toBe(NESTED_DOCUMENT);
      }
      // The prod miss: /memories/projects.md for the template in context/.
      const template = await read("/memories/projects.md");
      expect(template.success).toBe(true);
      if (template.success) {
        expect(template.data.responsePath).toBe(
          "/memories/context/projects.md",
        );
        expect(template.data.note).toContain("/memories/context/projects.md");
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "refuses an ambiguous filename and lists every candidate",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const res = await read("zq-twin.md");
      expect(res.success).toBe(false);
      if (res.success) {
        return;
      }
      expect(res.message).toContain(TWIN_A);
      expect(res.message).toContain(TWIN_B);
    },
    TEST_TIMEOUT,
  );

  it(
    "does not pick a file for a wrong deeper folder, but names it",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const res = await read("/memories/other/zq-preferences.md");
      expect(res.success).toBe(false);
      if (res.success) {
        return;
      }
      expect(res.message).toContain(NESTED_MEMORY);
    },
    TEST_TIMEOUT,
  );

  it(
    "keeps the plain not-found when no file has that name",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const res = await read("zq-missing-anywhere.md");
      expect(res.success).toBe(false);
      if (res.success) {
        return;
      }
      expect(res.message).not.toContain("/memories/");
    },
    TEST_TIMEOUT,
  );
  async function edit(
    path: string,
    find: string,
    replace: string,
  ): ReturnType<typeof sendTestRequest> {
    return sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: editEndpoint.PATCH,
      data: { path, find, replace },
      user: user!,
    });
  }

  it(
    "edits the one file a bare filename names and returns its full path",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const res = await edit("zq-plan.md", "Content of", "Edited content of");
      expect(res.success, res.success ? "" : res.message).toBe(true);
      if (res.success) {
        expect(res.data.responsePath).toBe(NESTED_DOCUMENT);
      }
      const after = await read(NESTED_DOCUMENT);
      expect(after.success).toBe(true);
      if (after.success) {
        expect(after.data.content).toContain("Edited content of");
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "edits a template the user never wrote, named straight under the mount",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const before = await read("/memories/context/projects.md");
      expect(before.success).toBe(true);
      if (!before.success) {
        return;
      }
      const bodyLine = before.data.content
        .split("\n")
        .find((line) => line.startsWith("<!--"));
      expect(bodyLine).toBeDefined();
      if (bodyLine === undefined) {
        return;
      }
      const replacement = `${bodyLine} (zq edited)`;
      const res = await edit("/memories/projects.md", bodyLine, replacement);
      expect(res.success, res.success ? "" : res.message).toBe(true);
      if (res.success) {
        expect(res.data.responsePath).toBe("/memories/context/projects.md");
      }
      const after = await read("/memories/context/projects.md");
      expect(after.success).toBe(true);
      if (after.success) {
        expect(after.data.content).toBe(
          before.data.content.replace(bodyLine, replacement),
        );
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "refuses an ambiguous filename on edit and lists every candidate",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const res = await edit("zq-twin.md", "Content of", "x");
      expect(res.success).toBe(false);
      if (res.success) {
        return;
      }
      expect(res.message).toContain(TWIN_A);
      expect(res.message).toContain(TWIN_B);
    },
    TEST_TIMEOUT,
  );

  it(
    "resolves case-insensitive, underscore, and extensionless .md names on read and edit",
    async () => {
      expect(user, "setup failed").toBeTruthy();
      const readRes = await read("/memories/protected/ZQ_PREFERENCES");
      expect(readRes.success, readRes.success ? "" : readRes.message).toBe(
        true,
      );
      if (readRes.success) {
        expect(readRes.data.responsePath).toBe(NESTED_MEMORY);
      }
      const templateRes = await read("projects");
      expect(
        templateRes.success,
        templateRes.success ? "" : templateRes.message,
      ).toBe(true);
      if (templateRes.success) {
        expect(templateRes.data.responsePath).toBe(
          "/memories/context/projects.md",
        );
      }
      const editRes = await edit(
        "/documents/notes/ZQ_PLAN",
        "Edited content of",
        "Leniently edited content of",
      );
      expect(editRes.success, editRes.success ? "" : editRes.message).toBe(
        true,
      );
      if (editRes.success) {
        expect(editRes.data.responsePath).toBe(NESTED_DOCUMENT);
      }
    },
    TEST_TIMEOUT,
  );
});

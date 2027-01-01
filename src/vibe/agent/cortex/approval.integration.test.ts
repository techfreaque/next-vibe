/**
 * Asking before a change.
 *
 * T-256: the approval card shows what an approval does. The preview and the
 * change that follows must say the same, and the preview changes nothing.
 *
 * T-258: every tool that changes files gets that card. The tests name every
 * such tool, so a new one that is not listed here fails.
 */
import "server-only";

import { Glob } from "bun";
import { and, eq } from "drizzle-orm";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  type ResponseType,
} from "next-vibe/core/route/response.schema";
import type { WidgetData } from "next-vibe/core/utils/json";
import { db } from "next-vibe/database";
import {
  CallbackMode,
  type CallbackModeValue,
} from "next-vibe/execute-tool/constants";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { Platform } from "next-vibe/platforms/platforms";
import { RemoteConnectionRepository } from "next-vibe/remote-connection/repository";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { ContactSubject } from "@/contact/enum";
import { pathToAliasMap } from "@/generated/endpoints/alias-map";

import { chatThreads } from "../chat/db";
import { cortexNodeRevisions, cortexNodes } from "./db";
import deleteEndpoint from "./delete/definition";
import dreamEndpoint from "./dream/definition";
import dreamLineEndpoint from "./dream/line/definition";
import editEndpoint from "./edit/definition";
import { CortexProtectionMode } from "./enum";
import moveEndpoint from "./move/definition";
import previewEndpoint, {
  type CortexPreviewRequestOutput,
  type CortexPreviewResponseOutput,
} from "./preview/definition";
import trashEndpoint from "./revisions/trash/definition";
import writeEndpoint, {
  type CortexWriteResponseOutput,
} from "./write/definition";
import uploadEndpoint from "./write/upload/definition";

const FOLDER = "/documents/preview";
const FILE = `${FOLDER}/plan.md`;
const TEXT = "# Plan\n\nStart: May\nBudget: 100\n";
let user: JwtPrivatePayloadType;

const write = (
  path: string,
  content: string,
): Promise<ResponseType<CortexWriteResponseOutput>> =>
  sendTestRequest({
    endpoint: writeEndpoint.POST,
    data: { path, content, createParents: true },
    user,
    toolExecutionContext: undefined,
  });

const inChat = (
  more: Partial<ToolExecutionContext> = {},
): ToolExecutionContext => ({
  ...makeHeadlessContext(undefined, undefined, "UTC"),
  headless: false,
  rootFolderId: DefaultFolderId.PRIVATE,
  ...more,
});

const refusal = (
  result: ResponseType<{ result?: WidgetData }>,
): ErrorResponseType =>
  result.success ? expect.unreachable(JSON.stringify(result.data)) : result;

const waits = (toolName: string): { result: WidgetData } => ({
  result: { status: "waiting_for_confirmation", toolName },
});

const preview = async (
  data: CortexPreviewRequestOutput,
): Promise<CortexPreviewResponseOutput> => {
  const result = await sendTestRequest({
    endpoint: previewEndpoint.POST,
    data,
    user,
    platform: Platform.NEXT_API,
    toolExecutionContext: undefined,
  });
  expect(result.success, result.message).toBe(true);
  if (!result.success) {
    return expect.unreachable();
  }
  return result.data;
};

describe("cortex preview", () => {
  beforeAll(async () => {
    const account = await createTestUser(
      `cortex-preview-${Date.now()}@example.com`,
    );
    if (!account.success) {
      expect.unreachable(account.message);
    }
    user = account.data.user;
    for (const path of [FILE, `${FOLDER}/a.md`, `${FOLDER}/sub/b.md`]) {
      const saved = await write(path, TEXT);
      expect(saved.success, saved.message).toBe(true);
    }
  }, 60_000);

  afterAll(async () => {
    await deleteTestUser(user.id);
  });

  it("shows an edit exactly as the save then does it", async () => {
    const edit = { path: FILE, find: "Start: May", replace: "Start: June" };
    const shown = await preview({ change: "edit", ...edit });
    expect(shown.problem).toBeNull();
    expect(shown.diff?.hunks[0]?.lines).toContain("-Start: May");
    expect(shown.diff?.hunks[0]?.lines).toContain("+Start: June");
    // Nothing was saved: the same preview again.
    expect(await preview({ change: "edit", ...edit })).toEqual(shown);

    const saved = await sendTestRequest({
      endpoint: editEndpoint.PATCH,
      data: edit,
      user,
      toolExecutionContext: undefined,
    });
    expect(saved.success && saved.data.diff).toEqual(shown.diff);
  });

  it("follows a bare file name like the edit does", async () => {
    const shown = await preview({
      change: "edit",
      path: "plan.md",
      find: "# Plan",
      replace: "# New plan",
    });
    expect(shown.responsePath).toBe(FILE);
    expect(shown.diff?.added).toBe(1);
  });

  it("says when approving would change nothing", async () => {
    const edit = { change: "edit", find: "not there", replace: "x" } as const;
    expect((await preview({ ...edit, path: FILE })).problem).toBe("noMatch");
    expect((await preview({ ...edit, path: `${FOLDER}/no.md` })).problem).toBe(
      "missing",
    );
    // The text is there twice: the save refuses it too, unless all are meant.
    const twice = { ...edit, path: FILE, find: "a" };
    expect((await preview(twice)).problem).toBe("notUnique");
    expect((await preview({ ...twice, replaceAll: true })).problem).toBeNull();
    expect((await preview({ change: "delete", path: FOLDER })).problem).toBe(
      "needsRecursive",
    );
    expect(
      (await preview({ change: "move", path: FILE, to: `${FOLDER}/a.md` }))
        .problem,
    ).toBe("targetTaken");
  });

  it("never shows the files here for a change made elsewhere", async () => {
    const edit = {
      change: "edit",
      path: FILE,
      find: "Budget",
      replace: "Cost",
    } as const;
    const here = await RemoteConnectionRepository.getLocalInstanceId(user.id);
    expect((await preview({ ...edit, instanceId: here })).problem).toBeNull();
    const elsewhere = { problem: "unreachable", diff: null, files: [] };
    expect(await preview({ ...edit, instanceId: "cellar" })).toMatchObject({
      ...elsewhere,
      responseInstance: "cellar",
    });

    const [chat] = await db
      .insert(chatThreads)
      .values({
        userId: user.id,
        leadId: user.leadId,
        title: "Preview",
        rootFolderId: DefaultFolderId.PRIVATE,
        loopInstanceId: "cellar",
      })
      .returning({ id: chatThreads.id });
    expect(await preview({ ...edit, threadId: chat?.id })).toMatchObject(
      elsewhere,
    );
  });

  it("compares a write with the file it replaces", async () => {
    const over = await preview({
      change: "write",
      path: `${FOLDER}/a.md`,
      content: TEXT.replace("100", "200"),
    });
    expect(over).toMatchObject({
      isNew: false,
      diff: { added: 1, removed: 1 },
    });
    const fresh = await preview({
      change: "write",
      path: `${FOLDER}/new.md`,
      content: TEXT,
    });
    expect(fresh).toMatchObject({ isNew: true, diff: { removed: 0 } });
  });

  it("names every file a move or a delete takes along", async () => {
    const moved = await preview({
      change: "move",
      path: FOLDER,
      to: "/documents/preview-new",
    });
    expect(moved.files).toEqual([`${FOLDER}/a.md`, FILE, `${FOLDER}/sub/b.md`]);
    const move = await sendTestRequest({
      endpoint: moveEndpoint.POST,
      data: { from: `${FOLDER}/sub`, to: `${FOLDER}/other` },
      user,
      toolExecutionContext: undefined,
    });
    expect(move.success, move.message).toBe(true);

    const doomed = await preview({
      change: "delete",
      path: FOLDER,
      recursive: true,
    });
    expect(doomed.fileCount).toBe(3);
    const gone = await sendTestRequest({
      endpoint: deleteEndpoint.DELETE,
      data: { path: FOLDER, recursive: true },
      user,
      toolExecutionContext: undefined,
    });
    expect(gone.success, gone.message).toBe(true);
    expect((await preview({ change: "delete", path: FOLDER })).problem).toBe(
      "alreadyDeleted",
    );
  });
});

describe("every change to a file that asks first gets the card", () => {
  const ASKS = "/documents/asks";
  const RULE = "/memories/asks-rule.md";
  const PLAN = `${ASKS}/asks-plan.md`;
  let owner: JwtPrivatePayloadType;
  let version = "";
  let request = "";

  interface Case {
    input: () => Record<string, WidgetData>;
    /** False: approving it needs a stored picture or the network. */
    approve?: false;
    /** It answers with the files it left as they are. */
    leavesLocked?: true;
  }
  const CHANGING: Record<string, Case> = {
    // First: it takes back the last change to the plan.
    "cortex-undo": { input: () => ({ changeId: request }), leavesLocked: true },
    // Keeps the line the edit after it looks for.
    "cortex-write": {
      input: () => ({ path: PLAN, content: "# New plan\n\nStart: May\n" }),
    },
    "cortex-edit": {
      input: () => ({ path: PLAN, find: "Start: May", replace: "Start: June" }),
    },
    "cortex-pin": { input: () => ({ path: RULE, pinned: true }) },
    "cortex-mkdir": { input: () => ({ path: `${ASKS}/new-folder` }) },
    "cortex-revert": { input: () => ({ revisionId: version, force: true }) },
    "cortex-restore": {
      input: () => ({ revisionId: version, beforeChange: false }),
    },
    "cortex-save-media": {
      input: () => ({ source: "/gens/none.png", path: `${ASKS}/pic.md` }),
      approve: false,
    },
    "cortex-move": {
      input: () => ({ from: PLAN, to: "/documents/elsewhere.md" }),
    },
    "cortex-delete": { input: () => ({ path: ASKS, recursive: true }) },
    "fetch-url-content": {
      input: () => ({ url: "https://example.com/a.csv", saveTo: `${ASKS}/` }),
      approve: false,
    },
  };
  /** They change no file, or, like protection, only ever add to its safety. */
  const NEVER_ASKS = [
    "cortex-audit",
    "cortex-exec",
    "cortex-exists",
    "cortex-preview",
    "cortex-propose",
    "cortex-protect",
    "cortex-search-clean-up",
    "cortex-embed-backfill",
    // Marks old chat messages, for an admin. It asks by its role, not by a file.
    "cortex-run-order-marks",
  ];
  /** They change files, but no model can call them: a person or a task does. */
  const CLOSED_TO_AI = {
    "cortex-dream-line": dreamLineEndpoint.POST,
    "cortex-dream-run": dreamEndpoint.POST,
    "cortex-trash-delete": trashEndpoint.DELETE,
    vibe_agent_cortex_write_upload_POST: uploadEndpoint.POST,
  };
  /** Everything outside src/vibe/agent/cortex that changes files. */
  const OTHER_WRITERS = [
    // A step of a longer run: it reports the file it could not save.
    "src/vibe/agent/tools/run-code/cortex-mount.ts",
    "src/vibe/agent/tools/fetch-url-content/save-file.ts",
    "src/social/x/repository.ts",
    // The run itself, never a tool call.
    "src/vibe/agent/ai-stream/repository/compacting/notice.ts",
    "src/vibe/agent/chat/folders/subfolders/[subFolderId]/project/import/repository.ts",
    "src/vibe/agent/chat/folders/subfolders/[subFolderId]/project/repository.ts",
  ];

  const call = async (
    toolName: string,
    context: ToolExecutionContext,
    callbackMode?: CallbackModeValue,
    input = CHANGING[toolName]?.input() ?? {},
  ): Promise<ResponseType<{ result?: WidgetData }>> =>
    await RouteExecuteRepository.execute(
      { toolName, input, callbackMode: callbackMode ?? CallbackMode.WAIT },
      owner,
      defaultLocale,
      createEndpointLogger(false, defaultLocale),
      aiTranslation.scopedT(defaultLocale).t,
      context,
      Platform.AI,
    );

  const files = async (): Promise<(typeof cortexNodes.$inferSelect)[]> =>
    await db
      .select()
      .from(cortexNodes)
      .where(eq(cortexNodes.userId, owner.id))
      .orderBy(cortexNodes.path);

  const protect = async (
    mode:
      | typeof CortexProtectionMode.CONFIRM
      | typeof CortexProtectionMode.BLOCK,
  ): Promise<void> => {
    for (const path of [ASKS, RULE]) {
      await db
        .update(cortexNodes)
        .set({ protectionMode: mode })
        .where(
          and(eq(cortexNodes.userId, owner.id), eq(cortexNodes.path, path)),
        );
    }
  };

  beforeAll(async () => {
    const account = await createTestUser(
      `cortex-approval-${Date.now()}@example.com`,
    );
    if (!account.success) {
      expect.unreachable(account.message);
    }
    owner = account.data.user;
    for (const [path, content] of [
      [PLAN, "# Plan\n\nStart: April\n"],
      [PLAN, "# Plan\n\nStart: May\n"],
      [RULE, "Answer briefly.\n"],
    ] as const) {
      const saved = await sendTestRequest({
        endpoint: writeEndpoint.POST,
        data: { path, content, createParents: true },
        user: owner,
        toolExecutionContext: undefined,
      });
      expect(saved.success, saved.message).toBe(true);
    }
    const [changed] = await db
      .select({
        id: cortexNodeRevisions.id,
        changeSetId: cortexNodeRevisions.changeSetId,
      })
      .from(cortexNodeRevisions)
      .where(
        and(
          eq(cortexNodeRevisions.userId, owner.id),
          eq(cortexNodeRevisions.path, PLAN),
          eq(cortexNodeRevisions.beforeContent, "# Plan\n\nStart: April\n"),
        ),
      );
    version = changed?.id ?? "";
    request = changed?.changeSetId ?? version;
    expect(version).not.toBe("");
    await protect(CortexProtectionMode.CONFIRM);
  }, 60_000);

  afterAll(async () => {
    await deleteTestUser(owner.id);
  });

  it("knows every tool and every writer", async () => {
    for (const [tool, endpoint] of Object.entries(CLOSED_TO_AI)) {
      expect(
        permissionsRegistry.validateEndpointAccess(endpoint, owner, Platform.AI)
          .allowed,
        tool,
      ).toBe(false);
    }

    const tools = Object.entries(pathToAliasMap)
      .filter(([path]) => path.startsWith("vibe_agent_cortex_"))
      .filter(([path]) => !path.endsWith("_GET"))
      .map(([, alias]) => alias);
    expect([...new Set(tools)].toSorted()).toEqual(
      [
        ...Object.keys(CHANGING).filter((tool) => tool.startsWith("cortex-")),
        ...NEVER_ASKS,
        ...Object.keys(CLOSED_TO_AI),
      ].toSorted(),
    );

    const writers: string[] = [];
    for await (const path of new Glob("src/**/*.{ts,tsx}").scan(".")) {
      if (
        !path.startsWith("src/vibe/agent/cortex/") &&
        !/\.(?:test|spec)\.tsx?$/.test(path) &&
        /\b(?:commitCortex|saveWorkspaceFile|Cortex(?:Write|Edit|Move|Delete|Mkdir|Pin|SaveMedia|Revert)Repository\.\w+)\(/.test(
          await Bun.file(path).text(),
        )
      ) {
        writers.push(path);
      }
    }
    expect(writers.toSorted()).toEqual(OTHER_WRITERS.toSorted());
  }, 60_000);

  for (const tool of Object.keys(CHANGING)) {
    it(`${tool} waits for the user and changes nothing`, async () => {
      const before = await files();
      const context = inChat();
      const asked = await call(tool, context);
      expect(asked.success && asked.data).toEqual(waits(tool));
      expect(context.stepHasToolsAwaitingConfirmation).toBe(true);
      // In the background it must not start either.
      const later = await call(tool, inChat(), CallbackMode.DETACH);
      expect(later.success && later.data).toEqual(waits(tool));
      expect(await files()).toEqual(before);
    }, 30_000);

    it(`${tool} says what to do when nobody can be asked`, async () => {
      const before = await files();
      const refused = refusal(await call(tool, inChat({ headless: true })));
      expect(refused.errorType).toEqual(ErrorResponseTypes.APPROVAL_REQUIRED);
      expect(refused.message).toContain("Nothing was changed");
      expect(refused.message).toContain("nobody can be asked");
      expect(await files()).toEqual(before);
    }, 30_000);
  }

  it("never asks about a pin that would be refused anyway", async () => {
    const refused = refusal(
      await call("cortex-pin", inChat(), undefined, {
        path: PLAN,
        pinned: true,
      }),
    );
    expect(refused.errorType).toEqual(ErrorResponseTypes.VALIDATION_ERROR);
  });

  it("asks when a chat goes on after a background task", async () => {
    const goesOn = { headless: true, isRevival: true } as const;
    const asked = await call("cortex-pin", inChat(goesOn));
    expect(asked.success && asked.data).toEqual(waits("cortex-pin"));
    const automatic = refusal(
      await call(
        "cortex-pin",
        inChat({ ...goesOn, rootFolderId: DefaultFolderId.BACKGROUND }),
      ),
    );
    expect(automatic.message).toContain("nobody can be asked");
  });

  it("asks when only the change itself finds the file", async () => {
    // A bare file name: the path is known once the edit looks for it.
    const asked = await call("cortex-edit", inChat(), undefined, {
      path: "asks-plan.md",
      find: "Start: May",
      replace: "Start: June",
    });
    expect(asked.success && asked.data).toEqual(waits("cortex-edit"));
  });

  it("asks for a tool with its own question also in the background", async () => {
    const asked = await call("contact-form", inChat(), CallbackMode.DETACH, {
      name: "Alex",
      email: "alex@example.com",
      subject: ContactSubject.HELP_SUPPORT,
      message: "A question about my files.",
    });
    expect(asked.success && asked.data).toEqual(waits("contact-form"));
  });

  it("asks here when a connected instance wants the approval", async () => {
    const { ExecuteToolGuards } =
      await import("next-vibe/execute-tool/repository/guards");
    const { needsApproval } =
      await import("next-vibe/execute-tool/needs-approval");
    const answer = needsApproval(
      aiTranslation
        .scopedT(defaultLocale)
        .t("executeTool.post.errors.unknown.title"),
      "test",
    );
    const asked = await ExecuteToolGuards.askOrRefuse({
      ctx: {
        toolName: "cortex-pin",
        user: owner,
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        t: aiTranslation.scopedT(defaultLocale).t,
        toolExecutionContext: inChat(),
        platform: Platform.AI,
      },
      input: { path: RULE, pinned: true },
      // As it comes off the wire: only the message and the type are left.
      refusal: { ...answer },
    });
    expect(asked.success).toBe(true);
  });

  it("makes the change once the user approved it", async () => {
    for (const [tool, { approve }] of Object.entries(CHANGING)) {
      if (approve === false) {
        continue;
      }
      const before = await files();
      const done = await call(tool, inChat({ isConfirmedReExecution: true }));
      expect(done.success, `${tool}: ${done.message}`).toBe(true);
      expect(await files(), tool).not.toEqual(before);
      if (tool === "cortex-move") {
        const back = await call(
          tool,
          inChat({ isConfirmedReExecution: true }),
          undefined,
          { from: "/documents/elsewhere.md", to: PLAN },
        );
        expect(back.success, back.message).toBe(true);
      }
    }
  }, 60_000);

  it("never offers an approval for a locked file", async () => {
    const saved = await sendTestRequest({
      endpoint: writeEndpoint.POST,
      data: { path: PLAN, content: "again", createParents: true },
      user: owner,
      toolExecutionContext: undefined,
    });
    expect(saved.success, saved.message).toBe(true);
    await protect(CortexProtectionMode.BLOCK);
    for (const [tool, { leavesLocked }] of Object.entries(CHANGING)) {
      if (leavesLocked) {
        continue;
      }
      for (const confirmed of [false, true]) {
        const refused = refusal(
          await call(tool, inChat({ isConfirmedReExecution: confirmed })),
        );
        expect(refused.errorType, tool).toEqual(ErrorResponseTypes.FORBIDDEN);
        expect(refused.message, tool).toContain("is locked");
      }
    }
  }, 60_000);
});

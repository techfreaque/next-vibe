/** Which folder a turn gets from its run, chat and favorite. */

import "server-only";

import { mkdirSync, realpathSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, fail } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";

import { sshEnv } from "@/ssh/env";

import { chatThreads } from "../../../../chat/db";
import { ModelSelectionType } from "../../../../skills/enum";
import { chatFavorites } from "../../../../skills/favorites/db";
import { ChatMessageRole } from "../../../../chat/enum";
import { ChatModelId } from "../../../models";
import { AiStreamRepository } from "../../../repository";
import * as setup from "../../../repository/setup/setup";
import { scopedTranslation as streamTranslation } from "../../../stream/i18n";
import { projectFolderOf, resolveTurnRunOptions } from "../options/resolve";
import type { NativeRunOptions } from "../options/schema";

const root = join(process.cwd(), ".tmp", "project-folder-turn");
for (const name of ["chat", "favorite", "run"]) {
  mkdirSync(join(root, name), { recursive: true });
}
const base = realpathSync(root);
const model = ChatModelId.CLAUDE_SONNET_4_5;
let admin: JwtPrivatePayloadType;
let chatId: string;
let favoriteId: string;

interface Turn {
  runOptions?: NativeRunOptions;
  threadId?: string;
  favorite?: string;
  rootFolderId?: DefaultFolderId;
  interactive?: boolean;
  isIncognito?: boolean;
  isRelayed?: boolean;
  user?: JwtPrivatePayloadType;
  parentThreadId?: string;
  turnModel?: ChatModelId;
}

const resolve = ({
  runOptions,
  threadId = crypto.randomUUID(),
  favorite,
  rootFolderId = DefaultFolderId.BACKGROUND,
  interactive = false,
  isIncognito = false,
  isRelayed = false,
  user = admin,
  parentThreadId,
  turnModel = model,
}: Turn): ReturnType<typeof resolveTurnRunOptions> =>
  resolveTurnRunOptions({
    model: turnModel,
    slot: {
      user,
      favoriteIdOverride: favorite,
      clientFavorite: undefined,
      threadId,
      isIncognito,
      hasHistory: false,
      interactive,
      skill: "vibe-coder",
      model: turnModel,
      logger: createEndpointLogger(false, defaultLocale),
    },
    isRelayed,
    rootFolderId,
    parentThreadId,
    runOptions,
    locale: defaultLocale,
  });

describe("the folder of a turn", () => {
  beforeAll(async () => {
    admin = await resolveTestAdminUser();
    chatId = crypto.randomUUID();
    await db.insert(chatThreads).values({
      id: chatId,
      userId: admin.id,
      rootFolderId: DefaultFolderId.PRIVATE,
      title: "project folder",
      nativeOptions: { cwd: join(base, "chat"), sandbox: "read-only" },
    });
    const [favorite] = await db
      .insert(chatFavorites)
      .values({
        userId: admin.id,
        slug: `folder-${chatId.slice(0, 8)}`,
        skillId: "vibe-coder",
        position: 0,
        modelSelection: {
          selectionType: ModelSelectionType.MANUAL,
          manualModelId: model,
        },
        nativeOptions: {
          cwd: join(base, "favorite"),
          sandbox: "danger-full-access",
        },
      })
      .returning({ id: chatFavorites.id });
    favoriteId = favorite?.id ?? "";
  });
  afterAll(async () => {
    await db.delete(chatThreads).where(eq(chatThreads.id, chatId));
    await db.delete(chatFavorites).where(eq(chatFavorites.id, favoriteId));
  });

  it("comes from the run first, and the chat remembers it", async () => {
    const cwd = join(base, "run");
    expect(await resolve({ runOptions: { cwd } })).toMatchObject({
      success: true,
      data: {
        folder: { path: cwd, sandbox: "workspace-write" },
        threadOptions: { cwd },
      },
    });
    expect(
      await resolve({ runOptions: { cwd }, threadId: chatId }),
    ).toMatchObject({ data: { folder: { path: cwd, sandbox: "read-only" } } });
  });

  it("comes from the chat, also for the admin's own next message", async () => {
    for (const interactive of [true, false]) {
      expect(
        await resolve({
          threadId: chatId,
          interactive,
          rootFolderId: DefaultFolderId.PRIVATE,
        }),
      ).toMatchObject({
        success: true,
        data: {
          folder: { path: join(base, "chat"), sandbox: "read-only" },
          threadOptions: null,
        },
      });
    }
  });

  it("comes from the favorite, with the access it names", async () => {
    expect(await resolve({ favorite: favoriteId })).toMatchObject({
      data: {
        folder: {
          path: join(base, "favorite"),
          sandbox: "danger-full-access",
        },
      },
    });
  });

  it("is not there when nobody chose one", async () => {
    // The favorite above fits this run by skill and model, but nobody named it.
    expect(await resolve({})).toMatchObject({ success: true, data: null });
    expect(await resolve({ runOptions: { effort: "high" } })).toEqual(
      expect.objectContaining({
        data: { effort: "high", threadOptions: { effort: "high" } },
      }),
    );
    expect(await resolve({ runOptions: { sandbox: "read-only" } })).toMatchObject(
      { success: false, message: expect.stringContaining("cwd") },
    );
    expect(
      await resolve({ runOptions: { cwd: join(homedir(), ".ssh") } }),
    ).toMatchObject({ success: false });
  });

  it("is refused where the installation keeps its own computer closed", async () => {
    sshEnv.SSH_LOCAL_MACHINE = false;
    try {
      expect(
        await resolve({ runOptions: { cwd: join(base, "run") } }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
        message: expect.stringContaining("SSH_LOCAL_MACHINE"),
      });
    } finally {
      sshEnv.SSH_LOCAL_MACHINE = undefined;
    }
  });

  it("is refused where others are, also when the chat remembers it", async () => {
    const places: Turn[] = [
      { user: { ...admin, roles: [UserPermissionRole.CUSTOMER] } },
      { rootFolderId: DefaultFolderId.PUBLIC },
      { rootFolderId: DefaultFolderId.INCOGNITO, isIncognito: true },
      { rootFolderId: DefaultFolderId.REMOTE },
      { isRelayed: true },
    ];
    for (const place of places) {
      expect(
        await resolve({ ...place, runOptions: { cwd: join(base, "run") } }),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
      // An incognito chat stores nothing it could remember.
      expect(await resolve({ ...place, threadId: chatId })).toMatchObject(
        place.isIncognito
          ? { success: true, data: null }
          : {
              success: false,
              errorType: ErrorResponseTypes.FORBIDDEN,
              message: expect.stringContaining(join(base, "chat")),
            },
      );
      expect(await resolve(place)).toMatchObject({ success: true, data: null });
    }
  });

  describe.each([
    model,
    ChatModelId.NATIVE_CODEX_SOL,
    ChatModelId.NATIVE_CLAUDE_HAIKU,
  ])("where a public chat shows it, on %s", (turnModel) => {
    let publicId: string;
    let helperId: string;
    beforeAll(async () => {
      publicId = crypto.randomUUID();
      helperId = crypto.randomUUID();
      await db.insert(chatThreads).values({
        id: publicId,
        userId: admin.id,
        rootFolderId: DefaultFolderId.PUBLIC,
        title: "public",
        nativeOptions: {
          cwd: join(base, "chat"),
          sandbox: "danger-full-access",
        },
      });
      await db.insert(chatThreads).values({
        id: helperId,
        userId: admin.id,
        rootFolderId: DefaultFolderId.BACKGROUND,
        parentThreadId: publicId,
        title: "its helper",
      });
    });
    afterAll(async () => {
      await db.delete(chatThreads).where(eq(chatThreads.id, helperId));
      await db.delete(chatThreads).where(eq(chatThreads.id, publicId));
    });

    const places = (): Turn[] => [
      { rootFolderId: DefaultFolderId.PUBLIC },
      // A helper that starts, its next turn, and the helper of a helper.
      { parentThreadId: publicId },
      { threadId: helperId },
      { parentThreadId: helperId },
      { rootFolderId: DefaultFolderId.PRIVATE, parentThreadId: publicId },
    ];

    it("is refused when the run names it", async () => {
      for (const place of places()) {
        for (const runOptions of [
          { cwd: join(base, "run") },
          { sandbox: "danger-full-access" },
        ] as const) {
          expect(
            await resolve({ ...place, turnModel, runOptions }),
          ).toMatchObject({
            success: false,
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
      }
    });

    it("stops a chat that remembers it", async () => {
      for (const interactive of [true, false]) {
        expect(
          await resolve({
            turnModel,
            interactive,
            threadId: publicId,
            rootFolderId: DefaultFolderId.PUBLIC,
          }),
        ).toMatchObject({
          success: false,
          errorType: ErrorResponseTypes.FORBIDDEN,
          message: expect.stringContaining(join(base, "chat")),
        });
      }
    });

    it("does not come from a favorite", async () => {
      for (const place of places()) {
        expect(
          await resolve({ ...place, turnModel, favorite: favoriteId }),
        ).toMatchObject({ success: true, data: null });
      }
    });

    it("leaves the effort alone", async () => {
      const turn = await resolve({
        turnModel,
        rootFolderId: DefaultFolderId.PUBLIC,
        favorite: favoriteId,
        runOptions: { effort: "high" },
      });
      expect(turn).toMatchObject({
        success: true,
        data: { threadOptions: { effort: "high" } },
      });
      expect(projectFolderOf(turn.success ? turn.data : null)).toBeUndefined();
    });

    it("stays in the admin's own chats", async () => {
      const turn = await resolve({ turnModel, favorite: favoriteId });
      expect(projectFolderOf(turn.success ? turn.data : null)).toEqual({
        path: join(base, "favorite"),
        sandbox: "danger-full-access",
      });
    });
  });

  it("stops a relayed turn, also the admin's own and one with a favorite", async () => {
    for (const turn of [
      { threadId: chatId, interactive: true },
      { favorite: favoriteId },
    ]) {
      expect(await resolve({ ...turn, isRelayed: true })).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
  });
});

describe("the folder a turn hands to its vibe tools", () => {
  const handedTo = async (
    turnModel: ChatModelId,
    nativeOptions?: NativeRunOptions,
  ): Promise<Parameters<typeof setup.setupAiStream>[0]["projectFolder"]> => {
    const { t } = streamTranslation.scopedT(defaultLocale);
    const stopped = spyOn(setup, "setupAiStream").mockResolvedValue(
      fail({
        message: t("info.taskWatchdog"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
    );
    try {
      await AiStreamRepository.createAiStream({
        awaitResult: true,
        locale: defaultLocale,
        logger: createEndpointLogger(false, defaultLocale),
        user: admin,
        request: undefined,
        t,
        subAgentDepth: 0,
        skipUncensoredConsentGate: true,
        nativeOptions,
        data: {
          operation: "send",
          rootFolderId: DefaultFolderId.BACKGROUND,
          threadId: crypto.randomUUID(),
          userMessageId: crypto.randomUUID(),
          parentMessageId: null,
          content: "Work",
          role: ChatMessageRole.USER,
          model: turnModel,
          skill: "thea",
          favoriteConfig: null,
          toolConfirmations: null,
          messageHistory: [],
          voiceMode: { enabled: false },
          audioInput: { file: null },
          resumeToken: null,
          timezone: "UTC",
          attachments: null,
          executionContext: { mode: "local" },
        },
      });
      expect(stopped).toHaveBeenCalledTimes(1);
      return stopped.mock.calls[0]?.[0].projectFolder;
    } finally {
      stopped.mockRestore();
    }
  };

  it.each([model, ChatModelId.NATIVE_CODEX_SOL, ChatModelId.NATIVE_CLAUDE_HAIKU])(
    "is the one the run was given, on %s",
    async (turnModel) => {
      const cwd = join(base, "run");
      for (const sandbox of [
        "read-only",
        "workspace-write",
        "danger-full-access",
      ] as const) {
        expect(await handedTo(turnModel, { cwd, sandbox })).toEqual({
          path: cwd,
          sandbox,
        });
      }
      expect(await handedTo(turnModel)).toBeUndefined();
    },
  );
});

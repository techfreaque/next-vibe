/**
 * Folder Project - instructions + knowledge files.
 *
 * Drives the real GET / PATCH / POST files / DELETE file endpoints via
 * sendTestRequest and asserts the system-prompt fragment injects (only) for
 * chats in the project folder and its subfolders.
 */

import "server-only";

import { eq } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { cortexNodes } from "../../../../../cortex/db";
import * as cortexEmbeddings from "../../../../../cortex/embeddings/auto-embed";
import {
  computeEmbeddingHash,
  EMBEDDING_DIMENSIONS,
} from "../../../../../cortex/embeddings/service";
import { CortexNodeType } from "../../../../../cortex/enum";
import { cortexFragment } from "../../../../../cortex/system-prompt";
import { chatFolders, chatMessages } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedThread,
} from "../../../../testing/e2e-seed";
import { folderProjectFragment } from "../../../system-prompt";
import projectDefinitions from "./definition";
import removeFileDefinitions from "./files/[fileId]/definition";
import addFileDefinitions from "./files/definition";
import { KNOWLEDGE_ROOT } from "./project-roots";
import { knowledgePath } from "./repository";

const logger = createEndpointLogger(false, defaultLocale);

let owner: E2EAccount;
let stranger: E2EAccount;
let projectFolderId: string;
let subFolderId: string;
let otherFolderId: string;

async function promptFor(
  account: E2EAccount,
  folderId: string | null,
  availableToolsOverride?: Array<{
    toolId: string;
    requiresConfirmation: boolean;
  }>,
  rootFolderId: DefaultFolderId = DefaultFolderId.PRIVATE,
  threadId?: string,
): Promise<string | null> {
  return folderProjectFragment.build({
    user: account.user,
    logger,
    locale: defaultLocale,
    rootFolderId,
    subFolderId: folderId,
    skillId: null,
    isIncognito: false,
    isExposedFolder: false,
    subAgentDepth: 0,
    threadId,
    toolExecutionContext: {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      ...(availableToolsOverride !== undefined
        ? { availableToolsOverride }
        : {}),
    },
  });
}

function vector(dimension: number): number[] {
  const result = Array<number>(EMBEDDING_DIMENSIONS).fill(0);
  result[dimension] = 1;
  return result;
}

async function seedKnowledge(
  folderId: string,
  fileName: string,
  content: string,
  embedding?: number[],
): Promise<void> {
  const path = `${knowledgePath(folderId)}/${fileName}`;
  await db.insert(cortexNodes).values({
    userId: owner.user.id,
    nodeType: CortexNodeType.FILE,
    path,
    content,
    embedding,
    contentHash: embedding ? computeEmbeddingHash(path, content) : null,
  });
}

describe("Folder project", () => {
  const queueEmbedding = vi.spyOn(cortexEmbeddings, "queueEmbedding");
  beforeAll(async () => {
    queueEmbedding.mockImplementation(() => undefined);
    const tag = Date.now();
    owner = await createE2EUser(`e2e-proj-owner-${tag}@example.com`);
    stranger = await createE2EUser(`e2e-proj-stranger-${tag}@example.com`);
    projectFolderId = await seedFolder(
      owner,
      DefaultFolderId.PRIVATE,
      "Project A",
    );
    otherFolderId = await seedFolder(
      owner,
      DefaultFolderId.PRIVATE,
      "Project B",
    );
    const [sub] = await db
      .insert(chatFolders)
      .values({
        userId: owner.user.id,
        rootFolderId: DefaultFolderId.PRIVATE,
        name: "Sub",
        parentId: projectFolderId,
      })
      .returning({ id: chatFolders.id });
    subFolderId = sub.id;
  });

  afterAll(async () => {
    queueEmbedding.mockRestore();
    await db.delete(chatFolders).where(eq(chatFolders.userId, owner.user.id));
    await deleteE2EUser(owner);
    await deleteE2EUser(stranger);
  });

  it("ranks source passages from the authorized project after compaction", async () => {
    const root = DefaultFolderId.PRIVATE;
    const folderId = await seedFolder(owner, root, "Recall project");
    const isolatedFolderId = await seedFolder(
      owner,
      root,
      "Other recall project",
    );
    const threadId = await seedThread(owner, {
      rootFolderId: root,
      folderId,
      title: "Recall",
    });
    const old = crypto.randomUUID();
    const summary = crypto.randomUUID();
    await db.insert(chatMessages).values([
      {
        id: old,
        threadId,
        role: ChatMessageRole.USER,
        content: "Obsidian eclipse",
        embedding: vector(1),
        createdAt: new Date("2026-01-01T00:00:00Z"),
      },
      {
        id: summary,
        threadId,
        parentId: old,
        role: ChatMessageRole.ASSISTANT,
        content: "Vesper and Iona are estranged sisters.",
        metadata: { isCompacting: true },
        createdAt: new Date("2026-01-01T00:01:00Z"),
      },
      {
        threadId,
        parentId: summary,
        role: ChatMessageRole.USER,
        content: "How will the Night Heron find her again?",
        embedding: vector(0),
        createdAt: new Date("2026-01-01T00:02:00Z"),
      },
    ]);

    await seedKnowledge(
      folderId,
      "a-eclipse.md",
      "# Obsidian eclipse\nAn unrelated early plot.",
      vector(1),
    );
    await seedKnowledge(
      folderId,
      "b-travel.txt",
      "The ferry sails at dawn with a pair of concealed tickets.",
      vector(0),
    );
    await seedKnowledge(
      folderId,
      "c-edited.txt",
      "A deleted event formerly matched the query.",
      vector(0),
    );
    await db
      .update(cortexNodes)
      .set({ content: "An unrelated scene takes its place." })
      .where(eq(cortexNodes.path, `${knowledgePath(folderId)}/c-edited.txt`));
    await seedKnowledge(
      folderId,
      "character-canon.md",
      `# Character notes\n${"Unrelated opening. ".repeat(600)}\n## Night Heron\nVesper uses this alias when looking for Iona.\n## Estranged sisters\nIona concealed the letters from their father.`,
    );
    await seedKnowledge(
      isolatedFolderId,
      "other-project.md",
      "# Night Heron\nA conflicting canon from another project.",
      vector(0),
    );

    const prompt = await promptFor(owner, folderId, [], root, threadId);
    expect(prompt).toContain(
      `${knowledgePath(folderId)}/character-canon.md · Character notes › Night Heron · line 4`,
    );
    expect(prompt).toContain("Vesper uses this alias when looking for Iona.");
    expect(prompt).toContain("Iona concealed the letters from their father.");
    expect(prompt).toContain("b-travel.txt · line 1");
    expect(prompt).toContain("The ferry sails at dawn");
    expect(prompt).not.toContain("a-eclipse.md");
    expect(prompt).not.toContain("c-edited.txt");
    expect(prompt).not.toContain("other-project.md");
    expect(prompt).not.toContain("Unrelated opening.");
    expect(
      await promptFor(owner, isolatedFolderId, [], root, threadId),
    ).toBeNull();
    expect(await promptFor(stranger, folderId, [], root, threadId)).toBeNull();

    await db.insert(cortexNodes).values([
      {
        userId: owner.user.id,
        nodeType: CortexNodeType.DIR,
        path: KNOWLEDGE_ROOT,
      },
      {
        userId: owner.user.id,
        nodeType: CortexNodeType.FILE,
        path: `${KNOWLEDGE_ROOT}/private-notes.md`,
        content: "Project-only notes belong outside the account prompt.",
        embedding: vector(0),
      },
      {
        userId: owner.user.id,
        nodeType: CortexNodeType.FILE,
        path: "/memories/reading-preference.md",
        content: "The reader likes short chapters.",
        embedding: vector(0),
      },
    ]).onConflictDoNothing();
    const accountPrompt = await cortexFragment.build({
      user: owner.user,
      logger,
      locale: defaultLocale,
      rootFolderId: root,
      subFolderId: folderId,
      skillId: null,
      isIncognito: false,
      isExposedFolder: false,
      subAgentDepth: 0,
      threadId,
      toolExecutionContext: {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        availableToolsOverride: [
          { toolId: "cortex-read", requiresConfirmation: false },
        ],
      },
    });
    expect(accountPrompt).toContain("The reader likes short chapters.");
    expect(accountPrompt).not.toContain("private-notes.md");
    expect(accountPrompt).not.toContain("other-project.md");
  });

  it("ranks shared knowledge for current viewers and stops on revocation", async () => {
    const root = DefaultFolderId.SHARED;
    const folderId = await seedFolder(owner, root, "Shared recall");
    const threadId = await seedThread(owner, {
      rootFolderId: root,
      folderId,
      title: "Shared recall",
    });
    await db
      .update(chatFolders)
      .set({ rolesView: [UserRole.CUSTOMER] })
      .where(eq(chatFolders.id, folderId));
    await db.insert(chatMessages).values({
      threadId,
      role: ChatMessageRole.USER,
      content: "Where is the rendezvous?",
      embedding: vector(0),
    });
    await seedKnowledge(
      folderId,
      "meeting.md",
      "# Handoff\nThe quartermaster waits beside the lighthouse.",
      vector(0),
    );

    const shared = await promptFor(
      stranger,
      folderId,
      undefined,
      root,
      threadId,
    );
    expect(shared).toContain("meeting.md · Handoff · line 2");
    expect(shared).toContain("The quartermaster waits beside the lighthouse.");
    expect(shared).not.toContain("cortex-read");
    expect(shared).not.toContain("cortex-search");

    await db
      .update(chatFolders)
      .set({ rolesView: [] })
      .where(eq(chatFolders.id, folderId));
    expect(
      await promptFor(stranger, folderId, undefined, root, threadId),
    ).toBeNull();
    expect(await promptFor(owner, folderId, [], root, threadId)).toContain(
      "meeting.md",
    );
  });

  it("a plain folder contributes nothing to the prompt", async () => {
    expect(await promptFor(owner, projectFolderId)).toBeNull();
  });

  it("uses the current shared-folder view roles for project instructions", async () => {
    const id = await seedFolder(
      owner,
      DefaultFolderId.SHARED,
      "Shared project",
    );
    const instructions = "Use the shared project glossary.";
    await db
      .update(chatFolders)
      .set({ rolesView: [UserRole.CUSTOMER], instructions })
      .where(eq(chatFolders.id, id));

    expect(
      await promptFor(stranger, id, undefined, DefaultFolderId.SHARED),
    ).toContain(instructions);

    await db
      .update(chatFolders)
      .set({ rolesView: [] })
      .where(eq(chatFolders.id, id));
    expect(
      await promptFor(stranger, id, undefined, DefaultFolderId.SHARED),
    ).toBeNull();
  });

  it("only folder editors can set instructions", async () => {
    const denied = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.PATCH,
      urlPathParams: { subFolderId: projectFolderId },
      data: { instructions: "hijack" },
      user: stranger.user,
    });
    expect(denied.success).toBe(false);
    if (!denied.success) {
      expect(denied.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
    }

    const ok = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.PATCH,
      urlPathParams: { subFolderId: projectFolderId },
      data: { instructions: "Always answer in haiku." },
      user: owner.user,
    });
    expect(ok.success, JSON.stringify(ok)).toBe(true);

    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.GET,
      urlPathParams: { subFolderId: projectFolderId },
      user: owner.user,
    });
    expect(read.success).toBe(true);
    if (read.success) {
      expect(read.data.instructions).toBe("Always answer in haiku.");
      expect(read.data.canManage).toBe(true);
    }

    const strangerRead = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.GET,
      urlPathParams: { subFolderId: projectFolderId },
      user: stranger.user,
    });
    expect(strangerRead.success).toBe(false);
  });

  it("injects instructions for chats in the folder and its subfolders, not other folders", async () => {
    const inFolder = await promptFor(owner, projectFolderId);
    expect(inFolder).toContain("Always answer in haiku.");
    expect(inFolder).toContain("Project Instructions");

    const inSub = await promptFor(owner, subFolderId);
    expect(inSub).toContain("Always answer in haiku.");

    expect(await promptFor(owner, otherFolderId)).toBeNull();
    expect(await promptFor(owner, null)).toBeNull();
  });

  it("clearing instructions removes the injection", async () => {
    const cleared = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.PATCH,
      urlPathParams: { subFolderId: projectFolderId },
      data: { instructions: "   " },
      user: owner.user,
    });
    expect(cleared.success).toBe(true);
    expect(await promptFor(owner, projectFolderId)).toBeNull();
  });

  it("knowledge files: attach / list / inject / remove, scoped to the folder", async () => {
    const denied = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: addFileDefinitions.POST,
      urlPathParams: { subFolderId: projectFolderId },
      data: { name: "evil", content: "nope" },
      user: stranger.user,
    });
    expect(denied.success).toBe(false);

    const added = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: addFileDefinitions.POST,
      urlPathParams: { subFolderId: projectFolderId },
      data: { name: "launch brief", content: "Launch date is March 3rd." },
      user: owner.user,
    });
    expect(added.success, JSON.stringify(added)).toBe(true);
    if (!added.success) {
      return;
    }
    expect(added.data.path).toBe(
      `/documents/projects/${projectFolderId}/launch brief.md`,
    );

    const list = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.GET,
      urlPathParams: { subFolderId: projectFolderId },
      user: owner.user,
    });
    expect(list.success).toBe(true);
    if (list.success) {
      expect(list.data.files.map((f) => f.name)).toEqual(["launch brief.md"]);
    }

    const otherList = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: projectDefinitions.GET,
      urlPathParams: { subFolderId: otherFolderId },
      user: owner.user,
    });
    expect(otherList.success && otherList.data.files.length).toBe(0);

    const prompt = await promptFor(owner, subFolderId);
    expect(prompt).toContain("Project Knowledge");
    expect(prompt).toContain("Launch date is March 3rd.");
    expect(prompt).toContain("cortex-read");
    expect(prompt).toContain("cortex-search");
    expect(await promptFor(owner, otherFolderId)).toBeNull();
    expect(await promptFor(stranger, subFolderId)).toBeNull();

    // Prod 2026-12-14 MwbIunhCX0owkpgc: a skill whitelist without cortex-read
    // or cortex-search must still show inline knowledge without instructing
    // the model to call tools the execute-tool cascade will refuse.
    const restrictedPrompt = await promptFor(owner, subFolderId, [
      { toolId: "web-search", requiresConfirmation: false },
    ]);
    expect(restrictedPrompt).toContain("Project Knowledge");
    expect(restrictedPrompt).toContain("Launch date is March 3rd.");
    expect(restrictedPrompt).not.toContain("cortex-read");
    expect(restrictedPrompt).not.toContain("cortex-search");

    // Another folder cannot delete this folder's file by id
    const crossDelete = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: removeFileDefinitions.DELETE,
      urlPathParams: { subFolderId: otherFolderId, fileId: added.data.fileId },
      user: owner.user,
    });
    expect(crossDelete.success).toBe(false);

    const strangerDelete = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: removeFileDefinitions.DELETE,
      urlPathParams: {
        subFolderId: projectFolderId,
        fileId: added.data.fileId,
      },
      user: stranger.user,
    });
    expect(strangerDelete.success).toBe(false);

    const removed = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: removeFileDefinitions.DELETE,
      urlPathParams: {
        subFolderId: projectFolderId,
        fileId: added.data.fileId,
      },
      user: owner.user,
    });
    expect(removed.success, JSON.stringify(removed)).toBe(true);
    expect(await promptFor(owner, projectFolderId)).toBeNull();
  });
});

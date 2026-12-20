import "server-only";

import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { UserRole } from "next-vibe/identity/roles/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { chatFolders, chatMessages } from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedFolder,
  seedThread,
} from "../../../../../testing/e2e-seed";
import definitions from "./definition";
import { CanonKind, StoryDetail, StoryRetention } from "./enum";

let owner: E2EAccount;
let other: E2EAccount;
const original = "Iona took the lantern to the lighthouse.";

async function seedStory(
  account: E2EAccount,
  folderId: string,
  rootFolderId: DefaultFolderId,
) {
  const threadId = await seedThread(account, {
    folderId,
    rootFolderId,
    title: "The lantern at low tide",
  });
  const messageId = crypto.randomUUID();
  await db.insert(chatMessages).values({
    id: messageId,
    threadId,
    role: ChatMessageRole.ASSISTANT,
    content: original,
  });
  return { threadId, messageId };
}

function list(subFolderId: string, account = owner) {
  return sendTestRequest({
    endpoint: definitions.GET,
    toolExecutionContext: undefined,
    user: account.user,
    urlPathParams: { subFolderId },
    data: { page: 1 },
  });
}

function propose(
  subFolderId: string,
  source: Awaited<ReturnType<typeof seedStory>>,
  changes: (typeof definitions.POST)["types"]["RequestOutput"]["changes"],
  retention: (typeof definitions.POST)["types"]["RequestOutput"]["retention"] = StoryRetention.KEEP,
) {
  return sendTestRequest({
    endpoint: definitions.POST,
    toolExecutionContext: undefined,
    user: owner.user,
    urlPathParams: { subFolderId },
    data: {
      ...source,
      changes,
      retention,
      detail: StoryDetail.BRIEF,
      summary: original,
    },
  });
}

function review(
  subFolderId: string,
  decision: (typeof definitions.PATCH)["types"]["RequestOutput"]["decision"],
  account = owner,
) {
  return sendTestRequest({
    endpoint: definitions.PATCH,
    toolExecutionContext: undefined,
    user: account.user,
    urlPathParams: { subFolderId },
    data: { decision },
  });
}

function character(after: string) {
  return { kind: CanonKind.CHARACTER, key: "Iona", after };
}

describe("Project story canon", () => {
  beforeAll(async () => {
    owner = await createE2EUser(
      `story-canon-owner-${crypto.randomUUID()}@example.com`,
    );
    other = await createE2EUser(
      `story-canon-other-${crypto.randomUUID()}@example.com`,
    );
  });

  afterAll(async () => {
    if (owner) {
      await deleteE2EUser(owner);
    }
    if (other) {
      await deleteE2EUser(other);
    }
  });

  it("keeps a source-linked record, applies one selected batch, and safely undoes a retcon", async () => {
    const root = DefaultFolderId.PRIVATE;
    const project = await seedFolder(owner, root, "Lantern stories");
    const source = await seedStory(owner, project, root);
    const changes = [
      character("Iona keeps the lighthouse."),
      { kind: CanonKind.WORLD, key: "Lantern", after: "Burns underwater." },
      { kind: CanonKind.RELATIONSHIP, key: "Iona and Mara", after: "Sisters." },
      {
        kind: CanonKind.TIMELINE,
        key: "The storm",
        after: "Begins at low tide.",
      },
    ];
    const [first, retry] = await Promise.all([
      propose(project, source, changes, StoryRetention.REVIEW_ONLY),
      propose(project, source, changes, StoryRetention.REVIEW_ONLY),
    ]);
    expect(first.success).toBe(true);
    expect(retry.success).toBe(true);
    if (!first.success || !retry.success) {
      return;
    }
    const storyId = first.data.story.id;
    expect(first.data.story).toMatchObject({ ...source, summary: original });
    expect(retry.data.story.id).toBe(storyId);
    const pending = await list(project);
    if (pending.success) {
      expect(pending.data.stories).toHaveLength(1);
      expect(pending.data.entries).toEqual([]);
      expect(pending.data.events).toEqual([]);
    }
    expect(pending.success).toBe(true);

    const [applied, repeated] = await Promise.all([
      review(project, { action: "review", storyId, accepted: [0, 3] }),
      review(project, { action: "review", storyId, accepted: [3, 0] }),
    ]);
    expect(applied.success).toBe(true);
    expect(repeated.success).toBe(true);
    if (applied.success) {
      expect(applied.data.story).toMatchObject({
        summary: null,
        proposal: [],
        accepted: [0, 3],
      });
    }
    const afterReview = await list(project);
    expect(afterReview.success).toBe(true);
    if (!afterReview.success) {
      return;
    }
    expect(afterReview.data.events).toHaveLength(1);
    expect(afterReview.data.entries).toEqual([changes[0], changes[3]]);

    const staleSource = await seedStory(owner, project, root);
    const stale = await propose(project, staleSource, [
      character("Iona leaves the coast."),
    ]);
    const retcon = await propose(
      project,
      await seedStory(owner, project, root),
      [character("Mara keeps the lighthouse.")],
    );
    expect(retcon.success).toBe(true);
    expect(stale.success).toBe(true);
    if (!retcon.success || !stale.success) {
      return;
    }
    const changed = await review(project, {
      action: "review",
      storyId: retcon.data.story.id,
      accepted: [0],
    });
    expect(changed.success).toBe(true);
    if (!changed.success || !changed.data.event) {
      return;
    }
    const conflict = await review(project, {
      action: "review",
      storyId: stale.data.story.id,
      accepted: [0],
    });
    expect(conflict.success).toBe(false);
    if (!conflict.success) {
      expect(conflict.errorType.errorKey).toBe(
        ErrorResponseTypes.CONFLICT.errorKey,
      );
    }
    expect(changed.data.event.changes[0]?.before).toBe(changes[0]?.after);
    const undo = {
      action: "undo",
      sequence: changed.data.event.sequence,
    } as const;
    const [reversed, reversedAgain] = await Promise.all([
      review(project, undo),
      review(project, undo),
    ]);
    expect(reversed.success).toBe(true);
    expect(reversedAgain.success).toBe(true);
    if (reversed.success && reversedAgain.success) {
      expect(reversed.data.event?.sequence).toBe(
        reversedAgain.data.event?.sequence,
      );
    }
    const final = await list(project);
    expect(final.success).toBe(true);
    if (final.success) {
      expect(final.data.entries).toEqual([changes[0], changes[3]]);
      expect(final.data.events.map((event) => event.undoOf)).toEqual([
        undo.sequence,
        null,
        null,
      ]);
    }
    const [message] = await db
      .select({ content: chatMessages.content })
      .from(chatMessages)
      .where(eq(chatMessages.id, source.messageId));
    expect(message?.content).toBe(original);
  });

  it("isolates sources, drafts and writes across projects and sharing permissions", async () => {
    const root = DefaultFolderId.SHARED;
    const project = await seedFolder(owner, root, "Shared lantern project");
    await db
      .update(chatFolders)
      .set({ rolesView: [UserRole.CUSTOMER], rolesManage: [] })
      .where(eq(chatFolders.id, project));
    const separateProject = await seedFolder(
      owner,
      root,
      "Other lantern project",
    );
    const source = await seedStory(owner, project, root);
    const foreign = await propose(separateProject, source, [
      character("Iona leaves."),
    ]);
    expect(foreign.success).toBe(false);
    const otherOwnerSource = await seedStory(other, project, root);
    expect((await propose(project, otherOwnerSource, [])).success).toBe(false);
    const draft = await propose(project, source, [character("Iona stays.")]);
    expect(draft.success).toBe(true);
    if (!draft.success) {
      return;
    }
    const decision = {
      action: "review",
      storyId: draft.data.story.id,
      accepted: [0],
    } as const;
    const wrongProject = await review(separateProject, {
      ...decision,
      accepted: [0],
    });
    expect(wrongProject.success).toBe(false);
    const viewerDraft = await list(project, other);
    expect(viewerDraft.success).toBe(true);
    if (viewerDraft.success) {
      expect(viewerDraft.data.stories).toEqual([]);
      expect(viewerDraft.data.canManage).toBe(false);
    }
    expect(
      (await review(project, { ...decision, accepted: [0] }, other)).success,
    ).toBe(false);
    expect(
      (await review(project, { ...decision, accepted: [0] })).success,
    ).toBe(true);
    const viewerRead = await list(project, other);
    expect(viewerRead.success).toBe(true);
    if (viewerRead.success) {
      expect(viewerRead.data.entries).toEqual([character("Iona stays.")]);
      expect(viewerRead.data.events[0]?.canUndo).toBe(false);
    }
    const isolated = await list(separateProject);
    expect(isolated.success).toBe(true);
    if (isolated.success) {
      expect(isolated.data.stories).toEqual([]);
      expect(isolated.data.events).toEqual([]);
      expect(isolated.data.entries).toEqual([]);
    }
  });
});

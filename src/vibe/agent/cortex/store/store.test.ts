/**
 * The commit point: whoever writes a user's files, a protected file stays, and
 * every change that goes through leaves the version it replaced.
 *
 * One case per writer. store-writers.test.ts proves the list is complete.
 */
import "server-only";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  spyOn,
} from "bun:test";
import { and, asc, eq, like } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { RouteExecuteRepository } from "next-vibe/execute-tool/repository";
import { resolveActiveSkillGuardrails } from "next-vibe/execute-tool/repository/skill-guardrails";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as aiTranslation } from "next-vibe/platforms/ai/i18n";
import { CallbackMode } from "next-vibe/execute-tool/constants";
import { Platform } from "next-vibe/platforms/platforms";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { chatFolders } from "../../chat/db";
import { ProjectStoryImportRepository } from "../../chat/folders/subfolders/[subFolderId]/project/import/repository";
import {
  FolderProjectRepository,
  knowledgePath,
} from "../../chat/folders/subfolders/[subFolderId]/project/repository";
import { customSkills } from "../../skills/db";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { SingleFavoriteRepository } from "../../skills/favorites/[id]/repository";
import { scopedTranslation as favoriteT } from "../../skills/favorites/[id]/i18n";
import { chatFavorites } from "../../skills/favorites/db";
import { SkillsRepository } from "../../skills/repository";
import { skillsSyncProvider } from "../../skills/sync-provider";
import { saveWorkspaceFile } from "../_shared/workspace-files";
import {
  type CortexNodeRevision,
  cortexNodeRevisions,
  cortexNodes,
} from "../db";
import { scopedTranslation as deleteT } from "../delete/i18n";
import { CortexDeleteRepository } from "../delete/repository";
import { scopedTranslation as editT } from "../edit/i18n";
import { CortexEditRepository } from "../edit/repository";
import {
  syncVirtualNodeToEmbedding,
  upsertVirtualNode,
} from "../embeddings/sync-virtual";
import { CortexNodeType, CortexProtectionMode } from "../enum";
import { scopedTranslation as mkdirT } from "../mkdir/i18n";
import { CortexMkdirRepository } from "../mkdir/repository";
import { scopedTranslation as moveT } from "../move/i18n";
import { CortexMoveRepository } from "../move/repository";
import { scopedTranslation as protectT } from "../protect/i18n";
import { CortexProtectRepository } from "../protect/repository";
import { scopedTranslation as revertT } from "../revert/i18n";
import { CortexRevertRepository } from "../revert/repository";
import { CORTEX_REVISION_LIMITS_PER_FILE } from "../revisions/constants";
import {
  CortexRevisionOperation,
  CortexRevisionSource,
} from "../revisions/enum";
import { scopedTranslation as revisionsT } from "../revisions/i18n";
import { CortexRevisionsRepository } from "../revisions/repository";
import { documentsSyncProvider } from "../sync-provider";
import { scopedTranslation as writeT } from "../write/i18n";
import { CortexWriteRepository } from "../write/repository";

const TIMEOUT = 90_000;
const ORIGINAL = "# Rules\n\nName files HHv2_{n}.ino\n";
const ROOT = "/documents/store-test";
const LOCKED = `${ROOT}/kept/locked.md`;
const OPEN = `${ROOT}/open.md`;

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

let user: JwtPrivatePayloadType;

const headless = (): ToolExecutionContext =>
  makeHeadlessContext(undefined, undefined, "UTC");

interface Caller {
  toolExecutionContext: ToolExecutionContext;
  platform: Platform;
}
const inPerson = (): Caller => ({
  toolExecutionContext: headless(),
  platform: Platform.NEXT_API,
});
/** A model in a chat somebody is watching. */
const assistant = (over: Partial<ToolExecutionContext> = {}): Caller => ({
  toolExecutionContext: { ...headless(), headless: false, ...over },
  platform: Platform.AI,
});
const mcp = (): Caller => ({
  toolExecutionContext: headless(),
  platform: Platform.MCP,
});
/** A scheduled run nobody is watching. */
const background = (): Caller => ({
  toolExecutionContext: headless(),
  platform: Platform.AI,
});

const base = (): {
  userId: string;
  user: JwtPrivatePayloadType;
  locale: typeof locale;
  logger: typeof logger;
} => ({ userId: user.id, user, locale, logger });

const write = (
  caller: Caller,
  path: string,
  content: string,
): ReturnType<typeof CortexWriteRepository.writeFile> =>
  CortexWriteRepository.writeFile({
    ...base(),
    ...caller,
    path,
    content,
    t: writeT.scopedT(locale).t,
  });

const protect = (
  caller: Caller,
  path: string,
  protectionMode:
    | typeof CortexProtectionMode.BLOCK
    | typeof CortexProtectionMode.NONE
    | typeof CortexProtectionMode.CONFIRM,
): ReturnType<typeof CortexProtectRepository.setProtection> =>
  CortexProtectRepository.setProtection({
    ...caller,
    user,
    locale,
    logger,
    path,
    protectionMode,
    t: protectT.scopedT(locale).t,
  });

const remove = (
  caller: Caller,
  path: string,
): ReturnType<typeof CortexDeleteRepository.deleteNode> =>
  CortexDeleteRepository.deleteNode({
    ...base(),
    ...caller,
    path,
    recursive: true,
    t: deleteT.scopedT(locale).t,
  });

const move = (
  caller: Caller,
  from: string,
  to: string,
): ReturnType<typeof CortexMoveRepository.moveNode> =>
  CortexMoveRepository.moveNode({
    ...base(),
    ...caller,
    from,
    to,
    t: moveT.scopedT(locale).t,
  });

const edit = (
  caller: Caller,
  path: string,
  find: string,
  replace: string,
): ReturnType<typeof CortexEditRepository.editFile> =>
  CortexEditRepository.editFile({
    ...base(),
    ...caller,
    path,
    find,
    replace,
    t: editT.scopedT(locale).t,
  });

const row = async (
  path: string,
): Promise<typeof cortexNodes.$inferSelect | undefined> =>
  (
    await db
      .select()
      .from(cortexNodes)
      .where(and(eq(cortexNodes.userId, user.id), eq(cortexNodes.path, path)))
  )[0];

const versions = async (path: string): Promise<CortexNodeRevision[]> =>
  await db
    .select()
    .from(cortexNodeRevisions)
    .where(
      and(
        eq(cortexNodeRevisions.userId, user.id),
        eq(cortexNodeRevisions.path, path),
      ),
    )
    .orderBy(asc(cortexNodeRevisions.createdAt));

async function expectUntouched(path: string): Promise<void> {
  const node = await row(path);
  expect(node?.isDeleted).toBe(false);
  expect(node?.content).toBe(ORIGINAL);
}

function expectRefused<T>(result: ResponseType<T>): void {
  expect(result.success).toBe(false);
  if (!result.success) {
    expect(result.message).toContain(LOCKED);
  }
}

async function must<T>(result: Promise<ResponseType<T>>): Promise<T> {
  const settled = await result;
  if (!settled.success) {
    expect.unreachable(settled.message);
  }
  return settled.data;
}

beforeAll(async () => {
  const created = await createTestUser(
    `cortex-store-${Date.now()}@example.com`,
  );
  if (!created.success) {
    expect.unreachable(created.message);
  }
  user = created.data.user;
}, TIMEOUT);

afterAll(async () => {
  await db.delete(customSkills).where(eq(customSkills.userId, user.id));
  await deleteTestUser(user.id);
}, TIMEOUT);

beforeEach(async () => {
  await db.delete(cortexNodes).where(eq(cortexNodes.userId, user.id));
  await db
    .delete(cortexNodeRevisions)
    .where(eq(cortexNodeRevisions.userId, user.id));
  await must(write(inPerson(), LOCKED, ORIGINAL));
  await must(write(inPerson(), OPEN, ORIGINAL));
  await must(protect(inPerson(), LOCKED, CortexProtectionMode.BLOCK));
}, TIMEOUT);

it(
  "keeps one file and one creation revision when two sync exchanges deliver it",
  async () => {
    const path = `${ROOT}/concurrent-sync.md`;
    const syncId = crypto.randomUUID();
    const content = "The same new file in both exchanges";
    const payload = JSON.stringify([
      {
        syncId,
        path,
        content,
        size: Buffer.byteLength(content),
        frontmatter: {},
        tags: [],
        nodeType: CortexNodeType.FILE,
        updatedAt: new Date().toISOString(),
      },
    ]);
    const errors = spyOn(logger, "error");
    try {
      expect(
        await Promise.all([
          documentsSyncProvider.upsertFromJson(payload, user.id, logger),
          documentsSyncProvider.upsertFromJson(payload, user.id, logger),
        ]),
      ).toEqual([1, 1]);
      expect(await row(path)).toMatchObject({
        syncId,
        content,
        isDeleted: false,
      });
      expect(await versions(path)).toHaveLength(1);
      expect(errors).not.toHaveBeenCalled();
    } finally {
      errors.mockRestore();
    }
  },
  TIMEOUT,
);

describe("a locked file stays, whoever writes", () => {
  const byAssistant: Record<
    string,
    (caller: Caller) => Promise<ResponseType<object>>
  > = {
    "cortex-write": (caller) => write(caller, LOCKED, "REPLACED"),
    "cortex-edit": (caller) => edit(caller, LOCKED, "HHv2", "X"),
    "cortex-delete on the file": (caller) => remove(caller, LOCKED),
    "cortex-delete on its folder": (caller) => remove(caller, `${ROOT}/kept`),
    "cortex-delete further up": (caller) => remove(caller, ROOT),
    "cortex-move of the file": (caller) =>
      move(caller, LOCKED, `${ROOT}/elsewhere.md`),
    "cortex-move of its folder": (caller) =>
      move(caller, `${ROOT}/kept`, `${ROOT}/moved`),
    "cortex-protect": (caller) =>
      protect(caller, LOCKED, CortexProtectionMode.NONE),
    "run_code and fetch saving a file": (caller) =>
      saveWorkspaceFile({
        ...caller,
        user,
        locale,
        logger,
        path: LOCKED,
        bytes: new TextEncoder().encode("REPLACED"),
        savedFrom: "run_code",
      }),
  };
  for (const [writer, run] of Object.entries(byAssistant)) {
    it(
      `${writer}: refused for the chat, MCP and background runs`,
      async () => {
        for (const caller of [assistant(), mcp(), background()]) {
          expectRefused(await run(caller));
        }
        await expectUntouched(LOCKED);
        expect((await row(LOCKED))?.protectionMode).toBe(
          CortexProtectionMode.BLOCK,
        );
      },
      TIMEOUT,
    );
  }

  it(
    "cortex-mkdir cannot change a locked folder",
    async () => {
      await must(
        protect(inPerson(), `${ROOT}/kept`, CortexProtectionMode.BLOCK),
      );
      const result = await CortexMkdirRepository.createDirectory({
        ...base(),
        ...assistant(),
        path: `${ROOT}/kept/new`,
        t: mkdirT.scopedT(locale).t,
      });
      expect(result.success).toBe(false);
      expect(await row(`${ROOT}/kept/new`)).toBeUndefined();
    },
    TIMEOUT,
  );

  it(
    "cortex-revert and cortex-restore",
    async () => {
      await must(write(inPerson(), LOCKED, `${ORIGINAL}more`));
      const revision = (await versions(LOCKED)).findLast(
        (version) => version.operation === CortexRevisionOperation.WRITE,
      );
      const revisionId = revision?.id ?? "";
      expectRefused(
        await CortexRevertRepository.revert({
          ...assistant(),
          user,
          locale,
          logger,
          revisionId,
          force: true,
          t: revertT.scopedT(locale).t,
        }),
      );
      expectRefused(
        await CortexRevisionsRepository.restore({
          ...assistant(),
          user,
          locale,
          logger,
          revisionId,
          beforeChange: true,
          t: revisionsT.scopedT(locale).t,
        }),
      );
      expect((await row(LOCKED))?.content).toBe(`${ORIGINAL}more`);
    },
    TIMEOUT,
  );

  it(
    "changes relayed from a connected instance",
    async () => {
      const relayed = { ...inPerson(), relayed: true };
      expectRefused(
        await CortexWriteRepository.writeFile({
          ...base(),
          ...relayed,
          path: LOCKED,
          content: "REPLACED",
          t: writeT.scopedT(locale).t,
        }),
      );
      expectRefused(
        await CortexEditRepository.editFile({
          ...base(),
          ...relayed,
          path: LOCKED,
          find: "HHv2",
          replace: "X",
          t: editT.scopedT(locale).t,
        }),
      );
      expectRefused(
        await CortexDeleteRepository.deleteNode({
          ...base(),
          ...relayed,
          path: ROOT,
          recursive: true,
          t: deleteT.scopedT(locale).t,
        }),
      );
      expectRefused(
        await CortexMoveRepository.moveNode({
          ...base(),
          ...relayed,
          from: `${ROOT}/kept`,
          to: `${ROOT}/moved`,
          t: moveT.scopedT(locale).t,
        }),
      );
      await expectUntouched(LOCKED);
    },
    TIMEOUT,
  );

  it(
    "a sync delta that rewrites, moves or deletes it",
    async () => {
      const node = await row(LOCKED);
      const later = new Date(Date.now() + 60_000).toISOString();
      const remote = {
        syncId: node?.syncId,
        path: LOCKED,
        content: "REPLACED",
        size: 8,
        frontmatter: {},
        tags: [],
        nodeType: CortexNodeType.FILE,
        updatedAt: later,
      };
      for (const change of [
        remote,
        { ...remote, path: `${ROOT}/elsewhere.md` },
        { ...remote, isDeleted: true },
      ]) {
        await documentsSyncProvider.upsertFromJson(
          JSON.stringify([change]),
          user.id,
          logger,
        );
        await expectUntouched(LOCKED);
      }
    },
    TIMEOUT,
  );

  it(
    "deleting its folder through the tool dispatcher",
    async () => {
      const result = await RouteExecuteRepository.execute(
        {
          toolName: "cortex-delete",
          callbackMode: CallbackMode.WAIT,
          input: { path: `${ROOT}/kept`, recursive: true },
        },
        user,
        locale,
        logger,
        aiTranslation.scopedT(locale).t,
        assistant().toolExecutionContext,
        Platform.AI,
      );
      expect(result.success).toBe(false);
      await expectUntouched(LOCKED);
    },
    TIMEOUT,
  );

  it(
    "the search index never touches a file",
    async () => {
      await upsertVirtualNode(user.id, LOCKED, "REPLACED");
      await syncVirtualNodeToEmbedding(
        user.id,
        LOCKED,
        "REPLACED",
        headless(),
        logger,
      );
      await expectUntouched(LOCKED);
    },
    TIMEOUT,
  );
});

describe("who may do what", () => {
  it(
    "the user in person passes, and the lock stays on the file",
    async () => {
      await must(write(inPerson(), LOCKED, "mine"));
      expect((await row(LOCKED))?.content).toBe("mine");
      expect((await row(LOCKED))?.protectionMode).toBe(
        CortexProtectionMode.BLOCK,
      );
      await must(remove(inPerson(), `${ROOT}/kept`));
      expect((await row(LOCKED))?.isDeleted).toBe(true);
    },
    TIMEOUT,
  );

  it(
    "the assistant may add a protection and never loosen one",
    async () => {
      for (const caller of [assistant(), mcp()]) {
        await must(protect(inPerson(), OPEN, CortexProtectionMode.NONE));
        await must(protect(caller, OPEN, CortexProtectionMode.CONFIRM));
        await must(protect(caller, OPEN, CortexProtectionMode.BLOCK));
        for (const looser of [
          CortexProtectionMode.CONFIRM,
          CortexProtectionMode.NONE,
        ]) {
          expect((await protect(caller, OPEN, looser)).success).toBe(false);
        }
        expect((await row(OPEN))?.protectionMode).toBe(
          CortexProtectionMode.BLOCK,
        );
      }
    },
    TIMEOUT,
  );

  it(
    "a file that needs approval changes only after the user approved the call",
    async () => {
      await must(protect(inPerson(), OPEN, CortexProtectionMode.CONFIRM));
      expect((await write(assistant(), OPEN, "x")).success).toBe(false);
      expect((await write(background(), OPEN, "x")).success).toBe(false);
      await must(write(assistant({ isConfirmedReExecution: true }), OPEN, "x"));
      expect(
        (await write(assistant({ isConfirmedReExecution: true }), LOCKED, "x"))
          .success,
      ).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "a protected folder covers files created in it later",
    async () => {
      await must(
        protect(inPerson(), `${ROOT}/kept`, CortexProtectionMode.BLOCK),
      );
      expect(
        (await write(assistant(), `${ROOT}/kept/new.md`, "x")).success,
      ).toBe(false);
      expect(await row(`${ROOT}/kept/new.md`)).toBeUndefined();
    },
    TIMEOUT,
  );
});

describe("every change keeps the version before it", () => {
  it(
    "records who did what",
    async () => {
      await must(write(assistant(), OPEN, "two"));
      await must(edit(background(), OPEN, "two", "three"));
      await must(protect(inPerson(), OPEN, CortexProtectionMode.CONFIRM));
      expect(
        (await versions(OPEN)).map((version) => [
          version.operation,
          version.source,
          version.beforeContent,
          version.afterContent,
        ]),
      ).toEqual([
        [
          CortexRevisionOperation.CREATE,
          CortexRevisionSource.USER,
          "",
          ORIGINAL,
        ],
        [
          CortexRevisionOperation.WRITE,
          CortexRevisionSource.AI,
          ORIGINAL,
          "two",
        ],
        [
          CortexRevisionOperation.EDIT,
          CortexRevisionSource.BACKGROUND,
          "two",
          "three",
        ],
        [
          CortexRevisionOperation.PROTECT,
          CortexRevisionSource.USER,
          "three",
          "three",
        ],
      ]);
    },
    TIMEOUT,
  );

  it(
    "a deleted folder: every file comes back byte for byte",
    async () => {
      const texts = {
        [`${ROOT}/set/a.md`]: "line\r\nwith tabs\t and ünïcode 🙂\n\n",
        [`${ROOT}/set/deep/b.md`]: "",
        [`${ROOT}/set/c_d.md`]: "a wildcard in the name",
      };
      for (const [path, text] of Object.entries(texts)) {
        await must(write(inPerson(), path, text));
      }
      await must(remove(assistant(), `${ROOT}/set`));
      const deletions = (
        await db
          .select()
          .from(cortexNodeRevisions)
          .where(
            and(
              eq(cortexNodeRevisions.userId, user.id),
              eq(cortexNodeRevisions.operation, CortexRevisionOperation.DELETE),
            ),
          )
      ).filter((version) => version.path.startsWith(`${ROOT}/set/`));
      expect(deletions).toHaveLength(3);
      expect(new Set(deletions.map((d) => d.changeSetId)).size).toBe(1);
      for (const deletion of deletions) {
        expect((await row(deletion.path))?.content).toBeNull();
        await must(
          CortexRevertRepository.revert({
            ...inPerson(),
            user,
            locale,
            logger,
            revisionId: deletion.id,
            force: false,
            t: revertT.scopedT(locale).t,
          }),
        );
      }
      for (const [path, text] of Object.entries(texts)) {
        const node = await row(path);
        expect(node?.isDeleted).toBe(false);
        expect(node?.content).toBe(text);
      }
    },
    TIMEOUT,
  );

  it(
    "history follows a file through a move, and the move can be undone",
    async () => {
      await must(write(assistant(), OPEN, "two"));
      const target = `${ROOT}/archive/renamed.md`;
      await must(move(assistant(), OPEN, target));
      const history = await must(
        CortexRevisionsRepository.list({ user, locale, path: target }),
      );
      expect(history.revisions.map((entry) => entry.operation)).toEqual([
        CortexRevisionOperation.MOVE,
        CortexRevisionOperation.WRITE,
        CortexRevisionOperation.CREATE,
      ]);
      expect(history.revisions.filter((entry) => entry.isCurrent)).toHaveLength(
        1,
      );

      // Another file under the old name has its own history.
      await must(write(inPerson(), OPEN, "someone else"));
      const other = await must(
        CortexRevisionsRepository.list({ user, locale, path: OPEN }),
      );
      expect(other.total).toBe(1);
      await must(remove(inPerson(), OPEN));

      await must(
        CortexRevertRepository.revert({
          ...inPerson(),
          user,
          locale,
          logger,
          revisionId: history.revisions[0]?.revisionId ?? "",
          force: false,
          t: revertT.scopedT(locale).t,
        }),
      );
      expect((await row(OPEN))?.content).toBe("two");
      expect(await row(target)).toBeUndefined();
    },
    TIMEOUT,
  );

  it(
    "versions a server without file ids wrote are found, never another file's",
    async () => {
      // What the previous release writes while both run.
      const oldRelease = async (
        path: string,
        text: string,
        createdAt: Date,
      ): Promise<string> => {
        const [version] = await db
          .insert(cortexNodeRevisions)
          .values({
            userId: user.id,
            path,
            beforeContent: text,
            afterContent: ORIGINAL,
            source: CortexRevisionSource.AI,
            operation: CortexRevisionOperation.WRITE,
            createdAt,
          })
          .returning({ id: cortexNodeRevisions.id });
        return version?.id ?? "";
      };
      const history = async (path: string): Promise<string[]> =>
        (
          await must(CortexRevisionsRepository.list({ user, locale, path }))
        ).revisions.map((entry) => entry.revisionId);
      const nodeIdOf = async (id: string): Promise<string | null | undefined> =>
        (
          await db
            .select({ nodeId: cortexNodeRevisions.nodeId })
            .from(cortexNodeRevisions)
            .where(eq(cortexNodeRevisions.id, id))
        )[0]?.nodeId;
      const hourAgo = new Date(Date.now() - 3_600_000);

      const own = await oldRelease(OPEN, "mine", new Date());
      const foreign = await oldRelease(OPEN, "another file", hourAgo);
      expect(await nodeIdOf(own)).toBeNull();
      expect(await history(OPEN)).toContain(own);
      expect(await history(OPEN)).not.toContain(foreign);
      expect(await nodeIdOf(own)).toBe((await row(OPEN))?.id ?? "missing");
      expect(await nodeIdOf(foreign)).toBeNull();

      // Filled in by a change too, before the file leaves the path.
      const late = await oldRelease(OPEN, "mine again", new Date());
      const target = `${ROOT}/taken-over.md`;
      // The file is older than what its predecessor there left behind.
      const predecessor = await oldRelease(target, "predecessor", new Date());
      await must(move(inPerson(), OPEN, target));
      const moved = await history(target);
      expect(moved).toContain(own);
      expect(moved).toContain(late);
      expect(moved).not.toContain(predecessor);
      expect(await nodeIdOf(predecessor)).toBeNull();
    },
    TIMEOUT,
  );

  it(
    "a file changed or deleted by sync",
    async () => {
      const node = await row(OPEN);
      const remote = {
        syncId: node?.syncId,
        path: OPEN,
        content: "from the laptop",
        size: 1,
        frontmatter: {},
        tags: [],
        nodeType: CortexNodeType.FILE,
        updatedAt: new Date(Date.now() + 60_000).toISOString(),
      };
      const added = {
        ...remote,
        syncId: crypto.randomUUID(),
        path: `${ROOT}/added.md`,
      };
      const apply = (nodes: object[]): Promise<number> =>
        documentsSyncProvider.upsertFromJson(
          JSON.stringify(nodes),
          user.id,
          logger,
        );
      expect(await apply([remote, added])).toBe(2);
      expect((await row(added.path))?.content).toBe("from the laptop");
      expect(
        await apply([
          {
            ...remote,
            isDeleted: true,
            updatedAt: new Date(Date.now() + 120_000).toISOString(),
          },
        ]),
      ).toBe(1);
      expect((await row(OPEN))?.isDeleted).toBe(true);
      const kept = await versions(OPEN);
      expect(kept.slice(-2).map((version) => version.beforeContent)).toEqual([
        ORIGINAL,
        "from the laptop",
      ]);
      expect(kept.at(-1)?.source).toBe(CortexRevisionSource.SYNC);
      // An older delete does not take a newer local file with it.
      await must(write(inPerson(), LOCKED, "new"));
      await must(protect(inPerson(), LOCKED, CortexProtectionMode.NONE));
      await apply([
        {
          ...remote,
          syncId: (await row(LOCKED))?.syncId,
          path: LOCKED,
          isDeleted: true,
          updatedAt: new Date(0).toISOString(),
        },
      ]);
      expect((await row(LOCKED))?.isDeleted).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "parallel edits of one file all land",
    async () => {
      const path = `${ROOT}/parallel.md`;
      const names = ["one", "two", "three", "four", "five", "six"];
      await must(write(inPerson(), path, names.join("\n")));
      await Promise.all(
        names.map((name) =>
          must(edit(assistant(), path, name, name.toUpperCase())),
        ),
      );
      expect((await row(path))?.content).toBe(names.join("\n").toUpperCase());
    },
    TIMEOUT,
  );

  it(
    "a file never takes the place of a folder",
    async () => {
      expect((await write(inPerson(), `${ROOT}/kept`, "x")).success).toBe(
        false,
      );
      expect((await row(`${ROOT}/kept`))?.nodeType).toBe(CortexNodeType.DIR);
    },
    TIMEOUT,
  );

  it(
    "keeps the newest versions per file",
    async () => {
      const path = `${ROOT}/busy.md`;
      const total = CORTEX_REVISION_LIMITS_PER_FILE + 5;
      for (let i = 0; i < total; i++) {
        await must(write(inPerson(), path, `v${String(i)}`));
      }
      const kept = await versions(path);
      expect(kept).toHaveLength(CORTEX_REVISION_LIMITS_PER_FILE);
      expect(kept.at(-1)?.beforeContent).toBe(`v${String(total - 2)}`);
    },
    TIMEOUT,
  );
});

describe("a delete that goes around the store", () => {
  const deletes = async (): Promise<CortexNodeRevision[]> =>
    (await versions(OPEN)).filter(
      ({ operation }) => operation === CortexRevisionOperation.DELETE,
    );

  it(
    "leaves the text as a version, whether the row stays or goes",
    async () => {
      const here = and(
        eq(cortexNodes.userId, user.id),
        eq(cortexNodes.path, OPEN),
      );
      // As the release before the store did it.
      await db
        .update(cortexNodes)
        .set({ isDeleted: true, content: null, size: 0 })
        .where(here);
      expect((await deletes()).map((kept) => kept.beforeContent)).toEqual([
        ORIGINAL,
      ]);
      await must(write(inPerson(), OPEN, "again"));
      await db.delete(cortexNodes).where(here);
      expect((await deletes()).map((kept) => kept.beforeContent)).toEqual([
        ORIGINAL,
        "again",
      ]);
    },
    TIMEOUT,
  );

  it(
    "adds nothing when the store kept one",
    async () => {
      await must(remove(assistant(), OPEN));
      expect((await deletes()).map((kept) => kept.source)).toEqual([
        CortexRevisionSource.AI,
      ]);
    },
    TIMEOUT,
  );
});

describe("project files", () => {
  let folderId = "";

  beforeAll(async () => {
    const [folder] = await db
      .insert(chatFolders)
      .values({
        userId: user.id,
        name: "Store test",
        rootFolderId: DefaultFolderId.PRIVATE,
      })
      .returning({ id: chatFolders.id });
    folderId = folder?.id ?? "";
  }, TIMEOUT);

  it(
    "add, import and remove go through the same rules",
    async () => {
      const add = (caller: Caller, content: string) =>
        FolderProjectRepository.addFile(
          user,
          { id: folderId, name: "notes.md", content },
          logger,
          locale,
          caller.toolExecutionContext,
          caller.platform,
        );
      const { fileId, path } = await must(add(inPerson(), ORIGINAL));
      const removeFile = (caller: Caller) =>
        FolderProjectRepository.removeFile(
          user,
          { id: folderId, fileId },
          logger,
          locale,
          caller.toolExecutionContext,
          caller.platform,
        );
      await must(protect(inPerson(), path, CortexProtectionMode.BLOCK));
      expect((await add(assistant(), "REPLACED")).success).toBe(false);
      expect((await removeFile(assistant())).success).toBe(false);
      await expectUntouched(path);
      await must(removeFile(inPerson()));
      expect((await row(path))?.isDeleted).toBe(true);
      expect((await versions(path)).at(-1)?.beforeContent).toBe(ORIGINAL);

      const story = (caller: Caller) =>
        ProjectStoryImportRepository.create(
          {
            name: "story.md",
            attachment: Buffer.from("# One\n\nOnce upon a time.\n").toString(
              "base64",
            ),
          },
          { subFolderId: folderId },
          user,
          logger,
          locale,
          caller.toolExecutionContext,
          caller.platform,
        );
      await must(
        protect(
          inPerson(),
          knowledgePath(folderId),
          CortexProtectionMode.BLOCK,
        ),
      );
      expect((await story(assistant())).success).toBe(false);
      const imported = await must(story(inPerson()));
      expect((await versions(imported.file.path))[0]?.operation).toBe(
        CortexRevisionOperation.CREATE,
      );
    },
    TIMEOUT,
  );
});

describe("the rules of a skill", () => {
  const guardrails = {
    forbiddenTools: [{ toolId: "cortex-delete", reason: "never" }],
    protectedPaths: [{ pathPrefix: `${ROOT}/kept`, mode: "block" as const }],
  };
  let slug = "";
  let skillId = "";

  const update = {
    name: "Store test",
    tagline: "A test skill",
    icon: "shield" as const,
    description: "A skill with rules for the assistant",
    category: SkillCategory.ASSISTANT,
    isPublic: false,
    systemPrompt: "x",
  };
  const stored = async (): Promise<
    typeof customSkills.$inferSelect | undefined
  > =>
    (
      await db.select().from(customSkills).where(eq(customSkills.id, skillId))
    )[0];

  beforeEach(async () => {
    await db.delete(customSkills).where(eq(customSkills.userId, user.id));
    slug = `store-test-${crypto.randomUUID().slice(0, 8)}`;
    const [skill] = await db
      .insert(customSkills)
      .values({
        ...update,
        userId: user.id,
        slug,
        ownershipType: SkillOwnershipType.USER,
        toolGuardrails: guardrails,
      })
      .returning({ id: customSkills.id });
    skillId = skill?.id ?? "";
  }, TIMEOUT);

  it(
    "protect their paths against every writer of the turn",
    async () => {
      await must(protect(inPerson(), LOCKED, CortexProtectionMode.NONE));
      expect(
        (await write(assistant({ skillId: slug }), LOCKED, "x")).success,
      ).toBe(false);
      expect((await remove(assistant({ skillId: slug }), ROOT)).success).toBe(
        false,
      );
      await expectUntouched(LOCKED);
    },
    TIMEOUT,
  );

  it(
    "cannot be dropped by the assistant: update, delete, skill file, sync",
    async () => {
      const change = (
        caller: Caller,
        toolGuardrails: typeof guardrails | null | undefined,
      ) =>
        SkillsRepository.updateSkill(
          { ...update, toolGuardrails },
          { id: slug },
          user,
          logger,
          locale,
          caller.toolExecutionContext,
          caller.platform,
        );
      for (const caller of [assistant(), mcp(), background()]) {
        expect((await change(caller, null)).success).toBe(false);
        expect(
          (await change(caller, { ...guardrails, forbiddenTools: [] })).success,
        ).toBe(false);
        expect(
          (
            await SkillsRepository.deleteSkill(
              { id: slug },
              user,
              logger,
              locale,
              caller.toolExecutionContext,
              caller.platform,
            )
          ).success,
        ).toBe(false);
        expect((await remove(caller, `/skills/${slug}.md`)).success).toBe(
          false,
        );
        expect(
          (await move(caller, `/skills/${slug}.md`, `/skills/${slug}-b.md`))
            .success,
        ).toBe(false);
      }
      await SkillsRepository.applyRemoteSkillDeleteById({
        urlPathParams: { id: slug },
        user,
        logger,
        locale,
        requestData: {},
        responseData: {},
        payload: undefined,
        instanceId: "local",
        originInstanceId: "peer",
        isServer: true,
      });
      await skillsSyncProvider.upsertFromJson(
        JSON.stringify([
          {
            ...update,
            id: skillId,
            slug,
            ownershipType: SkillOwnershipType.USER,
            isDeleted: true,
            updatedAt: new Date(Date.now() + 60_000).toISOString(),
          },
        ]),
        user.id,
        logger,
      );
      expect((await stored())?.toolGuardrails).toEqual(guardrails);
      expect((await stored())?.slug).toBe(slug);

      const [favorite] = await db
        .insert(chatFavorites)
        .values({
          position: 0,
          userId: user.id,
          skillId: slug,
          slug: `fav-${slug}`,
        })
        .returning({ id: chatFavorites.id });
      const favoriteId = favorite?.id ?? "";
      const { t } = favoriteT.scopedT(locale);
      expect(
        (
          await SingleFavoriteRepository.updateFavorite(
            { skillId: "default" },
            { id: favoriteId },
            user,
            logger,
            t,
            locale,
            CortexRevisionSource.AI,
          )
        ).success,
      ).toBe(false);
      expect(
        (
          await SingleFavoriteRepository.deleteFavorite(
            { id: favoriteId },
            user,
            logger,
            t,
            locale,
            CortexRevisionSource.AI,
          )
        ).success,
      ).toBe(false);
      // A turn that started with the skill keeps its rules whatever the
      // favorite says now, and the other way round.
      for (const turn of [
        { skillId: slug, favoriteId: undefined },
        { skillId: "default", favoriteId },
      ]) {
        expect(await resolveActiveSkillGuardrails({ ...turn, user })).toEqual(
          guardrails,
        );
      }

      // Leaving the rules out keeps them; adding one is fine.
      await must(change(assistant(), undefined));
      expect((await stored())?.toolGuardrails).toEqual(guardrails);
      await must(
        change(assistant(), {
          ...guardrails,
          forbiddenTools: [
            ...guardrails.forbiddenTools,
            { toolId: "cortex-move", reason: "never" },
          ],
        }),
      );
      await must(change(inPerson(), null));
      expect((await stored())?.toolGuardrails).toBeNull();
    },
    TIMEOUT,
  );
});

it(
  "tombstones hold no text",
  async () => {
    await must(remove(inPerson(), ROOT));
    const rows = await db
      .select({ content: cortexNodes.content, size: cortexNodes.size })
      .from(cortexNodes)
      .where(
        and(
          eq(cortexNodes.userId, user.id),
          like(cortexNodes.path, `${ROOT}/%`),
        ),
      );
    expect(rows.length).toBeGreaterThan(0);
    expect(
      rows.every(({ content, size }) => content === null && size === 0),
    ).toBe(true);
  },
  TIMEOUT,
);

/**
 * Cortex Search Endpoint — End-to-End Tests
 *
 * Drives the real SEARCH endpoint via sendTestRequest. Searchable state is built
 * exclusively through the real WRITE endpoint. DB access on cortexNodes is limited
 * to (a) isolation cleanup and (b) the deliberate storage-contract "DB-poke"
 * assertions that verify the embeddings-only index design:
 *
 *   - NATIVE paths (/documents, /memories) keep their content in cortex_nodes.content.
 *   - VIRTUAL-mount index rows (/threads, /skills, /tasks, /uploads, /searches, /gens)
 *     store content = NULL — content resolves LIVE from source at search time.
 *   - /ssh and /favorites are NEVER materialized/embedded into cortex_nodes.
 */

import "server-only";

import { and, eq, inArray, isNull, like, or } from "drizzle-orm";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { chatFolders, chatMessages, chatThreads } from "../../chat/db";
import { ChatMessageRole, ThreadStatus } from "../../chat/enum";
import { studioGenerations } from "../../media/media-studio/db";
import { customSkills } from "../../skills/db";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { cortexNodes } from "../db";
import { drainQueuedEmbeddings, embedNodeNow } from "../embeddings/auto-embed";
import * as embeddingService from "../embeddings/service";
import {
  syncListedSource,
  syncSkillRows,
  syncThreadRows,
} from "../embeddings/sync-listed";
import { upsertVirtualNode } from "../embeddings/sync-virtual";
import { CortexNodeType } from "../enum";
import { cortexEnv } from "../env";
import { indexLiveRoot } from "../store/workspace-index";
import writeEndpoint from "../write/definition";
import searchEndpoint from "./definition";
import { scopedTranslation as searchT } from "./i18n";
import { CortexSearchRepository } from "./repository";

const TEST_PREFIX = "/documents/search-test";
const CLEANUP_PATTERN = `${TEST_PREFIX}%`;

/** Unique sentinel that cannot collide with anything else in the DB. */
const SENTINEL = "zxq-unique-sentinel-9981";

/** Unique slug for the materialized virtual skill row (content NULL contract). */
const SKILL_SLUG = "cortex-search-test-skill-zxq";
/**
 * The test embedding provider maps the thread path, title and search query to
 * the same vector. The excerpt is resolved live from the source thread.
 */
const THREAD_TOKEN = "zxqthreadtoken";
const THREAD_TITLE = `Cortex Search ${THREAD_TOKEN} Thread`;
const UPLOAD_TOKEN = "zxquploadtoken";

/**
 * Both search modes exercise the real database. The provider stub supplies
 * embeddings only for the virtual thread so the native cases exercise FTS.
 */
const SEARCH_TIMEOUT = 60000;

let user: JwtPrivatePayloadType;
let threadId: string | null = null;
let threadPath: string | null = null;
let skillPath: string | null = null;

/** Slugify a title exactly like the threads mount does for path building. */
function slugify(title: string): string {
  return (
    title
      .toLowerCase()
      .replaceAll(/[^a-z0-9]+/g, "-")
      .replaceAll(/^-|-$/g, "")
      .slice(0, 60) || "untitled"
  );
}

async function cleanup(userId: string): Promise<void> {
  await db
    .delete(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        like(cortexNodes.path, CLEANUP_PATTERN),
      ),
    );
}

/**
 * Materialize a virtual /skills index row (content NULL by contract). Insert the
 * source skill, then upsert its cortex_nodes index row via the real sync helper.
 */
async function materializeVirtualSkill(userId: string): Promise<void> {
  await db
    .delete(customSkills)
    .where(
      and(eq(customSkills.userId, userId), eq(customSkills.slug, SKILL_SLUG)),
    );
  await db.insert(customSkills).values({
    slug: SKILL_SLUG,
    userId,
    name: "Cortex Search Test Skill",
    description: "Fixture skill materialized as a content-NULL virtual row.",
    tagline: "Search-test fixture",
    icon: "brain",
    systemPrompt:
      "# Search Test Skill\n\nVirtual-mount storage contract probe.",
    category: SkillCategory.ASSISTANT,
    ownershipType: SkillOwnershipType.USER,
    variants: [
      {
        id: "default",
        modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
        isDefault: true,
      },
    ],
  });

  skillPath = `/skills/${SKILL_SLUG}.md`;
  // upsertVirtualNode persists content=NULL for virtual mounts by contract.
  await upsertVirtualNode(
    userId,
    skillPath,
    "# Search Test Skill\n\nVirtual-mount storage contract probe.",
  );
}

/**
 * Insert a thread and materialize its /threads index row (content NULL), then
 * embed it so the /threads search returns a result with a live-resolved excerpt.
 */
async function materializeVirtualThread(userId: string): Promise<void> {
  const [row] = await db
    .insert(chatThreads)
    .values({
      userId,
      title: THREAD_TITLE,
      rootFolderId: DefaultFolderId.PRIVATE,
      status: ThreadStatus.ACTIVE,
    })
    .returning({ id: chatThreads.id });
  threadId = row?.id ?? null;
  if (!threadId) {
    return;
  }

  const slug = slugify(THREAD_TITLE);
  threadPath = `/threads/${DefaultFolderId.PRIVATE}/${slug}-${threadId}.md`;
  // Index row keeps content NULL (virtual contract); embedding text is the path
  // (carries the token) + a placeholder body so the row becomes searchable.
  await upsertVirtualNode(userId, threadPath, THREAD_TITLE);
  const [created] = await db
    .select({ id: cortexNodes.id })
    .from(cortexNodes)
    .where(
      and(eq(cortexNodes.userId, userId), eq(cortexNodes.path, threadPath)),
    )
    .limit(1);
  expect(created).toBeDefined();
  expect(await embedNodeNow(created.id, threadPath, THREAD_TITLE)).toBe(true);
}

/** Remove materialized skill + thread + their index rows. */
async function deleteVirtualFixtures(userId: string): Promise<void> {
  await db
    .delete(customSkills)
    .where(
      and(eq(customSkills.userId, userId), eq(customSkills.slug, SKILL_SLUG)),
    );
  if (threadId) {
    await db.delete(chatThreads).where(eq(chatThreads.id, threadId));
  }
  await db
    .delete(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        or(
          like(cortexNodes.path, `/skills/${SKILL_SLUG}%`),
          like(cortexNodes.path, "/threads/%"),
        ),
      ),
    );
}

/** Write a file via the real WRITE endpoint; fail the test if it does not stick. */
async function writeFile(path: string, content: string): Promise<void> {
  const res = await sendTestRequest({
    toolExecutionContext: undefined,
    endpoint: writeEndpoint.POST,
    data: { path, content, createParents: true },
    user,
  });
  expect(
    res.success,
    `setup write failed for ${path}: ${res.success ? "" : res.message}`,
  ).toBe(true);
}

describe("Cortex Search E2E", () => {
  let account: E2ECreditUser | undefined;
  let restoreEmbedding: (() => void) | undefined;

  beforeAll(async () => {
    // Off on some installations. Here a chat has its vector.
    cortexEnv.CORTEX_EMBED_CHATS = true;
    // Names count only where a test gives them a vector.
    vi.spyOn(embeddingService, "embedTogether").mockResolvedValue(null);
    const embedding = Array<number>(embeddingService.EMBEDDING_DIMENSIONS).fill(0);
    embedding[0] = 1;
    const provider = vi.spyOn(embeddingService, "generateEmbeddingWithCost");
    provider.mockImplementation((text) =>
      Promise.resolve(
        text.includes(THREAD_TOKEN) || text.includes(UPLOAD_TOKEN)
          ? { embedding, costUsd: 0, reportedCostUsd: 0, fallbackCostUsd: 0 }
          : null,
      ),
    );
    restoreEmbedding = (): void => provider.mockRestore();
    account = await createE2ECreditUser("cortex-search", 0);
    user = account.user;
    await materializeVirtualSkill(user.id);
    await materializeVirtualThread(user.id);
  }, SEARCH_TIMEOUT);

  afterAll(async () => {
    try {
      if (account) {
        await cleanup(account.user.id);
        await deleteVirtualFixtures(account.user.id);
        await account.remove();
      }
    } finally {
      restoreEmbedding?.();
    }
  }, SEARCH_TIMEOUT);

  it("puts the file whose name fits the question before one whose text does", async () => {
    const vector = (...start: number[]): number[] => [
      ...start,
      ...Array<number>(embeddingService.EMBEDDING_DIMENSIONS - start.length).fill(0),
    ];
    const folder = "/documents/search-names";
    const [passing, plan] = [`${folder}/letter.md`, `${folder}/moving-plan.md`];
    const provider = vi.spyOn(embeddingService, "generateEmbeddingWithCost");
    const usual = provider.getMockImplementation();
    provider.mockImplementation((text) =>
      Promise.resolve({
        embedding: text.includes("letter.md")
          ? vector(0.6, 0.8)
          : text.includes("moving-plan.md")
            ? vector(0.5, 0, 0.866)
            : vector(1),
        costUsd: 0,
        reportedCostUsd: 0,
        fallbackCostUsd: 0,
        providerJobIds: [],
      }),
    );
    const names = vi.spyOn(embeddingService, "embedTogether");
    try {
      await writeFile(passing, "Greetings");
      await writeFile(plan, "Dates");
      await drainQueuedEmbeddings();
      const ranked = async (): Promise<string[]> => {
        const res = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: searchEndpoint.GET,
          data: { query: "zxqrelocation", path: folder, maxResults: 10 },
          user,
        });
        return res.success
          ? res.data.results.map(({ resultPath }) => resultPath)
          : [res.message];
      };
      expect(await ranked()).toEqual([passing, plan]);
      names.mockImplementationOnce((texts) =>
        Promise.resolve(
          texts.map((name) =>
            name === "Moving plan" ? vector(0.9, 0.436) : vector(0, 1),
          ),
        ),
      );
      expect(await ranked()).toEqual([plan, passing]);
    } finally {
      if (usual) {
        provider.mockImplementation(usual);
      }
    }
  });

  it("finds historical skill paths under the current listed variant", async () => {
    const slug = `${SKILL_SLUG}-legacy`;
    const question = `${THREAD_TOKEN} legacy skill alias`;
    const [skill] = await db
      .insert(customSkills)
      .values({
        slug,
        userId: user.id,
        name: "Skill alias fixture",
        description: question,
        tagline: "Search fixture",
        icon: "brain",
        category: SkillCategory.ASSISTANT,
        ownershipType: SkillOwnershipType.USER,
        variants: [
          {
            id: "balanced",
            modelSelection: DEFAULT_CHAT_MODEL_SELECTION,
            isDefault: true,
          },
        ],
      })
      .returning({ id: customSkills.id });
    if (!skill) {
      expect.unreachable("Missing skill fixture");
    }
    const paths = [
      `/skills/${slug}.md`,
      `/skills/${skill.id}.md`,
      `/skills/${slug}-balanced.md`,
    ];
    try {
      for (const path of paths) {
        await upsertVirtualNode(user.id, path, question);
        const [node] = await db
          .select({ id: cortexNodes.id })
          .from(cortexNodes)
          .where(and(eq(cortexNodes.userId, user.id), eq(cortexNodes.path, path)));
        if (!node) {
          expect.unreachable("Missing index fixture");
        }
        await embedNodeNow(node.id, path, question);
      }
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: question, path: "/skills", maxResults: 15 },
        user,
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.results.map((hit) => hit.resultPath)).toEqual([
          `/skills/${slug}__balanced`,
        ]);
      }
    } finally {
      await db
        .delete(cortexNodes)
        .where(and(eq(cortexNodes.userId, user.id), inArray(cortexNodes.path, paths)));
      await db.delete(customSkills).where(eq(customSkills.id, skill.id));
    }
  }, SEARCH_TIMEOUT);

  it(
    "keyword search finds a freshly written file by a unique sentinel token",
    async () => {
      const path = `${TEST_PREFIX}/keyword/note.md`;
      const content = `# Notes\n\nThe quick brown fox ${SENTINEL} jumps over the lazy dog.`;
      await writeFile(path, content);

      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: SENTINEL, path: `${TEST_PREFIX}`, maxResults: 20 },
        user,
      });
      expect(
        res.success,
        `search failed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }

      expect(res.data.responseQuery).toBe(SENTINEL);
      expect(res.data.total).toBeGreaterThanOrEqual(1);
      const hit = res.data.results.find((r) => r.resultPath === path);
      expect(hit, `expected a hit for ${path}`).toBeDefined();
      // Excerpt should carry context around the matched token.
      expect(hit ? hit.excerpt.length : 0).toBeGreaterThan(0);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "scopes results by path: only the scoped subdir's file returns",
    async () => {
      const token = "alpha-beta-scope-token";
      const pathA = `${TEST_PREFIX}/scope-a/file.md`;
      const pathB = `${TEST_PREFIX}/scope-b/file.md`;
      await writeFile(pathA, `Subdir A holds the ${token} here.`);
      await writeFile(pathB, `Subdir B also holds the ${token} here.`);

      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: token, path: `${TEST_PREFIX}/scope-a`, maxResults: 20 },
        user,
      });
      expect(
        res.success,
        `scoped search failed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }

      const paths = res.data.results.map((r) => r.resultPath);
      expect(paths).toContain(pathA);
      expect(paths).not.toContain(pathB);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "returns an empty result set (not an error) when nothing matches",
    async () => {
      // Scope to a subdir that has no files at all. Both the FTS and vector
      // branches are path-scoped, so an empty subtree yields zero hits. (A
      // nonsense keyword alone is NOT enough: when embeddings exist, the vector
      // branch returns nearest-neighbor rows regardless of keyword relevance.)
      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: {
          query: "anything-goes-here",
          path: `${TEST_PREFIX}/empty-never-written-subdir`,
          maxResults: 20,
        },
        user,
      });
      expect(
        res.success,
        `empty search must still succeed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }
      expect(res.data.results).toHaveLength(0);
      expect(res.data.total).toBe(0);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "rejects an unsafe path with VALIDATION_ERROR",
    async () => {
      // A SQL LIKE wildcard in a path segment makes isValidPath() reject after
      // normalization, before any search runs.
      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: SENTINEL, path: "/documents/wild%card", maxResults: 20 },
        user,
      });
      expect(res.success, "unsafe path search must fail").toBe(false);
      if (res.success) {
        return;
      }
      expect(res.errorType?.errorCode).toBe(
        ErrorResponseTypes.VALIDATION_ERROR.errorCode,
      );
    },
    SEARCH_TIMEOUT,
  );

  it(
    "reports a valid searchMode and orders results by score descending",
    async () => {
      const token = "ranking-sentinel-token";
      await writeFile(`${TEST_PREFIX}/rank/a.md`, `${token} mentioned once.`);
      await writeFile(
        `${TEST_PREFIX}/rank/b.md`,
        `${token} ${token} ${token} mentioned many times for higher rank.`,
      );

      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: token, path: `${TEST_PREFIX}/rank`, maxResults: 20 },
        user,
      });
      expect(
        res.success,
        `ranking search failed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }

      expect(["hybrid", "keyword"]).toContain(res.data.searchMode);
      for (let i = 0; i + 1 < res.data.results.length; i++) {
        expect(res.data.results[i].score).toBeGreaterThanOrEqual(
          res.data.results[i + 1].score,
        );
      }
    },
    SEARCH_TIMEOUT,
  );

  it(
    "caps the result count at maxResults",
    async () => {
      const token = "capme-sentinel-token";
      for (let i = 0; i < 5; i++) {
        await writeFile(
          `${TEST_PREFIX}/cap/file-${i}.md`,
          `${token} entry ${i}.`,
        );
      }

      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: token, path: `${TEST_PREFIX}/cap`, maxResults: 2 },
        user,
      });
      expect(
        res.success,
        `capped search failed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }
      expect(res.data.results.length).toBeLessThanOrEqual(2);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "resolves a non-empty excerpt for a native /documents hit from the column",
    async () => {
      const token = "excerpt-native-sentinel";
      const path = `${TEST_PREFIX}/excerpt/native.md`;
      const content = `Context before the ${token} marker and context after the marker.`;
      await writeFile(path, content);

      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: token, path: `${TEST_PREFIX}/excerpt`, maxResults: 20 },
        user,
      });
      expect(
        res.success,
        `native excerpt search failed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }

      const hit = res.data.results.find((r) => r.resultPath === path);
      expect(hit, `expected native hit for ${path}`).toBeDefined();
      // Native content lives in the column, so the excerpt is non-empty real text.
      expect(hit ? hit.excerpt.trim().length : 0).toBeGreaterThan(0);
    },
    SEARCH_TIMEOUT,
  );

  // === STORAGE CONTRACT DB-POKES ===

  it(
    "DB-poke: native /documents content IS stored in cortex_nodes.content",
    async () => {
      const path = `${TEST_PREFIX}/storage/native.md`;
      const content = `Native storage contract body ${SENTINEL}.`;
      await writeFile(path, content);

      const rows = await db
        .select({ content: cortexNodes.content })
        .from(cortexNodes)
        .where(and(eq(cortexNodes.userId, user.id), eq(cortexNodes.path, path)))
        .limit(1);

      expect(rows).toHaveLength(1);
      // Contract: native paths persist content in the column (not NULL).
      expect(rows[0].content).not.toBeNull();
      expect(rows[0].content).toBe(content);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "DB-poke: materialized virtual-mount file rows store content = NULL (embeddings-only)",
    async () => {
      // Virtual-mount index rows are an embeddings-only index: their content column
      // is NULL and resolves live from source. Assert on any that exist; otherwise
      // document that none were materialized in this environment.
      const virtualFileRows = await db
        .select({ path: cortexNodes.path, content: cortexNodes.content })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            eq(cortexNodes.nodeType, CortexNodeType.FILE),
            or(
              like(cortexNodes.path, "/threads/%"),
              like(cortexNodes.path, "/skills/%"),
              like(cortexNodes.path, "/tasks/%"),
              like(cortexNodes.path, "/uploads/%"),
              like(cortexNodes.path, "/searches/%"),
              like(cortexNodes.path, "/gens/%"),
            ),
          ),
        );

      // beforeAll materialized a /skills index row, so there MUST be virtual
      // rows here — a missing precondition fails loudly instead of skipping.
      expect(
        virtualFileRows.length,
        "expected ≥1 materialized virtual-mount file row (skill fixture)",
      ).toBeGreaterThanOrEqual(1);
      // Every materialized virtual-mount file row must keep content NULL.
      for (const row of virtualFileRows) {
        expect(
          row.content,
          `virtual row ${row.path} must store NULL content`,
        ).toBeNull();
      }

      // Cross-check via a NULL-filtered count: it must equal the total set.
      const nullRows = await db
        .select({ path: cortexNodes.path })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            eq(cortexNodes.nodeType, CortexNodeType.FILE),
            isNull(cortexNodes.content),
            or(
              like(cortexNodes.path, "/threads/%"),
              like(cortexNodes.path, "/skills/%"),
              like(cortexNodes.path, "/tasks/%"),
              like(cortexNodes.path, "/uploads/%"),
              like(cortexNodes.path, "/searches/%"),
              like(cortexNodes.path, "/gens/%"),
            ),
          ),
        );
      expect(nullRows.length).toBe(virtualFileRows.length);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "DB-poke: /ssh is never materialized or embedded into cortex_nodes",
    async () => {
      // SSH browses live filesystems; it is excluded from EMBEDDABLE_MOUNTS by
      // construction, so it must never produce a cortex_nodes index row.
      const sshRows = await db
        .select({ id: cortexNodes.id })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            like(cortexNodes.path, "/ssh/%"),
          ),
        );
      expect(sshRows).toHaveLength(0);

      // /favorites is likewise never materialized (thin pointers, resolved live).
      const favRows = await db
        .select({ id: cortexNodes.id })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            like(cortexNodes.path, "/favorites/%"),
          ),
        );
      expect(favRows).toHaveLength(0);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "virtual-mount search (/threads) returns non-empty excerpts resolved live",
    async () => {
      // beforeAll embedded a /threads index row for the query's unique token.
      const res = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: searchEndpoint.GET,
        data: { query: THREAD_TOKEN, path: "/threads", maxResults: 10 },
        user,
      });
      expect(
        res.success,
        `/threads search failed: ${res.success ? "" : res.message}`,
      ).toBe(true);
      if (!res.success) {
        return;
      }

      expect(res.data.searchMode).toBe("hybrid");
      // The fixture thread MUST surface — a missing result fails loudly rather
      // than skipping, surfacing a broken virtual-mount index or embed path.
      expect(
        res.data.results.length,
        "expected ≥1 /threads hit for the materialized fixture thread",
      ).toBeGreaterThanOrEqual(1);
      expect(
        threadPath,
        "fixture thread path must have been materialized in beforeAll",
      ).not.toBeNull();
      const fixtureHit = res.data.results.find(
        (r) => r.resultPath === threadPath,
      );
      expect(
        fixtureHit,
        `expected the fixture thread (${threadPath}) among /threads results`,
      ).toBeDefined();
      expect(fixtureHit?.excerpt).toContain(THREAD_TITLE);

      // Even though stored content is NULL for virtual rows, excerpts are resolved
      // live from source via resolveExcerpts, so they must be non-empty.
      for (const r of res.data.results) {
        expect(
          r.excerpt.trim().length,
          `virtual hit ${r.resultPath} should have a live-resolved excerpt`,
        ).toBeGreaterThan(0);
      }
    },
    SEARCH_TIMEOUT,
  );

  it(
    "finds a renamed chat in a nested folder, once, where the listings show it",
    async () => {
      const [outer] = await db
        .insert(chatFolders)
        .values({
          userId: user.id,
          name: "Outer",
          rootFolderId: DefaultFolderId.PRIVATE,
        })
        .returning({ id: chatFolders.id });
      const [inner] = await db
        .insert(chatFolders)
        .values({
          userId: user.id,
          name: "Inner",
          rootFolderId: DefaultFolderId.PRIVATE,
          parentId: outer?.id,
        })
        .returning({ id: chatFolders.id });
      // The search row keeps the path it was written with.
      await db
        .update(chatThreads)
        .set({ folderId: inner?.id, title: "Renamed since" })
        .where(eq(chatThreads.id, threadId ?? ""));

      for (const path of ["/", "/threads"]) {
        const res = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: searchEndpoint.GET,
          data: { query: THREAD_TOKEN, path, maxResults: 10 },
          user,
        });
        const hits = res.success
          ? res.data.results.filter((r) => r.resultPath.includes(threadId ?? "?"))
          : [];
        expect(hits.map((r) => r.resultPath)).toEqual([
          `/threads/${DefaultFolderId.PRIVATE}/${outer?.id}/${inner?.id}/renamed-since-${threadId}.md`,
        ]);
        expect(hits[0]?.excerpt.trim()).not.toBe("");
      }
    },
    SEARCH_TIMEOUT,
  );

  it(
    "finds an uploaded file under the path the listings show, whatever its name",
    async () => {
      const [chat] = await db
        .insert(chatThreads)
        .values({
          userId: user.id,
          title: "Files",
          rootFolderId: DefaultFolderId.PRIVATE,
          status: ThreadStatus.ACTIVE,
        })
        .returning({ id: chatThreads.id });
      if (!chat) {
        expect.unreachable("no chat");
      }
      const attachments = [
        { filename: `${UPLOAD_TOKEN}.png`, mimeType: "image/png" },
        {
          filename: `${UPLOAD_TOKEN} Plan (v2).DOCX`,
          mimeType:
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        },
        {
          filename: `${UPLOAD_TOKEN} slides.odp`,
          mimeType: "application/vnd.oasis.opendocument.presentation",
        },
      ];
      await db.insert(chatMessages).values({
        threadId: chat.id,
        role: ChatMessageRole.USER,
        content: "",
        metadata: {
          attachments: attachments.map((file) => ({
            ...file,
            id: crypto.randomUUID(),
            url: `https://example.com/${encodeURIComponent(file.filename)}`,
            size: 1,
          })),
        },
      });
      const find = async (): Promise<string[]> => {
        const res = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: searchEndpoint.GET,
          data: { query: UPLOAD_TOKEN, path: "/uploads", maxResults: 10 },
          user,
        });
        return res.success
          ? res.data.results.map((hit) => hit.resultPath).toSorted()
          : [res.message];
      };
      const listed = (
        await indexLiveRoot(user.id, "/uploads", [chat.id])
      ).entries
        .filter((entry) => entry.nodeType === "file")
        .map((entry) => entry.path)
        .toSorted();
      expect(listed).toHaveLength(3);

      await syncThreadRows(chat.id, {
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
        logger: createEndpointLogger(false, "en-US"),
      });
      const written = await db
        .select({ id: cortexNodes.id, path: cortexNodes.path })
        .from(cortexNodes)
        .where(
          and(
            eq(cortexNodes.userId, user.id),
            like(cortexNodes.path, "/uploads/%"),
          ),
        );
      expect(written.map((row) => row.path).toSorted()).toEqual(listed);
      for (const row of written) {
        await embedNodeNow(row.id, row.path, UPLOAD_TOKEN);
      }
      expect(await find()).toEqual(listed);

      // Rows of earlier releases spelled the file name with its dot.
      const [image] = written.filter((row) => row.path.includes("/images/"));
      await db
        .update(cortexNodes)
        .set({ path: image.path.replace(/-png\.md$/, ".png.md") })
        .where(eq(cortexNodes.id, image.id));
      expect(await find()).toEqual(listed);
    },
    SEARCH_TIMEOUT,
  );

  it(
    "finds chats and their files by words, without one embedding call, while chats are not embedded",
    async () => {
      const [chat] = await db
        .insert(chatThreads)
        .values({
          userId: user.id,
          title: "समुद्र Lighthouse",
          description: "Paint for the harbour door",
          rootFolderId: DefaultFolderId.PRIVATE,
          status: ThreadStatus.ACTIVE,
        })
        .returning({ id: chatThreads.id });
      if (!chat) {
        expect.unreachable("no chat");
      }
      await db.insert(chatMessages).values({
        threadId: chat.id,
        role: ChatMessageRole.USER,
        content: "",
        metadata: {
          attachments: [
            {
              id: crypto.randomUUID(),
              url: "https://example.com/lantern.png",
              filename: "Old lantern.png",
              mimeType: "image/png",
              size: 1,
            },
          ],
        },
      });
      const find = async (query: string, path: string): Promise<string[]> => {
        const res = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: searchEndpoint.GET,
          data: { query, path, maxResults: 10 },
          user,
        });
        return res.success
          ? res.data.results.map((hit) => hit.resultPath)
          : [res.message];
      };
      const ownRows = and(
        eq(cortexNodes.userId, user.id),
        like(cortexNodes.path, `%${chat.id}%`),
      );
      const provider = vi.spyOn(embeddingService, "generateEmbeddingWithCost");
      provider.mockClear();
      cortexEnv.CORTEX_EMBED_CHATS = false;
      try {
        await syncThreadRows(chat.id, {
          toolExecutionContext: makeHeadlessContext(
            undefined,
            undefined,
            "UTC",
          ),
          logger: createEndpointLogger(false, "en-US"),
        });
        await drainQueuedEmbeddings();
        const rows = await db
          .select({ embedding: cortexNodes.embedding })
          .from(cortexNodes)
          .where(ownRows);
        expect(rows).toEqual([{ embedding: null }, { embedding: null }]);
        for (const words of ["समुद्र", "painting harbour"]) {
          expect(await find(words, "/threads")).toEqual([
            expect.stringContaining(chat.id),
          ]);
        }
        expect(await find("lantern", "/uploads")).toEqual([
          expect.stringMatching(/old-lantern-png\.md$/),
        ]);
        expect(provider).not.toHaveBeenCalled();
      } finally {
        cortexEnv.CORTEX_EMBED_CHATS = true;
        await db.delete(chatThreads).where(eq(chatThreads.id, chat.id));
      }
    },
    SEARCH_TIMEOUT,
  );

  it(
    "finds one of every kind the real code writes, and reports a row no listing shows",
    async () => {
      const token = `${UPLOAD_TOKEN}every`;
      const logger = createEndpointLogger(false, "en-US");
      const errors = vi
        .spyOn(logger, "error")
        .mockImplementation(() => undefined);
      const context = {
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
        logger,
      };
      const [chat] = await db
        .insert(chatThreads)
        .values({
          userId: user.id,
          title: `Chat ${token}`,
          rootFolderId: DefaultFolderId.PRIVATE,
          status: ThreadStatus.ACTIVE,
        })
        .returning({ id: chatThreads.id });
      if (!chat) {
        expect.unreachable("no chat");
      }
      const call = { toolCallId: "x", creditsUsed: 0, isDeferred: false };
      await db.insert(chatMessages).values([
        {
          threadId: chat.id,
          role: ChatMessageRole.USER,
          content: "",
          metadata: {
            attachments: [
              {
                id: "a",
                url: "https://example.com/a.pdf",
                filename: `My ${token} (1).PDF`,
                mimeType: "application/pdf",
                size: 1,
              },
            ],
          },
        },
        {
          threadId: chat.id,
          role: ChatMessageRole.TOOL,
          content: null,
          metadata: {
            toolCall: {
              ...call,
              toolName: "web-search",
              args: { query: `Search ${token}?` },
              result: { results: [] },
            },
          },
        },
        {
          threadId: chat.id,
          role: ChatMessageRole.TOOL,
          content: null,
          metadata: {
            toolCall: {
              ...call,
              toolName: "execute-tool",
              args: {
                toolName: "web-search",
                input: { query: `Via ${token}` },
              },
              result: { result: { results: [] } },
            },
          },
        },
        {
          threadId: chat.id,
          role: ChatMessageRole.TOOL,
          content: null,
          metadata: {
            toolCall: {
              ...call,
              toolName: "generate_image",
              args: { prompt: `Image, ${token}` },
              result: {
                imageUrl: "https://example.com/i.png",
                creditCost: 0,
                modelUsed: "x",
              },
            },
          },
        },
      ]);
      await syncThreadRows(chat.id, context);

      const [video] = await db
        .insert(studioGenerations)
        .values({
          userId: user.id,
          kind: "video",
          model: "x",
          title: `Video ${token}`,
          status: "completed",
          url: "https://example.com/v.mp4",
        })
        .returning({ id: studioGenerations.id });
      await syncListedSource(
        { userId: user.id, root: "/gens", ids: [video?.id ?? ""] },
        context,
      );

      await db
        .update(customSkills)
        .set({ systemPrompt: `Rules ${token}` })
        .where(
          and(
            eq(customSkills.userId, user.id),
            eq(customSkills.slug, SKILL_SLUG),
          ),
        );
      await syncSkillRows(user.id, SKILL_SLUG, context);
      expect(errors.mock.calls).toEqual([]);

      const written = await db
        .select({ id: cortexNodes.id, path: cortexNodes.path })
        .from(cortexNodes)
        .where(eq(cortexNodes.userId, user.id));
      for (const row of written) {
        if (row.path.includes(token) || row.path.includes(SKILL_SLUG)) {
          await embedNodeNow(row.id, row.path, token);
        }
      }
      const find = async (): Promise<string[]> => {
        const result = await CortexSearchRepository.search({
          userId: user.id,
          user,
          query: token,
          path: "/",
          maxResults: 20,
          logger,
          t: searchT.scopedT("en-US").t,
          locale: "en-US",
          toolExecutionContext: context.toolExecutionContext,
        });
        const paths = result.success
          ? result.data.results.map((hit) => hit.resultPath)
          : [result.message];
        return paths
          .filter((path) => path.includes(token) || path.includes(SKILL_SLUG))
          .toSorted();
      };
      const slug = token;
      const kinds = [
        expect.stringMatching(new RegExp(`^/gens/images/.*image-${slug}-`)),
        expect.stringMatching(new RegExp(`^/gens/video/.*video-${slug}-`)),
        expect.stringMatching(new RegExp(`^/searches/.*search-${slug}-`)),
        expect.stringMatching(new RegExp(`^/searches/.*via-${slug}-`)),
        `/skills/${SKILL_SLUG}`,
        `/threads/private/chat-${slug}-${chat.id}.md`,
        expect.stringMatching(new RegExp(`^/uploads/.*/my-${slug}-1-pdf`)),
      ];
      expect(await find()).toEqual(kinds);
      expect(errors.mock.calls).toEqual([]);

      const [image] = written.filter((row) =>
        row.path.startsWith("/gens/images"),
      );
      await db
        .update(cortexNodes)
        .set({
          path: image.path.replace(/[0-9a-f]{12}\.md$/, "000000000000.md"),
        })
        .where(eq(cortexNodes.id, image.id));
      expect(await find()).toEqual(kinds.slice(1));
      expect(errors.mock.calls).toEqual([
        [
          "Cortex search dropped a hit that no listing shows",
          { root: "gens", dropped: 1 },
        ],
      ]);
      const skill = written.find((row) => row.path === `/skills/${SKILL_SLUG}.md`);
      if (!skill) {
        expect.unreachable("no indexed skill");
      }
      errors.mockClear();
      await db
        .update(cortexNodes)
        .set({ path: `/skills/default/${SKILL_SLUG}.md` })
        .where(eq(cortexNodes.id, skill.id));
      expect(await find()).toEqual(kinds.filter((_, index) => index !== 0 && index !== 4));
      expect(errors.mock.calls).toEqual(
        expect.arrayContaining([
          [
            "Cortex search dropped a hit that no listing shows",
            {
              root: "skills",
              dropped: 1,
              refusalDetail: {
                legacyDefaultCount: 1,
                mergedVariantCount: 0,
                uuidCount: 0,
                ambiguousAliasCount: 0,
              },
            },
          ],
        ]),
      );

      const upload = written.find(
        (row) => row.path.startsWith("/uploads/") && row.path.includes(chat.id),
      );
      if (!upload) {
        expect.unreachable("no indexed upload");
      }
      const uploadRow = db
        .select()
        .from(cortexNodes)
        .where(eq(cortexNodes.id, upload.id));
      const [indexed] = await uploadRow;
      if (!indexed) {
        expect.unreachable("no upload row");
      }
      const stalePath = upload.path.replace(/\.md$/, "-removed.md");
      for (const { path, deletedChatCount, missingListedUploadCount } of [
        {
          path: stalePath,
          deletedChatCount: 0,
          missingListedUploadCount: 1,
        },
        {
          path: stalePath.replace(chat.id, crypto.randomUUID()),
          deletedChatCount: 1,
          missingListedUploadCount: 0,
        },
      ]) {
        errors.mockClear();
        await db.delete(cortexNodes).where(eq(cortexNodes.id, upload.id));
        await db.insert(cortexNodes).values({ ...indexed, path });
        expect(await find()).toEqual(
          kinds.filter((_, index) => index !== 0 && index !== 4 && index !== 6),
        );
        expect(errors.mock.calls).toContainEqual([
          "Cortex search dropped a hit that no listing shows",
          {
            root: "uploads",
            dropped: 1,
            refusalDetail: {
              invalidUploadPathCount: 0,
              deletedChatCount,
              otherOwnerCount: 0,
              incognitoChatCount: 0,
              missingListedUploadCount,
            },
          },
        ]);
        // Reported once: the row is gone and takes no place in the next search.
        expect(await uploadRow).toEqual([]);
        errors.mockClear();
        await find();
        expect(errors.mock.calls).not.toContainEqual([
          "Cortex search dropped a hit that no listing shows",
          expect.objectContaining({ root: "uploads" }),
        ]);
      }
    },
    SEARCH_TIMEOUT,
  );
});

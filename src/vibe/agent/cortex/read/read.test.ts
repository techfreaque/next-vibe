/**
 * Cortex Read Endpoint — End-to-End Tests
 *
 * Drives the real READ endpoint via sendTestRequest. State is set up exclusively
 * through the real WRITE endpoint, and virtual-mount discovery goes through the
 * real LIST endpoint. DB access on cortexNodes is limited to isolation cleanup.
 */

import "server-only";

import { and, eq, like } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { DEFAULT_CHAT_MODEL_SELECTION } from "../../ai-stream/constants";
import { customSkills } from "../../skills/db";
import { SkillCategory, SkillOwnershipType } from "../../skills/enum";
import { cortexNodes } from "../db";
import listEndpoint from "../list/definition";
import writeEndpoint from "../write/definition";
import readEndpoint from "./definition";
import {
  CORTEX_READ_MAX_BYTES,
  readLineRange,
} from "./line-range";

const TEST_PREFIX = "/documents/read-test";
const CLEANUP_PATTERN = `${TEST_PREFIX}%`;

/** Unique slug for the skill this suite materializes so /skills always has a file. */
const SKILL_SLUG = "cortex-read-test-skill-zxq";
const SKILL_SYSTEM_PROMPT =
  "# Read Test Skill\n\nThis skill exists so the /skills mount always has a readable file.";

let user: JwtPrivatePayloadType;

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

/** Insert a custom skill so the /skills virtual mount always lists a file. */
async function createTestSkill(userId: string): Promise<void> {
  await db
    .delete(customSkills)
    .where(
      and(eq(customSkills.userId, userId), eq(customSkills.slug, SKILL_SLUG)),
    );
  await db.insert(customSkills).values({
    slug: SKILL_SLUG,
    userId,
    name: "Cortex Read Test Skill",
    description: "Fixture skill that guarantees a readable /skills file.",
    tagline: "Read-test fixture",
    icon: "brain",
    systemPrompt: SKILL_SYSTEM_PROMPT,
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
}

/** Remove the materialized skill + its embedding index row. */
async function deleteTestSkill(userId: string): Promise<void> {
  await db
    .delete(customSkills)
    .where(
      and(eq(customSkills.userId, userId), eq(customSkills.slug, SKILL_SLUG)),
    );
  await db
    .delete(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        like(cortexNodes.path, `/skills/${SKILL_SLUG}%`),
      ),
    );
}

/** Write a file via the real WRITE endpoint; fails the test if it does not stick. */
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

describe("Cortex Read E2E", () => {
  beforeAll(async () => {
    user = await resolveTestAdminUser();
    await cleanup(user.id);
    await createTestSkill(user.id);
  });

  afterAll(async () => {
    if (user) {
      await cleanup(user.id);
      await deleteTestSkill(user.id);
    }
  });

  it("reads a freshly written document with exact content and metadata", async () => {
    const path = `${TEST_PREFIX}/basic.md`;
    const content = "# Notes\n\nStay sharp. Ship it.";
    await writeFile(path, content);

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path },
      user,
    });
    expect(res.success, `read failed: ${res.success ? "" : res.message}`).toBe(
      true,
    );
    if (!res.success) {
      return;
    }

    expect(res.data.responsePath).toBe(path);
    expect(res.data.content).toBe(content);
    expect(res.data.nodeType).toBe("file");
    expect(res.data.readonly).toBe(false);
    expect(res.data.truncated).toBe(false);
    expect(res.data.size).toBe(Buffer.byteLength(content, "utf8"));
    expect(res.data.size).toBeGreaterThan(0);
    // The test transport hands back the JSON wire value (ISO string), so
    // assert it parses to a real date rather than the in-process Date type.
    expect(Number.isNaN(new Date(res.data.updatedAt).getTime())).toBe(false);
  });

  it("pages a long file by maxLines, honoring explicit line counts", async () => {
    const path = `${TEST_PREFIX}/long.md`;
    const total = 250;
    const lines = [...Array(total).keys()].map((i) => `line ${i + 1}`);
    const full = lines.join("\n");
    await writeFile(path, full);

    // Sanity: full read is not truncated and carries every line.
    const fullRes = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path },
      user,
    });
    expect(
      fullRes.success,
      `full read failed: ${fullRes.success ? "" : fullRes.message}`,
    ).toBe(true);
    if (!fullRes.success) {
      return;
    }
    expect(fullRes.data.truncated).toBe(false);
    expect(fullRes.data.content.split("\n")).toHaveLength(total);

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, maxLines: 5 },
      user,
    });
    expect(
      res.success,
      `truncated read failed: ${res.success ? "" : res.message}`,
    ).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.truncated).toBe(true);
    expect(res.data.content).toBe(lines.slice(0, 5).join("\n"));
    expect(res.data.page?.next).toEqual({ startLine: 6, startByte: 0 });

    const large = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, startLine: 11, maxLines: 210 },
      user,
    });
    expect(large.success).toBe(true);
    if (!large.success) {
      return;
    }
    expect(large.data.content).toBe(
      lines.slice(10, 220).join("\n"),
    );
    expect(large.data.totalLines).toBe(lines.length);

    // Past the end the answer is empty but names the line count, so the
    // caller stops probing (prod 2026-12-19 T-160: startLine 30000..140000).
    const pastEnd = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, startLine: 30_000, maxLines: 8 },
      user,
    });
    expect(pastEnd.success).toBe(true);
    if (!pastEnd.success) {
      return;
    }
    expect(pastEnd.data.content).toBe("");
    expect(pastEnd.data.totalLines).toBe(lines.length);
    expect(pastEnd.data.page).toBeUndefined();
  });

  it("honors a one-line request on a short file", async () => {
    const path = `${TEST_PREFIX}/short-note.md`;
    const lines = [...Array(30).keys()].map((i) => `rule ${i + 1}`);
    await writeFile(path, lines.join("\n"));
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, maxLines: 1 },
      user,
    });
    expect(res.success).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.truncated).toBe(true);
    expect(res.data.content).toBe(lines[0]);
    expect(res.data.page?.next).toEqual({ startLine: 2, startByte: 0 });
    expect(res.data.totalLines).toBe(30);
  });

  // The logged shape { path, query } (prod 2027-01-02), which was refused.
  it("filters a file by query, as fetch-url filters a page", async () => {
    const path = `${TEST_PREFIX}/query.md`;
    await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: writeEndpoint.POST,
      data: {
        path,
        content: "alpha section\n\nneedle section\n\nomega section",
        createParents: true,
      },
      user,
    });

    const matched = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, query: "needle" },
      user,
    });
    expect(matched.success && matched.data.content).toBe("needle section");
    expect(matched.success && matched.data.truncated).toBe(true);
    expect(matched.success && matched.data.page).toBeUndefined();

    const absent = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, query: "absent" },
      user,
    });
    expect(absent.success && absent.data.content).toContain("omega section");
    expect(absent.success && absent.data.note).toContain("absent");
  });

  it("reads an inclusive startLine..endLine range, as cortex-edit takes it", async () => {
    const path = `${TEST_PREFIX}/range.md`;
    const lines = [...Array(20).keys()].map((i) => `line ${i + 1}`);
    await writeFile(path, lines.join("\n"));

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, startLine: 4, endLine: 6 },
      user,
    });
    expect(res.success, res.success ? "" : res.message).toBe(true);
    if (!res.success) {
      return;
    }
    expect(res.data.content).toContain("line 4");
    expect(res.data.content).toContain("line 6");
    expect(res.data.content).not.toContain("line 7");
    expect(res.data.content).not.toContain("line 3\n");

    const backwards = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path, startLine: 6, endLine: 4 },
      user,
    });
    expect(backwards).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(backwards.success ? "" : backwards.message).toContain(
      "endLine 4 comes before startLine 6",
    );
  });

  it("rejects reading a native document directory with VALIDATION_ERROR", async () => {
    // Writing a child auto-creates the parent dir node in the document workspace.
    const childPath = `${TEST_PREFIX}/dir-probe/child.md`;
    await writeFile(childPath, "child content");

    const dirPath = `${TEST_PREFIX}/dir-probe`;
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: dirPath },
      user,
    });
    // Document-workspace dirs are not readable as files — read returns a
    // validation error (only virtual mounts render a directory listing).
    expect(res.success, "reading a document dir must fail").toBe(false);
    if (res.success) {
      return;
    }
    expect(res.errorType?.errorCode).toBe(
      ErrorResponseTypes.VALIDATION_ERROR.errorCode,
    );
  });

  it("returns NOT_FOUND for a never-written document path", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: `${TEST_PREFIX}/does-not-exist-xyz.md` },
      user,
    });
    expect(res.success, "reading a missing file must fail").toBe(false);
    if (res.success) {
      return;
    }
    expect(res.errorType?.errorCode).toBe(
      ErrorResponseTypes.NOT_FOUND.errorCode,
    );
  });

  it("reads a virtual-mount /skills file resolved live from source", async () => {
    const listRes = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: listEndpoint.GET,
      data: { path: "/skills" },
      user,
    });
    expect(
      listRes.success,
      `skills list failed: ${listRes.success ? "" : listRes.message}`,
    ).toBe(true);
    if (!listRes.success) {
      return;
    }

    // The suite materializes a custom skill in beforeAll, so the mount must
    // always expose at least one readable file — never skip.
    const fileEntry = listRes.data.entries.find(
      (entry) => entry.nodeType === "file",
    );
    expect(
      fileEntry,
      "a /skills file must exist (test skill was materialized in beforeAll)",
    ).toBeDefined();
    if (!fileEntry) {
      return;
    }

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: fileEntry.entryPath },
      user,
    });
    expect(
      res.success,
      `skill read failed: ${res.success ? "" : res.message}`,
    ).toBe(true);
    if (!res.success) {
      return;
    }

    expect(res.data.responsePath).toBe(fileEntry.entryPath);
    expect(res.data.nodeType).toBe("file");
    expect(res.data.content.length).toBeGreaterThan(0);
    // /skills is a write-through mount, so its files report readonly=false.
    expect(res.data.readonly).toBe(false);
    expect(res.data.size).toBe(Buffer.byteLength(res.data.content, "utf8"));
  });

  it("reads a read-only virtual-mount directory listing (/threads)", async () => {
    // /threads is a virtual mount that is NOT write-through. Reading the mount
    // root renders a directory listing with readonly=true and nodeType=dir.
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path: "/threads" },
      user,
    });
    expect(
      res.success,
      `/threads read failed: ${res.success ? "" : res.message}`,
    ).toBe(true);
    if (!res.success) {
      return;
    }

    expect(res.data.responsePath).toBe("/threads");
    expect(res.data.nodeType).toBe("dir");
    expect(res.data.readonly).toBe(true);
    // Listing summary is rendered as markdown headed by the path.
    expect(res.data.content).toContain("/threads");
  });

  it("reports UTF-8 byte size for multibyte content", async () => {
    const path = `${TEST_PREFIX}/multibyte.md`;
    const content = "café 日本";
    await writeFile(path, content);

    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: readEndpoint.GET,
      data: { path },
      user,
    });
    expect(res.success, `read failed: ${res.success ? "" : res.message}`).toBe(
      true,
    );
    if (!res.success) {
      return;
    }

    const byteLength = Buffer.byteLength(content, "utf8");
    // Byte length exceeds the JS string length for multibyte characters.
    expect(byteLength).toBeGreaterThan(content.length);
    expect(res.data.content).toBe(content);
    expect(res.data.size).toBe(byteLength);
  });

  it("caps oversized default reads at CORTEX_READ_MAX_BYTES while keeping explicit Infinity reads unbounded", () => {
    const line = "x".repeat(100);
    const lineCount = Math.ceil((CORTEX_READ_MAX_BYTES + 5_000) / 101);
    const huge = Array.from({ length: lineCount }, () => line).join("\n");

    const bounded = readLineRange(huge, {});
    expect(bounded.truncated).toBe(true);
    expect(bounded.content.length).toBeLessThanOrEqual(CORTEX_READ_MAX_BYTES);
    expect(bounded.content.length).toBeGreaterThan(
      Math.floor(CORTEX_READ_MAX_BYTES * 0.8),
    );
    expect(bounded.content.endsWith(line)).toBe(true);

    const download = readLineRange(huge, {
      maxBytes: Number.POSITIVE_INFINITY,
    });
    expect(download.truncated).toBe(false);
    expect(download.content).toBe(huge);
  });
  it("resumes a byte-limited long line without splitting a UTF-8 character", () => {
    const source = "🦉🦉🦉\nlast";
    const first = readLineRange(source, { maxBytes: 9 });
    expect(first.content).toBe("🦉🦉");
    expect(first.page?.returnedBytes).toBe(8);
    expect(first.page?.next).toEqual({ startLine: 1, startByte: 8 });

    const second = readLineRange(source, { ...first.page?.next, maxBytes: 9 });
    expect(second.content).toBe("🦉\nlast");
    expect(second.page?.next).toBeUndefined();

    const unaligned = readLineRange(source, { startByte: 1 });
    expect(unaligned.content).toBe("");
    expect(unaligned.page).toBeUndefined();
  });

});

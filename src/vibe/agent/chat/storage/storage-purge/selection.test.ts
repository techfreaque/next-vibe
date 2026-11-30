/**
 * Storage purge matching: a file belongs to a job by namespace, uploader or
 * lead; unsafe metadata (path escapes) is never deleted.
 */
import { describe, expect, it } from "bun:test";

import type { FileMetadata } from "../index";
import { buildPurgeIndex, isSafeStoredFile, matchPurgeJob } from "./selection";

const USER = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const LEAD = "bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb";
const THREAD = "cccccccc-cccc-4ccc-8ccc-cccccccccccc";
const OTHER = "dddddddd-dddd-4ddd-8ddd-dddddddddddd";

const index = buildPurgeIndex([
  { jobId: "job-account", userId: USER, leadIds: [], threadIds: [THREAD] },
  { jobId: "job-lead", userId: null, leadIds: [LEAD], threadIds: [] },
]);

function file(overrides: Partial<FileMetadata>): FileMetadata {
  return {
    id: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee",
    filename: "eeeeeeee-eeee-4eee-8eee-eeeeeeeeeeee.png",
    originalFilename: "a.png",
    mimeType: "image/png",
    size: 10,
    uploadedAt: new Date(),
    threadId: OTHER,
    ...overrides,
  };
}

describe("storage purge matching", () => {
  it("matches every file in a deleted thread namespace", () => {
    expect(matchPurgeJob(file({ threadId: THREAD }), index)).toBe("job-account");
  });

  it("matches files the deleted account uploaded anywhere", () => {
    expect(
      matchPurgeJob(file({ uploadedBy: USER.toUpperCase() }), index),
    ).toBe("job-account");
  });

  it("matches files of purged leads", () => {
    expect(matchPurgeJob(file({ leadId: LEAD }), index)).toBe("job-lead");
  });

  it("leaves everything else alone", () => {
    expect(matchPurgeJob(file({}), index)).toBeNull();
    expect(matchPurgeJob(file({ uploadedBy: OTHER, leadId: OTHER }), index)).toBeNull();
  });

  it("rejects metadata that would escape its namespace", () => {
    expect(isSafeStoredFile(file({ threadId: OTHER }), OTHER)).toBe(true);
    expect(isSafeStoredFile(file({ threadId: THREAD }), OTHER)).toBe(false);
    expect(isSafeStoredFile(file({ filename: "../x.png" }), OTHER)).toBe(false);
    expect(isSafeStoredFile(file({ id: "a/b" }), OTHER)).toBe(false);
  });
});

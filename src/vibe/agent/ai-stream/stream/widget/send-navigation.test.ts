import { expect, it } from "bun:test";

import {
  getCommittedThreadUrl,
  ownsSendNavigation,
  shouldWarnOnNavigationRevert,
} from "./send-navigation";
import { shouldWarnOnThreadRollback } from "../hooks/send-message";
import type { StreamFailure } from "../hooks/use-ai-stream";

it("restores the failed send only while it owns the active composer", () => {
  const original = {
    activeThreadId: null,
    currentRootFolderId: "private",
    currentSubFolderId: null,
  };
  const adopted = { ...original, activeThreadId: "optimistic-thread" };
  expect(ownsSendNavigation(adopted, original, "optimistic-thread")).toBe(true);
  expect(ownsSendNavigation(original, original, null)).toBe(true);
  expect(
    ownsSendNavigation(
      { ...adopted, activeThreadId: "later-thread" },
      original,
      "optimistic-thread",
    ),
  ).toBe(false);
  expect(
    ownsSendNavigation(
      { ...original, currentSubFolderId: "other-folder" },
      original,
      null,
    ),
  ).toBe(false);
});

it("publishes a newly created thread only after acknowledgement and while it is active", () => {
  const navigation = {
    activeThreadId: "committed-thread",
    currentRootFolderId: "private",
    currentSubFolderId: "subfolder",
  };
  const pending = { success: false, createdThreadId: "committed-thread" };
  const committed = { ...pending, success: true };
  expect(getCommittedThreadUrl("en-US", navigation, pending)).toBeNull();
  expect(getCommittedThreadUrl("en-US", navigation, committed)).toBe(
    "/en-US/threads/private/subfolder/committed-thread",
  );
  expect(
    getCommittedThreadUrl(
      "en-US",
      { ...navigation, isEmbedded: true },
      committed,
    ),
  ).toBeNull();
  expect(
    getCommittedThreadUrl(
      "en-US",
      { ...navigation, activeThreadId: "different-thread" },
      committed,
    ),
  ).toBeNull();
});

it("suppresses duplicate rollback warnings only when startStream already logged requestId on the owned thread", () => {
  expect(
    shouldWarnOnNavigationRevert(true, {
      stage: "transport",
      requestId: "req-1",
    }),
  ).toBe(false);
  expect(
    shouldWarnOnNavigationRevert(true, {
      stage: "non-api-response",
      requestId: "req-2",
    }),
  ).toBe(false);
  expect(
    shouldWarnOnNavigationRevert(true, {
      stage: "server-rejection",
      requestId: "req-3",
      errorCode: 402,
    }),
  ).toBe(false);
  expect(
    shouldWarnOnNavigationRevert(false, {
      stage: "transport",
      requestId: "req-1",
    }),
  ).toBe(true);
  expect(shouldWarnOnNavigationRevert(true, { stage: "consent" })).toBe(true);
  expect(shouldWarnOnNavigationRevert(true, undefined)).toBe(true);
});

it("treats a Stop during the upload as the reason for the rollback", () => {
  // Prod dfc9c9a5 / 834fc1ca: Stop while the attachments uploaded.
  expect(shouldWarnOnNavigationRevert(true, { stage: "user-cancel" })).toBe(
    false,
  );
  expect(
    shouldWarnOnNavigationRevert(true, {
      stage: "user-cancel",
      requestId: "req-4",
    }),
  ).toBe(false);
  expect(shouldWarnOnNavigationRevert(false, { stage: "user-cancel" })).toBe(
    true,
  );
  expect(shouldWarnOnThreadRollback({ stage: "user-cancel" })).toBe(false);
  expect(shouldWarnOnThreadRollback({ stage: "model-choice" })).toBe(false);
  expect(shouldWarnOnThreadRollback(undefined)).toBe(true);
});

it("names why a send stopped before its request, and warns only when nothing else explained it", () => {
  // Prod bi-ux8oFff0uamDP / D79cjQ-1NSaaFPkm 12-19: a gone attachment
  // (counted as CHAT_ATTACHMENT_FILE_GONE, toast) rolled back as an
  // unexplained "Stream failed".
  const selfReported: StreamFailure["stage"][] = [
    "attachment-unreadable",
    "client-error",
  ];
  for (const stage of selfReported) {
    expect(shouldWarnOnThreadRollback({ stage })).toBe(false);
    expect(shouldWarnOnNavigationRevert(true, { stage })).toBe(false);
    expect(shouldWarnOnNavigationRevert(false, { stage })).toBe(true);
  }
  // An interrupted upload is still a failure the row must show.
  const upload: StreamFailure = {
    stage: "upload-interrupted",
    errorKey: "errorTypes.network_error",
    errorCode: 0,
  };
  expect(shouldWarnOnThreadRollback(upload)).toBe(true);
  expect(shouldWarnOnNavigationRevert(true, upload)).toBe(true);
});

it("does not warn for a logged 402 credit refusal after the active thread changed", () => {
  expect(
    shouldWarnOnNavigationRevert(false, {
      stage: "server-rejection",
      requestId: "req-5",
      errorCode: 402,
    }),
  ).toBe(false);
  // Other rejections after a thread switch keep the warning
  expect(
    shouldWarnOnNavigationRevert(false, {
      stage: "server-rejection",
      requestId: "req-6",
      errorCode: 500,
    }),
  ).toBe(true);
  // A 402 without a logged request id keeps the warning
  expect(
    shouldWarnOnNavigationRevert(false, {
      stage: "server-rejection",
      errorCode: 402,
    }),
  ).toBe(true);
});

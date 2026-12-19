import { describe, expect, it, mock } from "bun:test";

import { DefaultFolderId } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ChatModelId } from "../../models-definitions";
import {
  findUnreadableAttachment,
  isBackingFileGone,
} from "./attachment-readability";
import { shouldWarnOnThreadRollback } from "./send-message";
import type { StreamFailure } from "./use-ai-stream";

class MissingFileSlice extends Blob {
  override arrayBuffer(): Promise<ArrayBuffer> {
    return Promise.reject(
      new DOMException("File no longer exists", "NotFoundError"),
    );
  }
}

class MissingFile extends File {
  override slice(): Blob {
    return new MissingFileSlice();
  }
}

describe("findUnreadableAttachment", () => {
  it("accepts files that are still readable, including empty files", async () => {
    const files = [new File(["input"], "draft.txt"), new File([], "empty.txt")];
    expect(await findUnreadableAttachment(files)).toBeNull();
  });

  it("identifies the failed file without collecting its name or contents", async () => {
    const files = [
      new File(["input"], "draft.txt"),
      new MissingFile(["input"], "deleted.txt"),
    ];
    const result = await findUnreadableAttachment(files);
    expect(result).toEqual({ index: 1, bytes: 5, errorName: "NotFoundError" });
  });
});

describe("isBackingFileGone", () => {
  it("counts only the browser's file-state errors as a gone file", () => {
    expect(isBackingFileGone("NotFoundError")).toBe(true);
    expect(isBackingFileGone("NotReadableError")).toBe(true);
    expect(isBackingFileGone("SecurityError")).toBe(false);
    expect(isBackingFileGone(null)).toBe(false);
  });
});

const toast = mock(() => undefined);
mock.module("next-vibe/ui/hooks/use-toast", () => ({ toast }));
mock.module("../../../chat/incognito/storage", () => ({
  getIncognitoThread: () => Promise.resolve(null),
}));

class UnreadableFullFile extends File {
  override arrayBuffer(): Promise<ArrayBuffer> {
    return Promise.reject(
      new DOMException("File is no longer readable", "NotReadableError"),
    );
  }
}

it("prompts reattachment and counts the gone file when only the full read fails (prod 0msL4rkjSbkMSeUo)", async () => {
  const { createAndSendUserMessage } = await import("./shared");
  const attachment = new UnreadableFullFile(["draft"], "draft.txt", {
    type: "text/plain",
  });
  const startStream = mock(() => Promise.resolve(true));
  const onStopped = mock<(failure: StreamFailure) => void>(() => undefined);
  const error = mock<EndpointLogger["error"]>(() => undefined);
  const info = mock<EndpointLogger["info"]>(() => undefined);
  const logger: EndpointLogger = {
    isDebugEnabled: false,
    debug: () => undefined,
    info,
    warn: () => undefined,
    vibe: () => undefined,
    error,
  };

  expect(await findUnreadableAttachment([attachment])).toBeNull();
  const result = await createAndSendUserMessage(
    {
      content: "draft",
      parentMessageId: null,
      threadId: crypto.randomUUID(),
      attachments: [attachment],
      operation: "send",
    },
    {
      logger,
      startStream,
      currentRootFolderId: DefaultFolderId.INCOGNITO,
      currentSubFolderId: null,
      user: {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      settings: {
        selectedModel: ChatModelId.GPT_6_3_ASTRA,
        selectedSkill: "thea",
        ttsAutoplay: false,
      },
      favoriteConfig: null,
      locale: "en-GLOBAL",
      onStopped,
    },
  );

  expect(result).toBe(false);
  // The rollback after it is the designed recovery, not an unexplained
  // "Stream failed" warning (prod bi-ux8oFff0uamDP / D79cjQ-1NSaaFPkm 12-19).
  expect(onStopped).toHaveBeenCalledWith({ stage: "attachment-unreadable" });
  expect(shouldWarnOnThreadRollback({ stage: "attachment-unreadable" })).toBe(
    false,
  );
  expect(startStream).not.toHaveBeenCalled();
  expect(error).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.CHAT_ATTACHMENT_FILE_GONE,
    expect.objectContaining({
      phase: "read-incognito-attachment",
      errorName: "NotReadableError",
    }),
  );
  expect(toast).toHaveBeenCalledWith(
    expect.objectContaining({
      description:
        "Your browser couldn't read an attachment. Remove it and select the file again.",
      variant: "destructive",
    }),
  );
});

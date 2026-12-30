import { beforeEach, describe, expect, it } from "vitest";

import { useMessageEditorStore } from "./use-message-editor-store";

const file = new File(["x"], "clip.mp4", { type: "video/mp4" });

describe("starting a retry", () => {
  beforeEach(() => useMessageEditorStore.getState().cancelAction());

  it("downloads the files once however often Retry is clicked", async () => {
    let loads = 0;
    const download = Promise.withResolvers<File[]>();
    const click = (): Promise<File[] | null> =>
      useMessageEditorStore.getState().startRetry("m1", () => {
        loads++;
        return download.promise;
      });
    const clicks = [click(), click(), click()];
    expect(loads).toBe(1);
    expect(useMessageEditorStore.getState().retryingMessageId).toBeNull();
    download.resolve([file]);
    expect(await Promise.all(clicks)).toEqual([[file], null, null]);
    expect(useMessageEditorStore.getState()).toMatchObject({
      retryingMessageId: "m1",
      loadingRetryMessageId: null,
      editorAttachments: [file],
    });
  });

  it("leaves an editor alone that was opened while the files loaded", async () => {
    const download = Promise.withResolvers<File[]>();
    const retry = useMessageEditorStore
      .getState()
      .startRetry("m1", () => download.promise);
    useMessageEditorStore.getState().startEdit("m2");
    download.resolve([file]);
    expect(await retry).toBeNull();
    expect(useMessageEditorStore.getState()).toMatchObject({
      editingMessageId: "m2",
      retryingMessageId: null,
      editorAttachments: [],
    });
  });
});

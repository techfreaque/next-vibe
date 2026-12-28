/**
 * The files of a message that is being edited.
 *
 * They load after the editor opened (a saved chat downloads them). An edit sent
 * before they were there went out without the picture, and a cached row that
 * changed underneath brought a removed file back.
 */

import type { ChatMessage } from "../../../../db";

type FileListUpdate = File[] | ((previous: File[]) => File[]);

/** Files that still exist: one the browser storage dropped has neither. */
export function expectedFiles(message: Pick<ChatMessage, "metadata">): number {
  return (message.metadata?.attachments ?? []).filter(
    (attachment) => attachment.data || attachment.url,
  ).length;
}

export class EditorFiles {
  private files: File[] = [];
  private loading: Promise<void> | undefined;
  private missing = 0;

  constructor(private readonly onChange: (files: File[]) => void) {}

  update(change: FileListUpdate): void {
    this.files = typeof change === "function" ? change(this.files) : change;
    this.onChange(this.files);
  }

  /** Loads the message's own files once; what the person does later stays. */
  load(expected: number, read: () => Promise<File[]>): void {
    if (this.loading || expected === 0) {
      return;
    }
    this.loading = (async (): Promise<void> => {
      const own = await read();
      this.missing = Math.max(0, expected - own.length);
      if (own.length > 0) {
        this.update((added) => [...own, ...added]);
      }
    })();
  }

  /**
   * The files to send, once the message's own ones are there. `missing` counts
   * those that could not be read; it is reported once, so a person who was told
   * can still send without them.
   */
  async ready(): Promise<{ files: File[]; missing: number }> {
    await this.loading;
    const { missing } = this;
    this.missing = 0;
    return { files: this.files, missing };
  }
}

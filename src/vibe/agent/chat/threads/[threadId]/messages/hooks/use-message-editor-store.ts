/**
 * Message Editor Store
 * Zustand store for message editing/retry/answer state.
 * Replaces useState-based state from use-message-editor-actions.ts
 * so multiple components can read editor state without context.
 */

"use client";

import { create } from "zustand";

interface MessageEditorState {
  editingMessageId: string | null;
  retryingMessageId: string | null;
  answeringMessageId: string | null;
  replyingToMessageId: string | null;
  deletingMessageId: string | null;
  answerContent: string;
  editorAttachments: File[];
  /** The message whose files a retry is still loading. */
  loadingRetryMessageId: string | null;

  // Actions
  startEdit: (messageId: string) => void;
  /**
   * Load the message's files, then open its retry. A second click while they
   * load is ignored: each one downloaded every file again (prod
   * aIX9JSWGodaYumNg). Null when this call opened nothing.
   */
  startRetry: (
    messageId: string,
    load: () => Promise<File[]>,
  ) => Promise<File[] | null>;
  startAnswer: (messageId: string) => void;
  startReply: (messageId: string) => void;
  startDelete: (messageId: string) => void;
  setEditorAttachments: (
    attachments: File[] | ((prev: File[]) => File[]),
  ) => void;
  setAnswerContent: (content: string) => void;
  cancelAction: () => void;
  /** Clear editing state only (after successful save) */
  clearEditing: () => void;
  /** Clear retrying state + attachments (after successful retry) */
  clearRetrying: () => void;
  /** Clear answering state + content + attachments (after successful answer) */
  clearAnswering: () => void;
  /** Clear deleting state (after successful delete) */
  clearDeleting: () => void;
  /** Clear replying state (after successful reply) */
  clearReplying: () => void;
}

const INITIAL_STATE = {
  editingMessageId: null,
  retryingMessageId: null,
  answeringMessageId: null,
  replyingToMessageId: null,
  deletingMessageId: null,
  answerContent: "",
  editorAttachments: [] as File[],
  loadingRetryMessageId: null,
};

export const useMessageEditorStore = create<MessageEditorState>((set, get) => ({
  ...INITIAL_STATE,

  startEdit: (messageId): void =>
    set({ ...INITIAL_STATE, editingMessageId: messageId }),

  startRetry: async (messageId, load): Promise<File[] | null> => {
    if (get().loadingRetryMessageId === messageId) {
      return null;
    }
    set({ ...INITIAL_STATE, loadingRetryMessageId: messageId });
    const files = await load();
    if (get().loadingRetryMessageId !== messageId) {
      // Cancelled, or another editor was opened meanwhile.
      return null;
    }
    set({
      loadingRetryMessageId: null,
      retryingMessageId: messageId,
      editorAttachments: files,
    });
    return files;
  },

  startAnswer: (messageId): void =>
    set({ ...INITIAL_STATE, answeringMessageId: messageId }),

  startReply: (messageId): void =>
    set({ ...INITIAL_STATE, replyingToMessageId: messageId }),

  startDelete: (messageId): void =>
    set({ ...INITIAL_STATE, deletingMessageId: messageId }),

  setEditorAttachments: (attachments): void =>
    set((state) => ({
      editorAttachments:
        typeof attachments === "function"
          ? attachments(state.editorAttachments)
          : attachments,
    })),

  setAnswerContent: (content): void => set({ answerContent: content }),

  cancelAction: (): void => set(INITIAL_STATE),

  clearEditing: (): void =>
    set({ editingMessageId: null, editorAttachments: [] }),

  clearRetrying: (): void =>
    set({ retryingMessageId: null, editorAttachments: [] }),

  clearAnswering: (): void =>
    set({
      answeringMessageId: null,
      answerContent: "",
      editorAttachments: [],
    }),

  clearDeleting: (): void => set({ deletingMessageId: null }),

  clearReplying: (): void =>
    set({ replyingToMessageId: null, editorAttachments: [] }),
}));

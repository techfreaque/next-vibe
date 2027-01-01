import { create } from "zustand";

interface SharePictureRequest {
  threadId: string;
  /** The answer to start with. Null starts with what is on screen. */
  messageId: string | null;
}

interface SharePictureStore {
  request: SharePictureRequest | null;
  open: (request: SharePictureRequest) => void;
  /** Closes the dialog of this thread. */
  close: (threadId: string) => void;
}

/** A message and the menu of the thread open the same dialog, which the chat
 * itself shows. */
export const useSharePictureStore = create<SharePictureStore>((set) => ({
  request: null,
  open: (request): void => set({ request }),
  close: (threadId): void =>
    set(({ request }) =>
      request?.threadId === threadId ? { request: null } : {},
    ),
}));

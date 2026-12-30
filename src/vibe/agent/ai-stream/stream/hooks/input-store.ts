/**
 * Chat Input Store (Zustand)
 * Owns composer drafts independently of the widgets that display them.
 */

"use client";

import {
  registerPageBusyProbe,
  registerReloadKeeps,
} from "next-vibe/logger/page-busy";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { TextareaRefObject } from "next-vibe/ui/components/textarea";
import { survivesReload } from "next-vibe/ui/lib/storage";
import { createRef, type RefObject } from "react";
import { create, type StoreApi, type UseBoundStore } from "zustand";

import { withDeclaredFileType } from "../../../chat/incognito/file-type-from-name";
import { isAllowedFileType } from "../../../chat/incognito/file-utils";
import { ImageQuality, ImageSize } from "../../../media/image-generation/enum";
import { MusicDuration } from "../../../media/music-generation/enum";
import { downscaleLargeAttachment } from "./attachment-downscale";
import {
  loadDraft,
  loadDraftAttachments,
  saveDraft,
  saveDraftAttachments,
} from "./use-input-autosave";

export { ImageQuality, ImageSize, MusicDuration };

type ImageSizeValue = (typeof ImageSize)[keyof typeof ImageSize];
type ImageQualityValue = (typeof ImageQuality)[keyof typeof ImageQuality];
type MusicDurationValue = (typeof MusicDuration)[keyof typeof MusicDuration];

/** Until the promise below hands out its own. */
const notWaiting = (): void => undefined;

export interface PendingSubmission {
  stopRequested: boolean;
  /** Resolves at the Stop, for a message that still waits to go out. */
  stopped: Promise<void>;
  stop: () => void;
}

interface Draft {
  key: string;
  moved?: true;
  input?: { value: string };
  attachments?: { value: File[] };
}

const draftStorage = {
  loadDraft,
  loadDraftAttachments,
  saveDraft,
  saveDraftAttachments,
};
const emptyAttachments: File[] = [];

export interface ChatInputStore {
  input: string;
  attachments: File[];
  draftKey: string | null;
  inputRef: RefObject<TextareaRefObject | null>;
  /** Image generation settings */
  imageSize: ImageSizeValue;
  imageQuality: ImageQualityValue;
  /** Music generation settings */
  musicDuration: MusicDurationValue;
  pendingSubmissions: ReadonlyMap<string, PendingSubmission>;
  beginSubmission: (key: string) => {
    moveTo: (key: string) => void;
    finish: () => void;
  };
  clearSubmission: (key: string) => void;
  openDraft: (key: string, logger: EndpointLogger) => void;
  prefillDraft: (key: string, input: string, logger: EndpointLogger) => void;
  moveDraft: (from: string, to: string) => void;
  /** Clear what this send consumes and return a failure recovery callback. */
  consumeDraft: (key: string, withText: boolean) => () => void;
  /** Whether a reload would lose something the draft holds. */
  hasUnsavedDraft: () => boolean;
  setInput: (input: string) => void;
  setAttachments: (attachments: File[] | ((prev: File[]) => File[])) => void;
  setImageSize: (size: ImageSizeValue) => void;
  setImageQuality: (quality: ImageQualityValue) => void;
  setMusicDuration: (duration: MusicDurationValue) => void;
}

function filterAllowedAttachments(files: readonly File[]): File[] {
  const value: File[] = [];
  for (const file of files) {
    const typed = withDeclaredFileType(file);
    if (typed && isAllowedFileType(typed.type)) {
      value.push(typed);
    }
  }
  return value;
}

export function createChatInputStore(
  persistence: typeof draftStorage = draftStorage,
): UseBoundStore<StoreApi<ChatInputStore>> {
  const drafts = new Map<string, Draft>();
  const pending = new Map<string, Promise<void>>();
  let logger: EndpointLogger | undefined;

  // File serialization and native storage are asynchronous. Keep each field's
  // reads and writes in order so an older save cannot finish over a newer edit.
  function enqueue<T>(key: string, operation: () => Promise<T>): Promise<T> {
    const previous = pending.get(key);
    const result = previous ? previous.then(operation) : operation();
    const tail = result.then(
      () => undefined,
      () => undefined,
    );
    pending.set(key, tail);
    void tail.finally(() => {
      if (pending.get(key) === tail) {
        pending.delete(key);
      }
    });
    return result;
  }

  function persistInput(key: string, input: string): void {
    const currentLogger = logger;
    if (currentLogger) {
      void enqueue(key, () => persistence.saveDraft(key, input, currentLogger));
    }
  }

  function persistAttachments(key: string, attachments: File[]): void {
    const currentLogger = logger;
    if (currentLogger) {
      void enqueue(`${key}-attachments`, () =>
        persistence.saveDraftAttachments(key, attachments, currentLogger),
      );
    }
  }

  return create<ChatInputStore>((set, get) => {
    let active: Draft | undefined;
    const show = (draft: Draft): void => {
      if (active === draft) {
        set({
          draftKey: draft.key,
          input: draft.input?.value ?? "",
          attachments: draft.attachments?.value ?? emptyAttachments,
        });
      }
    };

    function getOrLoadDraft(key: string, draftLogger: EndpointLogger): Draft {
      logger = draftLogger;
      const existing = drafts.get(key);
      if (existing) {
        return existing;
      }
      const draft: Draft = { key };
      drafts.set(key, draft);

      // A field with an in-memory value was already edited. A late read
      // can fill the other field independently, even after a remount.
      void enqueue(key, () => persistence.loadDraft(key, draftLogger)).then(
        (input) => {
          if (!draft.input) {
            draft.input = { value: input };
            if (draft.moved) {
              persistInput(draft.key, input);
            }
            show(draft);
          }
          return undefined;
        },
      );
      void enqueue(`${key}-attachments`, () =>
        persistence.loadDraftAttachments(key, draftLogger),
      ).then((attachments) => {
        if (!draft.attachments) {
          const allowed = filterAllowedAttachments(attachments);
          draft.attachments = { value: allowed };
          if (draft.moved || allowed.length !== attachments.length) {
            persistAttachments(draft.key, allowed);
          }
          show(draft);
        }
        return undefined;
      });
      return draft;
    }

    function updateInput(draft: Draft, input: string): void {
      draft.input = { value: input };
      persistInput(draft.key, input);
      show(draft);
    }

    return {
      input: "",
      attachments: emptyAttachments,
      draftKey: null,
      inputRef: createRef<TextareaRefObject | null>(),
      imageSize: ImageSize.SQUARE_1024,
      imageQuality: ImageQuality.STANDARD,
      musicDuration: MusicDuration.MEDIUM,
      pendingSubmissions: new Map(),
      beginSubmission(key) {
        let markStopped = notWaiting;
        const submission: PendingSubmission = {
          stopRequested: false,
          stopped: new Promise((resolve) => {
            markStopped = resolve;
          }),
          stop() {
            submission.stopRequested = true;
            markStopped();
          },
        };
        let currentKey = key;
        const nextSubmissions = new Map(get().pendingSubmissions);
        nextSubmissions.set(currentKey, submission);
        set({ pendingSubmissions: nextSubmissions });
        return {
          moveTo(nextKey) {
            const moved = new Map(get().pendingSubmissions);
            if (moved.get(currentKey) !== submission) {
              return;
            }
            moved.delete(currentKey);
            currentKey = nextKey;
            moved.set(currentKey, submission);
            set({ pendingSubmissions: moved });
          },
          finish() {
            if (get().pendingSubmissions.get(currentKey) === submission) {
              get().clearSubmission(currentKey);
            }
          },
        };
      },
      clearSubmission(key) {
        const remaining = new Map(get().pendingSubmissions);
        if (remaining.delete(key)) {
          set({ pendingSubmissions: remaining });
        }
      },
      openDraft(key, draftLogger) {
        const draft = getOrLoadDraft(key, draftLogger);
        if (active !== draft) {
          active = draft;
          show(draft);
        }
      },
      prefillDraft(key, input, draftLogger) {
        updateInput(getOrLoadDraft(key, draftLogger), input);
      },
      moveDraft(from, to) {
        if (!active || active.key !== from || from === to) {
          return;
        }
        drafts.delete(from);
        active.key = to;
        active.moved = true;
        drafts.set(to, active);
        persistInput(from, "");
        persistAttachments(from, emptyAttachments);
        if (active.input) {
          persistInput(to, active.input.value);
        }
        if (active.attachments) {
          persistAttachments(to, active.attachments.value);
        }
        show(active);
      },
      consumeDraft(key, withText) {
        const draft = drafts.get(key);
        if (!draft) {
          return () => undefined;
        }
        const originalInput = draft.input;
        const originalAttachments = draft.attachments;
        const clearedInput = { value: "" };
        const clearedAttachments = { value: emptyAttachments };
        if (withText) {
          draft.input = clearedInput;
          persistInput(key, "");
        }
        if (originalAttachments?.value.length) {
          draft.attachments = clearedAttachments;
          persistAttachments(key, emptyAttachments);
        }
        show(draft);

        return () => {
          // A failed send can restore only fields the user hasn't edited
          // since it started, including edits that intentionally left them blank.
          if (withText && draft.input === clearedInput && originalInput) {
            draft.input = originalInput;
            persistInput(draft.key, originalInput.value);
          }
          if (draft.attachments === clearedAttachments && originalAttachments) {
            draft.attachments = originalAttachments;
            persistAttachments(draft.key, originalAttachments.value);
          }
          show(draft);
        };
      },
      hasUnsavedDraft() {
        const state = get();
        return (
          pending.size > 0 ||
          state.pendingSubmissions.size > 0 ||
          // Large files stay out of the stored draft (use-input-autosave.ts).
          state.attachments.length > 0 ||
          state.imageSize !== ImageSize.SQUARE_1024 ||
          state.imageQuality !== ImageQuality.STANDARD ||
          state.musicDuration !== MusicDuration.MEDIUM ||
          (state.input !== "" &&
            (!logger ||
              state.draftKey === null ||
              !survivesReload(state.draftKey, logger)))
        );
      },
      setInput(input) {
        if (active) {
          updateInput(active, input);
        }
      },
      setAttachments(attachments) {
        if (active) {
          const rawValue =
            typeof attachments === "function"
              ? attachments(get().attachments)
              : attachments;
          // Reject files with a declared MIME type outside the server allowlist
          // (e.g. pasted image/x-icon or dropped text/html) before submit. A
          // typeless file gets its type from the extension; the server refuses
          // an empty type, so one nothing identifies is dropped here too.
          const value = filterAllowedAttachments(rawValue);
          active.attachments = { value };
          persistAttachments(active.key, value);
          show(active);
          // Photos of 1 MB and up are swapped for a 2048 px copy so the send upload is
          // small enough to survive a weak uplink (attachment-downscale.ts).
          const draft = active;
          const shrink = async (file: File): Promise<void> => {
            const smaller = await downscaleLargeAttachment(file);
            const current = draft.attachments?.value;
            if (!smaller || !current?.includes(file)) {
              return;
            }
            const next = current.map((item) =>
              item === file ? smaller : item,
            );
            draft.attachments = { value: next };
            persistAttachments(draft.key, next);
            show(draft);
          };
          for (const file of value) {
            void shrink(file);
          }
        }
      },
      setImageSize: (imageSize) => set({ imageSize }),
      setImageQuality: (imageQuality) => set({ imageQuality }),
      setMusicDuration: (musicDuration) => set({ musicDuration }),
    };
  });
}

export const useChatInputStore = createChatInputStore();

registerPageBusyProbe("draft", () =>
  useChatInputStore.getState().hasUnsavedDraft(),
);
registerReloadKeeps({
  text: ({ name, value }) =>
    name === "prompt" && value === useChatInputStore.getState().input,
  scroll: () => false,
});

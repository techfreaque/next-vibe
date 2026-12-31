import {
  type AllowanceRefusal,
  ErrorResponseTypes,
} from "next-vibe/core/route/response.schema";

import { useAIStreamStore } from "../store";

export interface CallCaptions {
  active: boolean;
  failed: boolean;
  audioUnavailable: boolean;
  /** Local words during capture or upload. */
  interim: string | null;
  /** Local words waiting for their optimistic bubble. */
  draftBubble: string | null;
}

const EMPTY: CallCaptions = {
  active: false,
  failed: false,
  audioUnavailable: false,
  interim: null,
  draftBubble: null,
};
let captions = EMPTY;
let audioNoticeTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

interface CallTurn {
  interruption: AbortController;
  interrupted: boolean;
  threadId: string | null;
  userMessageId: string | null;
}

// The recorder's File survives the new-thread handoff. Keep its identity
// until the sender assigns the real thread and user message IDs.
const files = new WeakMap<File, CallTurn>();
const messages = new Map<string, CallTurn>();
let turn: CallTurn | null = null;
let capturing = false;

function publish(patch: Partial<CallCaptions>): void {
  const next = { ...captions, ...patch };
  if (
    next.active === captions.active &&
    next.failed === captions.failed &&
    next.audioUnavailable === captions.audioUnavailable &&
    next.interim === captions.interim &&
    next.draftBubble === captions.draftBubble
  ) {
    return;
  }
  captions = next;
  listeners.forEach((listener) => listener());
}

function remember(id: string, owner: CallTurn): void {
  messages.set(id, owner);
  if (messages.size > 256) {
    const oldest = messages.keys().next().value;
    if (oldest) {
      messages.delete(oldest);
    }
  }
}

function find(threadId: string, id?: string | null): CallTurn | undefined {
  const owner = id ? messages.get(id) : undefined;
  return owner?.threadId === threadId ? owner : undefined;
}

export function interruptCallReply(): void {
  if (turn) {
    turn.interrupted = true;
    turn.interruption.abort();
  }
}

export function endCallCaptions(): void {
  clearTimeout(audioNoticeTimer);
  interruptCallReply();
  turn = null;
  capturing = false;
  publish(EMPTY);
}

export function beginCallCaptions(): void {
  endCallCaptions();
  publish({ active: true });
}

/** @param keepPrevious the last recording still goes out: the user only
 * continued the sentence after a short pause. */
export function beginCallSpeech(keepPrevious = false): void {
  if (!captions.active) {
    return;
  }
  if (!keepPrevious) {
    interruptCallReply();
  }
  clearTimeout(audioNoticeTimer);
  capturing = true;
  turn = {
    interruption: new AbortController(),
    interrupted: false,
    threadId: null,
    userMessageId: null,
  };
  publish({
    failed: false,
    audioUnavailable: false,
    interim: null,
    draftBubble: null,
  });
}

export function setInterimSpeech(text: string): void {
  if (capturing && captions.active) {
    publish({ interim: text || null, draftBubble: text || null });
  }
}

export function discardCallSpeech(): void {
  if (!capturing) {
    return;
  }
  capturing = false;
  publish({ interim: null, draftBubble: null });
}

export function attachCallSpeech(file: File): void {
  if (!captions.active || !turn) {
    return;
  }
  capturing = false;
  files.set(file, turn);
}

export function callSpeechSignal(file: File): AbortSignal | undefined {
  return files.get(file)?.interruption.signal;
}

export function isCallSpeech(file: File): boolean {
  return files.has(file);
}

const droppedFiles = new WeakSet<File>();

/**
 * The server refused this clip as a recording (too short, audio the speech
 * providers rejected, or only our own reply heard through the speakers). It
 * starts no turn and the call keeps listening.
 */
export function dropCallSpeech(file: File): void {
  droppedFiles.add(file);
  if (files.get(file) === turn) {
    publish({ interim: null, draftBubble: null });
  }
}

export function isDroppedCallSpeech(file: File): boolean {
  return droppedFiles.has(file);
}

/** A released capture may still be awaiting incognito storage or navigation. */
export function isInterruptedCallSpeech(file: File): boolean {
  return files.get(file)?.interrupted === true;
}

export function bindCallSpeech(
  file: File,
  threadId: string,
  id: string,
): string | null {
  const owner = files.get(file);
  if (!owner) {
    return null;
  }
  owner.threadId = threadId;
  owner.userMessageId = id;
  remember(id, owner);
  if (turn !== owner) {
    return null;
  }
  publish({ draftBubble: null });
  return captions.interim;
}

export function isCallUserMessage(
  threadId: string,
  id?: string | null,
): boolean {
  const owner = find(threadId, id);
  return !!owner && owner.userMessageId === id;
}

export function getCallInterim(threadId: string, id: string): string | null {
  return turn?.threadId === threadId && turn.userMessageId === id
    ? captions.interim
    : null;
}

export function linkCallReply(
  threadId: string,
  id?: string | null,
  parentId?: string | null,
): void {
  const parent = find(threadId, parentId);
  if (id && parent) {
    remember(id, parent);
  }
}

/** Speech synthesis failed on an otherwise usable text reply. */
export function reportCallAudioUnavailable(
  threadId: string,
  id: string,
): boolean {
  const owner = find(threadId, id);
  if (!owner) {
    return false;
  }
  if (owner === turn && !owner.interrupted) {
    publish({ audioUnavailable: true });
    clearTimeout(audioNoticeTimer);
    audioNoticeTimer = setTimeout(
      () => publish({ audioUnavailable: false }),
      6500,
    );
  }
  return true;
}

export function failCallReply(
  threadId: string,
  id?: string | null,
  parentId?: string | null,
  error?: {
    key?: string | null;
    status?: number | null;
    allowance?: AllowanceRefusal;
  } | null,
): void {
  const owner = find(threadId, id) ?? find(threadId, parentId);
  if (owner && owner === turn && !owner.interrupted) {
    if (
      error?.key === ErrorResponseTypes.PAYMENT_REQUIRED.errorKey ||
      error?.key === String(ErrorResponseTypes.PAYMENT_REQUIRED.errorCode) ||
      error?.status === ErrorResponseTypes.PAYMENT_REQUIRED.errorCode
    ) {
      useAIStreamStore
        .getState()
        .setCreditRefusal(true, undefined, error?.allowance);
    }
    publish({ failed: true });
  }
}

export function acceptCallTranscript(threadId: string, id: string): void {
  if (
    find(threadId, id) !== turn ||
    turn?.userMessageId !== id ||
    turn.interrupted
  ) {
    return;
  }
  publish({ interim: null, draftBubble: null });
}

export function canPlayCallAudio(
  threadId: string,
  id?: string | null,
): boolean {
  const owner = find(threadId, id);
  // Regular read-aloud works outside calls. A late chunk from a released
  // call stays silent, including when its assistant row arrived after End.
  return owner ? owner === turn && !owner.interrupted : !captions.active;
}

export function getCallCaptions(): CallCaptions {
  return captions;
}

export function subscribeCallCaptions(listener: () => void): () => void {
  listeners.add(listener);
  return (): void => {
    listeners.delete(listener);
  };
}

export function getServerCallCaptions(): CallCaptions {
  return EMPTY;
}

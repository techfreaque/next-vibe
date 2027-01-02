import { AppState, type AppStateStatus } from "react-native";

export const scrollToTop: (behavior?: ScrollBehavior) => void = (): void =>
  undefined;

export function getScrollX(): number {
  return 0;
}

export function getScrollY(): number {
  return 0;
}

export const scrollToPosition: (
  x: number,
  y: number,
  behavior?: ScrollBehavior,
) => void = (): void => undefined;

export function triggerPrint(): void {
  // no-op on native
}

/** There is no printer here: show what would be printed. */
export const supportsPrint = false;

export const printElement: (id: string, title: string) => Promise<void> = () =>
  Promise.resolve();

export function getReferrer(): string {
  return "";
}

export function getHistoryPosition(): {
  length: number | null;
  index: number | null;
  entryKey: string | null;
} {
  return { length: null, index: null, entryKey: null };
}

/** No page history here. */
export function getPreviousPaths(): string[] {
  return [];
}

export function getDocumentScrollHeight(): number {
  return 0;
}

export function getDocumentBody(): null {
  return null;
}

export function getCurrentScript(): null {
  return null;
}

export function getDocumentHtml(): null {
  return null;
}

export function getInlineScripts(): string[] | null {
  return null;
}

export const getElementById: (id: string) => null = (): null => null;

export const querySelector: <T extends Element = Element>(
  selector: string,
  guard?: (el: Element) => el is T,
) => T | null = (): null => null;

export function addDocumentListener(
  event: "visibilitychange",
  handler: (e: Event) => void,
): () => void;
export function addDocumentListener<K extends keyof DocumentEventMap>(
  event: K,
  handler: (e: DocumentEventMap[K]) => void,
): () => void;
export function addDocumentListener(
  event: keyof DocumentEventMap,
  handler: (e: Event) => void,
): () => void {
  if (event !== "visibilitychange") {
    return (): void => undefined;
  }
  let wasActive = AppState.currentState === "active";
  const subscription = AppState.addEventListener(
    "change",
    (nextState: AppStateStatus) => {
      const isActive = nextState === "active";
      if (isActive === wasActive) {
        return;
      }
      wasActive = isActive;
      handler(new Event("visibilitychange"));
    },
  );
  return (): void => {
    subscription.remove();
  };
}

export const addWindowListener: <K extends keyof WindowEventMap>(
  event: K,
  handler: (e: WindowEventMap[K]) => void,
  options?: boolean | AddEventListenerOptions,
) => () => void = (): (() => void) => (): void => undefined;

export function getVisibilityState(): DocumentVisibilityState {
  return AppState.currentState === "active" ? "visible" : "hidden";
}

/** Whether the page has keyboard focus; null where there is no document. */
export function getDocumentHasFocus(): boolean | null {
  return null;
}

/** Whether the keys go into a field right now. No page, no field. */
export function isTextEntryFocused(): boolean {
  return false;
}

export interface ReloadLosses {
  typedText: boolean;
  openDialog: boolean;
  scrolledPanel: boolean;
}

export interface ReloadKeeps {
  text: (field: { name: string; value: string }) => boolean;
  scroll: (panel: { id: string; atEnd: boolean }) => boolean;
}

/** No page here that could reload. */
export const getReloadLosses: (
  keeps: ReloadKeeps,
) => ReloadLosses | null = () => null;

/** No browser page here: nothing to key page-lifecycle state on. */
export function getPageScope(): null {
  return null;
}

export interface MediaActivity {
  playing: boolean;
  recording: boolean;
}

/** No document media here: the stale-tab reload never runs on this platform. */
export function startMediaObservation(): void {
  // Nothing to observe outside a browser document.
}

export function getMediaActivity(): MediaActivity {
  return { playing: false, recording: false };
}

export function getReadyState(): DocumentReadyState {
  return "complete";
}

export function onDOMReady(fn: () => void): void {
  fn();
}

export const createElement: <K extends keyof HTMLElementTagNameMap>(
  tag: K,
) => HTMLElementTagNameMap[K] | null = (): null => null;

export const appendToBody: (el: HTMLElement) => void = (): void => undefined;

export const observeRootMutations: (
  callback: MutationCallback,
  options: MutationObserverInit,
) => () => void = (): (() => void) => (): void => undefined;

export const prefetchAsset: (
  href: string,
  as: string,
  limitMs: number,
) => Promise<"load" | "error" | "limit" | "unsupported"> = (): Promise<
  "load" | "error" | "limit" | "unsupported"
> => Promise.resolve("unsupported");

export const loadStylesheetUnapplied: (
  href: string,
  onLink: (link: EventTarget) => void,
) => Promise<"load" | "error" | "unsupported"> = (): Promise<
  "load" | "error" | "unsupported"
> => Promise.resolve("unsupported");

export const refreshCachedAsset: (
  href: string,
  limitMs: number,
) => Promise<"load" | "error" | "limit" | "unsupported"> = (): Promise<
  "load" | "error" | "limit" | "unsupported"
> => Promise.resolve("unsupported");

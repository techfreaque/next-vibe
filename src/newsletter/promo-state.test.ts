import { afterEach, expect, it, mock } from "bun:test";

const documentEvents = new EventTarget();
const getVisibilityState = mock((): DocumentVisibilityState => "visible");

void mock.module("next-vibe/ui/lib/dom", () => ({
  getVisibilityState,
  addDocumentListener: (event: string, listener: EventListener) => {
    documentEvents.addEventListener(event, listener);
    return (): void => documentEvents.removeEventListener(event, listener);
  },
}));

afterEach(() => {
  getVisibilityState.mockReset();
});

it("enables the newsletter status read immediately for a visible page", async () => {
  const { whenNewsletterPageVisible } = await import("./promo-state");
  getVisibilityState.mockReturnValue("visible");
  const enableRead = mock(() => undefined);

  expect(whenNewsletterPageVisible(enableRead)).toBeUndefined();
  expect(enableRead).toHaveBeenCalledTimes(1);
});

it("waits for first visibility, then ignores subsequent focus changes", async () => {
  const { whenNewsletterPageVisible } = await import("./promo-state");
  getVisibilityState.mockReturnValue("hidden");
  const enableRead = mock(() => undefined);
  const stop = whenNewsletterPageVisible(enableRead);

  try {
    documentEvents.dispatchEvent(new Event("visibilitychange"));
    expect(enableRead).not.toHaveBeenCalled();

    getVisibilityState.mockReturnValue("visible");
    documentEvents.dispatchEvent(new Event("visibilitychange"));
    expect(enableRead).toHaveBeenCalledTimes(1);

    documentEvents.dispatchEvent(new Event("visibilitychange"));
    expect(enableRead).toHaveBeenCalledTimes(1);
  } finally {
    stop?.();
  }
});

it("drops the pending lookup when its hidden promo unmounts", async () => {
  const { whenNewsletterPageVisible } = await import("./promo-state");
  getVisibilityState.mockReturnValue("hidden");
  const enableRead = mock(() => undefined);
  const stop = whenNewsletterPageVisible(enableRead);
  stop?.();

  getVisibilityState.mockReturnValue("visible");
  documentEvents.dispatchEvent(new Event("visibilitychange"));
  expect(enableRead).not.toHaveBeenCalled();
});

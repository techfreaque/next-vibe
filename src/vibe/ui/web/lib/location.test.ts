import { expect, it, mock } from "bun:test";

import { useSilentHistory as createHistory } from "../hooks/use-navigation";
import {
  HISTORY_NAV_STATE_KEY,
  historyBackOr,
  silentReplaceState,
} from "./location";

it("keeps the TanStack key on replacement and increments the index on push", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "window");
  const href = "https://example.com/en-US/threads/public";
  const initialState = { __TSR_index: 4, __TSR_key: "old", key: "old" };
  const pushState = mock();
  const replaceState = mock();
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { href }, history: { state: initialState, pushState, replaceState } },
  });
  try {
    const history = createHistory();
    history.pushState(`${href}?view=example`);
    expect(pushState).toHaveBeenCalledWith(
      { __TSR_index: 5, __TSR_key: expect.any(String), key: expect.any(String) },
      "",
      `${href}?view=example`,
    );
    history.replaceState(href, "widget-state");
    expect(replaceState).toHaveBeenCalledWith(
      { ...initialState, [HISTORY_NAV_STATE_KEY]: "widget-state" },
      "",
      href,
    );
  } finally {
    if (original) {
      Object.defineProperty(globalThis, "window", original);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
  }
});

it("skips unchanged URLs and preserves same-URL widget history entries", () => {
  const original = Object.getOwnPropertyDescriptor(globalThis, "window");
  const pathname = "/en-US/threads/incognito/new";
  const href = `https://example.com${pathname}`;
  const pushState = mock();
  const replaceState = mock();
  let state: Record<string, string> | null = null;
  const browserHistory = {
    pushState,
    replaceState,
    get state(): Record<string, string> | null {
      return state;
    },
  };
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { location: { href }, history: browserHistory },
  });
  try {
    silentReplaceState(pathname);
    const history = createHistory();
    history.replaceState(href);
    expect(replaceState).not.toHaveBeenCalled();

    history.pushState(pathname, "widget-state");
    history.replaceState(pathname, "updated-widget-state");
    expect(pushState).toHaveBeenCalledWith(
      { [HISTORY_NAV_STATE_KEY]: "widget-state" },
      "",
      pathname,
    );
    expect(replaceState).toHaveBeenCalledWith(
      { [HISTORY_NAV_STATE_KEY]: "updated-widget-state" },
      "",
      pathname,
    );
    state = { [HISTORY_NAV_STATE_KEY]: "updated-widget-state" };
    history.replaceState(href);
    expect(replaceState).toHaveBeenLastCalledWith(null, "", href);

    state = null;
    silentReplaceState(`${href}#composer`);
    expect(replaceState).toHaveBeenLastCalledWith(null, "", `${href}#composer`);
  } finally {
    if (original) {
      Object.defineProperty(globalThis, "window", original);
    } else {
      Reflect.deleteProperty(globalThis, "window");
    }
  }
});

it("goes one page back only when that page is ours", () => {
  const originals = (["window", "document"] as const).map(
    (name) => [name, Object.getOwnPropertyDescriptor(globalThis, name)] as const,
  );
  const origin = "https://example.com";
  const run = (
    referrer: string,
    length: number,
    navigation?: { canGoBack: boolean },
  ): string => {
    const back = mock();
    const assign = mock();
    Object.defineProperty(globalThis, "document", {
      configurable: true,
      value: { referrer },
    });
    Object.defineProperty(globalThis, "window", {
      configurable: true,
      value: {
        location: { origin, assign },
        history: { length, back },
        ...(navigation ? { navigation } : {}),
      },
    });
    historyBackOr("/en-GLOBAL/threads");
    expect(back.mock.calls.length + assign.mock.calls.length).toBe(1);
    return back.mock.calls.length > 0 ? "back" : String(assign.mock.calls[0]?.[0]);
  };
  try {
    expect(run("", 5, { canGoBack: true })).toBe("back");
    expect(run(`${origin}/a`, 5, { canGoBack: false })).toBe("/en-GLOBAL/threads");
    expect(run(`${origin}/a`, 2)).toBe("back");
    expect(run(`${origin}/a`, 1)).toBe("/en-GLOBAL/threads");
    expect(run("https://search.example/", 4)).toBe("/en-GLOBAL/threads");
    expect(run("https://example.com.evil.example/", 4)).toBe("/en-GLOBAL/threads");
  } finally {
    for (const [name, original] of originals) {
      if (original) {
        Object.defineProperty(globalThis, name, original);
      } else {
        Reflect.deleteProperty(globalThis, name);
      }
    }
  }
});

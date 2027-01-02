import { describe, expect, it } from "bun:test";

import {
  reloadWhenTraversedBeforeHydration,
  type TraversalWindow,
} from "./reload-missed-traversal";

const SIGNUP = "https://example.com/en-GLOBAL/user/signup?pending=1";
const STORY = "https://example.com/en-GLOBAL/story";

/** A document loaded at one history entry, which can then move to another. */
function loadedAt(url: string): {
  target: TraversalWindow;
  traverse: (key: string, to: string) => void;
  routerStarts: () => void;
  reloads: () => number;
} {
  const loaded = { key: "loaded", url };
  let current = loaded;
  let reloads = 0;
  const listeners = new Set<() => void>();
  const location = {
    href: url,
    reload: (): void => {
      reloads += 1;
    },
  };
  const history: TraversalWindow["history"] = {
    pushState: (): void => undefined,
  };
  return {
    target: {
      navigation: {
        activation: { entry: loaded },
        get currentEntry(): typeof loaded {
          return current;
        },
      },
      history,
      location,
      addEventListener: (_type, listener): void => {
        listeners.add(listener);
      },
      removeEventListener: (_type, listener): void => {
        listeners.delete(listener);
      },
    },
    traverse: (key, to): void => {
      current = { key, url: to };
      location.href = to;
      for (const listener of listeners) {
        listener();
      }
    },
    routerStarts: (): void => {
      history.pushState = (): void => undefined;
    },
    reloads: () => reloads,
  };
}

describe("reloadWhenTraversedBeforeHydration", () => {
  // Prod apIpYQncQzJ_Obd5: the sign-up document, hydrated at /story.
  it("reloads when the address left the document before it was called", () => {
    const page = loadedAt(SIGNUP);
    page.traverse("story", STORY);
    reloadWhenTraversedBeforeHydration(page.target);
    expect(page.reloads()).toBe(1);
  });

  it("reloads when the address leaves while no router listens yet", () => {
    const page = loadedAt(SIGNUP);
    reloadWhenTraversedBeforeHydration(page.target);
    expect(page.reloads()).toBe(0);
    page.traverse("story", STORY);
    expect(page.reloads()).toBe(1);
  });

  it("leaves a traversal to the router once it listens", () => {
    const page = loadedAt(SIGNUP);
    reloadWhenTraversedBeforeHydration(page.target);
    page.routerStarts();
    page.traverse("story", STORY);
    page.traverse("other", `${STORY}/other`);
    expect(page.reloads()).toBe(0);
  });

  it("keeps the document for an anchor on the same page", () => {
    const page = loadedAt(STORY);
    reloadWhenTraversedBeforeHydration(page.target);
    page.traverse("anchor", `${STORY}#pricing`);
    expect(page.reloads()).toBe(0);
  });
});

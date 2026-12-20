import { beforeAll, describe, expect, it, mock } from "bun:test";

type AppStateListener = (state: "active" | "background" | "inactive") => void;
const listeners = new Set<AppStateListener>();
let currentAppState: "active" | "background" | "inactive" = "active";

void mock.module("react-native", () => ({
  AppState: {
    get currentState() {
      return currentAppState;
    },
    addEventListener(event: string, listener: AppStateListener) {
      if (event === "change") {
        listeners.add(listener);
      }
      return {
        remove: (): void => {
          listeners.delete(listener);
        },
      };
    },
  },
}));

let dom: typeof import("./dom");
beforeAll(async () => {
  dom = await import("./dom");
});

function setAppState(next: "active" | "background" | "inactive"): void {
  currentAppState = next;
  for (const listener of listeners) {
    listener(next);
  }
}

describe("native dom visibilitychange bridge", () => {
  it("maps AppState transitions to getVisibilityState and visibilitychange events", () => {
    currentAppState = "active";
    expect(dom.getVisibilityState()).toBe("visible");

    const seen: DocumentVisibilityState[] = [];
    const unsubscribe = dom.addDocumentListener("visibilitychange", () => {
      seen.push(dom.getVisibilityState());
    });

    setAppState("background");
    setAppState("inactive"); // still hidden, must not fire duplicate
    setAppState("active");
    unsubscribe();
    setAppState("background"); // unsubscribed, must not fire

    expect(seen).toEqual(["hidden", "visible"]);
  });
});

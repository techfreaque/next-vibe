import { afterEach, describe, expect, it } from "bun:test";

import { installPolyfills } from "./polyfills";

/** Every function of polyfills.ts, with a case that native and ours share. */
const CASES: [owner: object, name: string, run: () => void][] = [
  [
    Array.prototype,
    "toSorted",
    (): void => {
      const list = [3, 1, 2];
      expect(list.toSorted()).toEqual([1, 2, 3]);
      expect(list.toSorted((a, b) => b - a)).toEqual([3, 2, 1]);
      expect(list).toEqual([3, 1, 2]);
    },
  ],
  [
    Array.prototype,
    "toReversed",
    (): void => expect([1, 2].toReversed()).toEqual([2, 1]),
  ],
  [
    Array.prototype,
    "toSpliced",
    (): void => {
      const list = [1, 2, 3];
      expect(list.toSpliced(1, 1)).toEqual([1, 3]);
      expect(list.toSpliced(1, 0, 9)).toEqual([1, 9, 2, 3]);
      expect(list).toEqual([1, 2, 3]);
    },
  ],
  [
    Array.prototype,
    "findLast",
    (): void => expect([1, 2, 3].findLast((n) => n < 3)).toBe(2),
  ],
  [
    Array.prototype,
    "findLastIndex",
    (): void => {
      expect([1, 2, 3].findLastIndex((n) => n < 3)).toBe(1);
      expect([1].findLastIndex((n) => n > 3)).toBe(-1);
    },
  ],
  [
    String.prototype,
    "isWellFormed",
    (): void => {
      expect("a😀".isWellFormed()).toBe(true);
      expect("a\uD83D".isWellFormed()).toBe(false);
    },
  ],
  [
    String.prototype,
    "toWellFormed",
    (): void => expect("\uDE00a\uD83D😀".toWellFormed()).toBe("\uFFFDa\uFFFD😀"),
  ],
  [
    Map,
    "groupBy",
    (): void =>
      expect([...Map.groupBy([1, 2, 3], (n) => n % 2)]).toEqual([
        [1, [1, 3]],
        [0, [2]],
      ]),
  ],
  [
    Promise,
    "withResolvers",
    async (): Promise<void> => {
      const kept = Promise.withResolvers<number>();
      kept.resolve(1);
      expect(await kept.promise).toBe(1);
      const refused = Promise.withResolvers<number>();
      refused.reject(new Error("no"));
      expect(refused.promise).rejects.toThrow("no");
    },
  ],
  [
    URL,
    "parse",
    (): void => {
      expect(URL.parse("/a", "https://example.com")?.href).toBe(
        "https://example.com/a",
      );
      expect(URL.parse("/a")).toBeNull();
    },
  ],
  [
    URL,
    "canParse",
    (): void => {
      expect(URL.canParse("https://example.com")).toBe(true);
      expect(URL.canParse("/a")).toBe(false);
    },
  ],
];

describe("installPolyfills", () => {
  let putBack = (): void => undefined;
  afterEach(() => putBack());

  it.each(CASES)("%p.%s: keeps the native one", (owner, name) => {
    const native = Object.getOwnPropertyDescriptor(owner, name);
    installPolyfills();
    expect(Object.getOwnPropertyDescriptor(owner, name)).toEqual(native);
  });

  it.each(CASES)("%p.%s: works in a browser without it", async (...given) => {
    const [owner, name, run] = given;
    const native = Object.getOwnPropertyDescriptor(owner, name);
    putBack = (): void => {
      if (native) {
        Object.defineProperty(owner, name, native);
      }
    };
    await run();
    Reflect.deleteProperty(owner, name);
    expect(name in owner).toBe(false);
    installPolyfills();
    expect(Object.getOwnPropertyDescriptor(owner, name)?.value).not.toBe(
      native?.value,
    );
    await run();
  });
});

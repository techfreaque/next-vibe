/**
 * Standard functions that browsers we support do not all have.
 *
 * Next.js supports Safari 16.4, Chrome 111 and Firefox 111. What came later is
 * added here once, before any app code runs (src/instrumentation-client.ts and
 * its TanStack mirror): some of it is called while the modules load, and a
 * missing one took the whole app down ("toSorted is not a function",
 * "URL.parse is not a function") or a fallback nobody saw fail (the long poll
 * of Safari before 17.4). No-op where native. `vibe check` refuses newer
 * functions in client code that are not here
 * (src/vibe/tooling/check/repository/client-bundle/newer-functions.ts).
 */

type Compare<T> = (a: T, b: T) => number;
type Predicate<T> = (value: T, index: number, array: T[]) => boolean;

/** Installing missing standard functions IS the purpose of a polyfill. */
function define(owner: object, functions: Record<string, object>): void {
  for (const [name, value] of Object.entries(functions)) {
    if (!(name in owner)) {
      Object.defineProperty(owner, name, {
        value,
        writable: true,
        configurable: true,
        enumerable: false,
      });
    }
  }
}

const arrayMethods = {
  toSorted<T>(this: T[], compare?: Compare<T>): T[] {
    // The polyfill for toSorted cannot call toSorted - sort on a copy.
    // oxlint-disable-next-line unicorn/no-array-sort
    return [...this].sort(compare);
  },
  toReversed<T>(this: T[]): T[] {
    // oxlint-disable-next-line unicorn/no-array-reverse
    return [...this].reverse();
  },
  toSpliced<T>(
    this: T[],
    ...change: [start: number, deleteCount: number, ...items: T[]]
  ): T[] {
    const copy = [...this];
    copy.splice(...change);
    return copy;
  },
  findLast<T>(this: T[], predicate: Predicate<T>): T | undefined {
    for (let i = this.length - 1; i >= 0; i--) {
      if (predicate(this[i], i, this)) {
        return this[i];
      }
    }
    return undefined;
  },
  findLastIndex<T>(this: T[], predicate: Predicate<T>): number {
    for (let i = this.length - 1; i >= 0; i--) {
      if (predicate(this[i], i, this)) {
        return i;
      }
    }
    return -1;
  },
};

const LONE_SURROGATE = /\p{Surrogate}/u;

const stringMethods = {
  isWellFormed(this: string): boolean {
    return !LONE_SURROGATE.test(this);
  },
  toWellFormed(this: string): string {
    return this.replace(new RegExp(LONE_SURROGATE, "gu"), "\uFFFD");
  },
};

function groupIntoMap<K, T>(
  items: Iterable<T>,
  keyOf: (item: T, index: number) => K,
): Map<K, T[]> {
  const groups = new Map<K, T[]>();
  let index = 0;
  for (const item of items) {
    const key = keyOf(item, index++);
    const group = groups.get(key);
    if (group) {
      group.push(item);
    } else {
      groups.set(key, [item]);
    }
  }
  return groups;
}

function withResolvers<T>(): PromiseWithResolvers<T> {
  let resolve!: PromiseWithResolvers<T>["resolve"];
  let reject!: PromiseWithResolvers<T>["reject"];
  const promise = new Promise<T>((_resolve, _reject) => {
    resolve = _resolve;
    reject = _reject;
  });
  return { promise, resolve, reject };
}

function parseUrl(url: string | URL, base?: string | URL): URL | null {
  try {
    return new URL(url, base);
  } catch {
    return null;
  }
}

export function installPolyfills(): void {
  define(Array.prototype, arrayMethods);
  define(String.prototype, stringMethods);
  define(Map, { groupBy: groupIntoMap });
  define(Promise, { withResolvers });
  define(URL, {
    parse: parseUrl,
    canParse: (url: string | URL, base?: string | URL): boolean =>
      parseUrl(url, base) !== null,
  });
}

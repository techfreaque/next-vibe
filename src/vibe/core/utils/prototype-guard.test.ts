import { afterEach, describe, expect, it } from "bun:test";

import type { EndpointLogger } from "../../logger/types";
import {
  checkPrototypeIntegrity,
  findPollutedPrototypeKeys,
  getRecordedPollutedKeys,
  resetPrototypeGuardForTests,
  startPrototypeTripwire,
} from "./prototype-guard";

const PROBE = "zzguardprobe";
const errors: string[] = [];
const logger: EndpointLogger = {
  isDebugEnabled: false,
  debug: () => undefined,
  error: (message: string) => {
    errors.push(message);
  },
  info: () => undefined,
  warn: () => undefined,
  vibe: () => undefined,
};

function pollute(key: string, enumerable: boolean): void {
  Object.defineProperty(Object.prototype, key, {
    value: "x",
    enumerable,
    configurable: true,
    writable: true,
  });
}

afterEach(() => {
  Reflect.deleteProperty(Object.prototype, PROBE);
  Reflect.deleteProperty(Object.prototype, "isAdmin");
  resetPrototypeGuardForTests();
  errors.length = 0;
});

describe("prototype guard", () => {
  it("is clean in a normal process", () => {
    expect(findPollutedPrototypeKeys()).toEqual([]);
    expect(checkPrototypeIntegrity(logger)).toBe(true);
    expect(errors).toEqual([]);
  });

  it("detects any enumerable key and sensitive non-enumerable names", () => {
    pollute(PROBE, true);
    pollute("isAdmin", false);
    expect(findPollutedPrototypeKeys().toSorted()).toEqual(
      ["isAdmin", PROBE].toSorted(),
    );
  });

  it("logs once, stays polluted after cleanup", () => {
    pollute(PROBE, true);
    expect(checkPrototypeIntegrity(logger)).toBe(false);
    expect(checkPrototypeIntegrity(logger)).toBe(false);
    expect(errors).toHaveLength(1);
    Reflect.deleteProperty(Object.prototype, PROBE);
    expect(checkPrototypeIntegrity(logger)).toBe(false);
    expect(getRecordedPollutedKeys()).toEqual([PROBE]);
  });

  it("tripwire fires once on detection", async () => {
    const fired: (readonly string[])[] = [];
    const stop = startPrototypeTripwire({
      logger,
      intervalMs: 5,
      onPolluted: (keys) => fired.push(keys),
    });
    expect(fired).toEqual([]);
    pollute(PROBE, true);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 40);
    });
    stop();
    expect(fired).toEqual([[PROBE]]);
  });
});

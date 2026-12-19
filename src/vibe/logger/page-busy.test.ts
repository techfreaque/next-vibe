import { afterEach, describe, expect, it } from "bun:test";

import {
  isPageBusy,
  markPageBusy,
  pageBusyReasons,
  registerPageBusyProbe,
  resetPageBusyForTests,
} from "./page-busy";

describe("page busy registry", () => {
  afterEach(() => resetPageBusyForTests());

  it("counts overlapping work and releases each mark once", () => {
    const first = markPageBusy("request");
    const second = markPageBusy("request");
    first();
    first();
    expect(pageBusyReasons()).toEqual(["request"]);
    second();
    expect(isPageBusy()).toBe(false);
  });

  it("reads probes, and a failing probe never proves the page idle", () => {
    let playing = false;
    const unregister = registerPageBusyProbe("media-playing", () => playing);
    expect(isPageBusy()).toBe(false);
    playing = true;
    expect(pageBusyReasons()).toEqual(["media-playing"]);
    unregister();
    expect(isPageBusy()).toBe(false);
    registerPageBusyProbe("recording", () => {
      throw new Error("no access");
    });
    expect(pageBusyReasons()).toEqual(["recording"]);
  });
});

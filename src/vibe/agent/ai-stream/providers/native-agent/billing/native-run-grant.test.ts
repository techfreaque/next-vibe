import { describe, expect, it } from "bun:test";

import { ChatModelId, getChatModelById } from "../../../models";
import {
  NATIVE_GRANT_CHUNK_CREDITS,
  type NativeChunkResult,
  type NativeGrantStop,
  NativeRunGrant,
  nativeRequestMinimumCredits,
} from "./native-run-grant";

/** A meter whose spend the test sets by hand. */
class FakeMeter {
  turnEnded = false;
  spent = 0;
  stopped = false;
  private listener: (() => void) | null = null;
  liveCredits(): number {
    return this.spent;
  }
  onUpdate(listener: () => void): void {
    this.listener = listener;
  }
  stop(): void {
    this.stopped = true;
  }
  report(spent: number): void {
    this.spent = spent;
    this.listener?.();
  }
}

/** A pool with `available` free credits; records every reservation. */
function fakePool(available: number): {
  calls: Array<{ desired: number; minimum: number }>;
  reserve: (desired: number, minimum: number) => Promise<NativeChunkResult>;
  shrink: (keepCredits: number) => Promise<number>;
  take: (amount: number) => boolean;
} {
  let free = available;
  let held = 0;
  const calls: Array<{ desired: number; minimum: number }> = [];
  return {
    calls,
    reserve: async (desired, minimum) => {
      calls.push({ desired, minimum });
      const granted = Math.min(desired, free);
      if (granted + 1e-9 < minimum) {
        return {
          kind: "refused",
          outcome: {
            kind: "refused",
            reservationDecision: "no-hold",
            requiredCredits: minimum,
            availableCredits: free,
            spendable: free,
            reserved: 0,
            holders: [],
          },
        };
      }
      free -= granted;
      held += granted;
      return { kind: "granted", granted };
    },
    shrink: async (keepCredits) => {
      free += held - keepCredits;
      held = keepCredits;
      return held;
    },
    take: (amount) => {
      if (free + 1e-9 < amount) {
        return false;
      }
      free -= amount;
      return true;
    },
  };
}

const settle = (): Promise<void> =>
  new Promise((resolve) => {
    setTimeout(resolve, 0);
  });

function grantFor(params: {
  available: number;
  ceiling: number;
  minimum: number;
}): {
  grant: NativeRunGrant;
  meter: FakeMeter;
  pool: ReturnType<typeof fakePool>;
  stops: NativeGrantStop[];
} {
  const meter = new FakeMeter();
  const pool = fakePool(params.available);
  const stops: NativeGrantStop[] = [];
  const grant = new NativeRunGrant({
    meter,
    ceiling: params.ceiling,
    minimum: params.minimum,
    reserve: pool.reserve,
    shrink: pool.shrink,
    onStop: (stop) => stops.push(stop),
  });
  return { grant, meter, pool, stops };
}

describe("NativeRunGrant", () => {
  it("settles a completed turn that could not afford a further request", async () => {
    const { grant, meter, pool, stops } = grantFor({ available: 10, ceiling: 10, minimum: 8 });
    expect((await grant.start()).kind).toBe("granted");
    meter.turnEnded = true;
    meter.report(5);
    await settle();
    expect(stops).toEqual([]);
    expect(pool.calls).toHaveLength(1);
    expect(meter.stopped).toBe(false);
  });

  it("refuses before the CLI starts when the turn cannot pay one request", async () => {
    const { grant, pool } = grantFor({
      available: 100,
      ceiling: 1,
      minimum: 2,
    });
    expect((await grant.start()).kind).toBe("refused");
    expect(pool.calls).toEqual([]);
  });

  it("reserves a first chunk, renews as spend climbs, and stays under the ceiling", async () => {
    const { grant, meter, pool, stops } = grantFor({
      available: 1_000,
      ceiling: 50,
      minimum: 2,
    });
    expect((await grant.start()).kind).toBe("granted");
    expect(grant.heldCredits()).toBe(NATIVE_GRANT_CHUNK_CREDITS);
    meter.report(5); // headroom 15 >= 2 + 10: no renewal
    await settle();
    expect(pool.calls).toHaveLength(1);
    meter.report(9); // headroom 11 < 12: renew
    await settle();
    expect(grant.heldCredits()).toBe(40);
    meter.report(30); // headroom 10 < 12: renew up to the ceiling only
    await settle();
    expect(grant.heldCredits()).toBe(50);
    expect(pool.calls.at(-1)?.desired).toBe(10);
    expect(stops).toEqual([]);
    expect(meter.stopped).toBe(false);
  });

  it("stops the run when the pool refuses the credits its next request needs", async () => {
    const { grant, meter, stops } = grantFor({
      available: 20,
      ceiling: 100,
      minimum: 2,
    });
    await grant.start();
    meter.report(10); // optional renewal refused (pool empty): keep running
    await settle();
    expect(stops).toEqual([]);
    meter.report(19); // headroom 1 < one request: stop
    await settle();
    expect(stops).toEqual([
      { kind: "refused", requiredCredits: 1, availableCredits: 0 },
    ]);
    expect(meter.stopped).toBe(true);
  });

  it("stops at the turn ceiling and on an overrun past it", async () => {
    const { grant, meter, stops } = grantFor({
      available: 1_000,
      ceiling: 10,
      minimum: 2,
    });
    await grant.start();
    expect(grant.heldCredits()).toBe(10);
    meter.report(8.5);
    await settle();
    expect(stops).toEqual([
      { kind: "ceiling", requiredCredits: 2, remainingCredits: 1.5 },
    ]);

    const overrun = grantFor({ available: 1_000, ceiling: 10, minimum: 2 });
    await overrun.grant.start();
    overrun.meter.report(12);
    expect(overrun.stops).toEqual([
      { kind: "overrun", spentCredits: 12, ceilingCredits: 10 },
    ]);
  });

  it("starts no renewal after close", async () => {
    const { grant, meter, pool } = grantFor({
      available: 1_000,
      ceiling: 100,
      minimum: 2,
    });
    await grant.start();
    await grant.close();
    meter.report(19);
    await settle();
    expect(pool.calls).toHaveLength(1);
  });

  it("shares unused headroom once across parallel tools and protects continuation", async () => {
    const { grant, meter, pool } = grantFor({
      available: 20,
      ceiling: 25,
      minimum: 2,
    });
    await grant.start();
    meter.report(6);
    expect(
      await Promise.all([
        grant.startGatewayCall("a"),
        grant.startGatewayCall("b"),
      ]),
    ).toEqual([true, true]);
    expect(grant.heldCredits()).toBe(6);
    expect(pool.take(9)).toBe(true);
    expect(pool.take(9)).toBe(false);
    await grant.finishGatewayCall("a", false);
    expect(grant.heldCredits()).toBe(8);
    expect(await grant.startGatewayCall("c")).toBe(true);
    expect(grant.heldCredits()).toBe(8);
    await grant.finishGatewayCall("b", false);
    await grant.finishGatewayCall("c", false);
    expect(meter.stopped).toBe(false);
    expect(await grant.settle()).toBe(8);
  });

  it("covers usage arriving during an open gateway call and stops if the pool cannot fund continuation", async () => {
    const { grant, meter, pool, stops } = grantFor({
      available: 20,
      ceiling: 25,
      minimum: 2,
    });
    await grant.start();
    meter.report(6);
    expect(await grant.startGatewayCall("child")).toBe(true);
    expect(pool.take(10)).toBe(true);
    meter.report(9);
    await settle();
    expect(grant.heldCredits()).toBe(9);
    await grant.finishGatewayCall("child", false);
    expect(stops).toEqual([
      { kind: "refused", requiredCredits: 2, availableCredits: 1 },
    ]);
    expect(meter.stopped).toBe(true);
    meter.report(11);
    expect(await grant.settle()).toBe(10);
    expect(await grant.startGatewayCall("late")).toBe(false);
  });

  it("keeps only incurred costs for a parked or cancelled turn", async () => {
    const { grant, meter, pool } = grantFor({
      available: 20,
      ceiling: 25,
      minimum: 2,
    });
    await grant.start();
    meter.report(6);
    expect(await grant.startGatewayCall("park")).toBe(true);
    await grant.finishGatewayCall("park", true);
    expect(grant.heldCredits()).toBe(6);
    expect(await grant.startGatewayCall("cancelled")).toBe(true);
    await grant.close();
    const calls = pool.calls.length;
    await grant.finishGatewayCall("cancelled", false);
    expect(pool.calls).toHaveLength(calls);
  });

  it("sizes the minimum as one hidden request with the CLI's own overhead", () => {
    const opus = getChatModelById(ChatModelId.NATIVE_CLAUDE_OPUS);
    expect(nativeRequestMinimumCredits(opus, 0, 1_000)).toBe(0);
    const minimum = nativeRequestMinimumCredits(opus, 1, 1_000);
    expect(minimum).toBeGreaterThan(
      nativeRequestMinimumCredits(opus, 1, 0) - 1e-9,
    );
    // 61k uncached input tokens at $4/M is already ~$0.24 = 24 credits before markup.
    expect(minimum).toBeGreaterThan(24);
  });
});

/**
 * The credits a run on a native agent holds: one grant for the whole turn,
 * because the agent sends many model requests nobody else sees.
 */

import { ceilLedgerCredits } from "@/credits/precision";

import type { ChatModelOption } from "../../../models";
import type { RequestHoldOutcome } from "../../../repository/billing/credit-holds";
import { worstCaseInputCredits } from "../../../repository/billing/input-cost-gate";
import {
  minAffordableOutputTokens,
  worstCaseOutputCredits,
} from "../../../repository/billing/output-cost-cap";
import { NATIVE_OVERHEAD_INPUT_TOKENS } from "./native-run-meter";

/**
 * A native run renews its grant in chunks of at least this many credits, so
 * a long agent turn takes a few pool locks instead of one per usage report.
 */
export const NATIVE_GRANT_CHUNK_CREDITS = 20;

/**
 * Smallest grant a native turn starts (or keeps running) with: ONE hidden
 * request at worst case: the prompt plus the CLI's own system prompt and
 * tools, uncached, and the model's minimum output.
 */
export function nativeRequestMinimumCredits(
  model: ChatModelOption,
  modelCost: number,
  inputTokens: number,
): number {
  if (modelCost === 0) {
    return 0;
  }
  const prompt = inputTokens + NATIVE_OVERHEAD_INPUT_TOKENS;
  return ceilLedgerCredits(
    worstCaseInputCredits(model, prompt) +
      worstCaseOutputCredits(model, minAffordableOutputTokens(model), prompt),
  );
}

/** Outcome of a native run grant check after a usage update. */
export type NativeGrantStop =
  /** The pool refused (or failed) the renewal the next request needs. */
  | { kind: "refused"; requiredCredits: number; availableCredits: number }
  /** The turn's own credit ceiling cannot pay another request. */
  | { kind: "ceiling"; requiredCredits: number; remainingCredits: number }
  /** Measured spend passed the ceiling: the CLI did not stop in time. */
  | { kind: "overrun"; spentCredits: number; ceilingCredits: number };

/** One reservation attempt of a native run grant. */
export type NativeChunkResult =
  | { kind: "granted"; granted: number }
  | {
      kind: "refused";
      outcome: Exclude<RequestHoldOutcome, { kind: "granted" }>;
    };

/** What the grant reads from the run's meter. */
export interface NativeGrantMeter {
  readonly turnEnded: boolean;
  liveCredits(): number;
  onUpdate(listener: () => void): void;
  stop(): void;
}

/**
 * Turn-wide credit grant of a native agent run: a first chunk before the CLI
 * starts, renewed (pool lock, reserveModelRequest) as the meter reports
 * spend, never above `ceiling` (the turn budget). When no grant can pay the
 * next hidden request, the run stops: `meter.stop()` asks the provider to
 * interrupt the CLI and `onStop` records the budget stop. The turn's charge
 * settles every hold (settlesTurnHolds); releaseAll frees the rest.
 */
export class NativeRunGrant {
  /** Credits held by this run (sum of its grants). */
  private held = 0;
  private readonly chunk: number;
  private operations = Promise.resolve();
  private checking = false;
  private stopped = false;
  private closing = false;
  private settlement?: Promise<number | undefined>;
  private readonly gatewayCalls = new Set<string>();
  private usedGateway = false;
  /** A sibling result may already have let the CLI start another request. */
  private gatewayContinued = false;

  constructor(
    private readonly deps: {
      meter: NativeGrantMeter;
      ceiling: number;
      /** One hidden request at worst case. */
      minimum: number;
      reserve: (desired: number, minimum: number) => Promise<NativeChunkResult>;
      shrink: (keepCredits: number) => Promise<number | null>;
      onStop: (stop: NativeGrantStop) => void;
    },
  ) {
    this.chunk = Math.max(NATIVE_GRANT_CHUNK_CREDITS, 4 * deps.minimum);
  }

  /** Reserve the first chunk; refused = the CLI never starts. */
  async start(): Promise<RequestHoldOutcome> {
    const { ceiling, minimum, meter } = this.deps;
    if (ceiling + 1e-9 < minimum) {
      return {
        kind: "refused",
        reservationDecision: "no-hold",
        requiredCredits: minimum,
        availableCredits: ceiling,
        spendable: ceiling,
        reserved: 0,
        holders: [],
      };
    }
    const first = await this.deps.reserve(
      Math.min(ceiling, this.chunk),
      minimum,
    );
    if (first.kind !== "granted") {
      return first.outcome;
    }
    this.held = first.granted;
    meter.onUpdate(() => this.check());
    return { kind: "granted", cap: { kind: "uncapped" } };
  }

  /** Credits currently held by the run. */
  heldCredits(): number {
    return this.held;
  }

  /** Stop mutating holds before settlement or release. */
  async close(): Promise<void> {
    this.closing = true;
    await this.operations;
  }

  /** A gateway call can reach a paid route even when its outer tool is free. */
  async startGatewayCall(id: string): Promise<boolean> {
    if (this.closing || this.stopped) {
      return false;
    }
    this.gatewayCalls.add(id);
    return this.enqueue(async () => {
      if (this.closing || this.stopped) {
        return false;
      }
      const spent = this.deps.meter.liveCredits();
      if (!this.gatewayContinued && this.held > spent) {
        const held = await this.deps.shrink(spent);
        if (held === null) {
          return false;
        }
        this.held = held;
      }
      this.usedGateway = true;
      // A usage report may have arrived while the shrink ran.
      return !this.closing && (await this.ensureCoverage(0));
    });
  }

  /** Reacquire one request before letting the CLI consume a persisted result. */
  async finishGatewayCall(id: string, stopping: boolean): Promise<void> {
    if (!this.gatewayCalls.has(id)) {
      return;
    }
    await this.enqueue(async () => {
      if (!this.gatewayCalls.delete(id)) {
        return;
      }
      if (this.gatewayCalls.size === 0) {
        this.gatewayContinued = false;
      } else if (!stopping) {
        this.gatewayContinued = true;
      }
      if (!this.closing && !this.stopped) {
        await this.ensureCoverage(stopping ? 0 : this.deps.minimum);
      }
    });
  }

  /**
   * Try to cover final usage reported during shutdown. A yielded turn can
   * collect only what it can still reserve without taking another call's hold.
   */
  settle(): Promise<number | undefined> {
    this.closing = true;
    this.settlement ??= this.enqueue(async () => {
      if (!this.usedGateway) {
        return undefined;
      }
      const missing = this.deps.meter.liveCredits() - this.held;
      if (missing > 1e-9) {
        const result = await this.deps.reserve(missing, 0.000001);
        if (result.kind === "granted") {
          this.held += result.granted;
        }
      }
      return this.held;
    });
    return this.settlement;
  }

  /** Usage updates and gateway boundaries share one queue of hold mutations. */
  check(): void {
    if (this.stopped || this.closing) {
      return;
    }
    let checked = this.deps.meter.liveCredits();
    const { ceiling } = this.deps;
    if (checked > ceiling + 1e-9) {
      this.stop({
        kind: "overrun",
        spentCredits: checked,
        ceilingCredits: ceiling,
      });
      return;
    }
    if (this.checking) {
      return;
    }
    this.checking = true;
    void this.enqueue(async () => {
      checked = this.deps.meter.liveCredits();
      if (this.stopped || this.closing) {
        return;
      }
      if (this.gatewayCalls.size > 0) {
        await this.ensureCoverage(
          this.gatewayContinued ? this.deps.minimum : 0,
        );
        return;
      }
      const { minimum } = this.deps;
      if (this.held - checked + 1e-9 >= minimum + this.chunk / 2) {
        return;
      }
      const room = ceiling - this.held;
      await this.ensureCoverage(
        minimum,
        Math.min(this.chunk, Math.max(0, room)),
      );
    }).finally(() => {
      this.checking = false;
      if (this.deps.meter.liveCredits() > checked + 1e-9) {
        this.check();
      }
    });
  }

  private enqueue<T>(operation: () => Promise<T>): Promise<T> {
    const pending = this.operations.then(operation);
    this.operations = pending.then(
      () => undefined,
      () => undefined,
    );
    return pending;
  }

  private async ensureCoverage(
    headroom: number,
    desired = 0,
  ): Promise<boolean> {
    while (!this.closing && !this.stopped) {
      const { ceiling, meter } = this.deps;
      const spent = meter.liveCredits();
      if (spent > ceiling + 1e-9) {
        this.stop({
          kind: "overrun",
          spentCredits: spent,
          ceilingCredits: ceiling,
        });
        return false;
      }
      // A terminal usage report is an invoice; the CLI cannot start another
      // request. Settlement collects it without reserving continuation credit.
      if (meter.turnEnded) {
        return true;
      }
      if (ceiling - spent + 1e-9 < headroom) {
        this.stop({
          kind: "ceiling",
          requiredCredits: headroom,
          remainingCredits: Math.max(0, ceiling - spent),
        });
        return false;
      }
      const needed = Math.max(0, spent + headroom - this.held);
      const target = Math.min(ceiling - this.held, Math.max(needed, desired));
      if (target < 0.000001 && needed <= 1e-9) {
        return true;
      }
      const result = await this.deps.reserve(
        target,
        needed > 0 ? needed : Math.min(target, 0.1),
      );
      if (result.kind === "granted" && result.granted > 0) {
        this.held += result.granted;
        desired = 0;
      } else if (meter.turnEnded || needed <= 1e-9) {
        desired = 0;
      } else {
        this.stop({
          kind: "refused",
          requiredCredits: needed,
          availableCredits:
            result.kind === "refused" && result.outcome.kind === "refused"
              ? result.outcome.availableCredits
              : 0,
        });
        return false;
      }
    }
    return false;
  }

  private stop(stop: NativeGrantStop): void {
    if (this.stopped || this.closing) {
      return;
    }
    this.stopped = true;
    this.deps.meter.stop();
    this.deps.onStop(stop);
  }
}

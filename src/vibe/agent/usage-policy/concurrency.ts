/**
 * Synchronous in-process value-budget reservation tracker so concurrent
 * admission requests cannot double-spend the final dollars of a source or
 * per-user weekly value budget before metering settles.
 */

export interface ValueBudgetReservationRequest {
  source: string;
  userId?: string | null;
  estimatedValueUsd: number;
  sourceWeeklyUsedUsd?: number | null;
  sourceWeeklyBudgetUsd?: number | null;
  userWeeklyValueUsd?: number | null;
  userWeeklyBudgetUsd?: number | null;
  ownerInteractive?: boolean;
}

export type ValueBudgetReservationResult =
  | {
      ok: true;
      release: () => void;
      inFlightSourceUsd: number;
      inFlightUserUsd: number;
    }
  | {
      ok: false;
      reason: "source_weekly_budget" | "grant_weekly_budget";
      inFlightSourceUsd: number;
      inFlightUserUsd: number;
    };

export class InFlightValueBudgetTracker {
  private readonly sourceInFlight = new Map<string, number>();
  private readonly userSourceInFlight = new Map<string, number>();

  private userKey(userId: string, source: string): string {
    return `${userId}:${source}`;
  }

  public pendingForSource(source: string): number {
    return this.sourceInFlight.get(source) ?? 0;
  }

  public pendingForUserSource(userId: string, source: string): number {
    return this.userSourceInFlight.get(this.userKey(userId, source)) ?? 0;
  }

  public tryReserve(
    req: ValueBudgetReservationRequest,
  ): ValueBudgetReservationResult {
    const amount = Math.max(0, req.estimatedValueUsd);
    const inFlightSourceUsd = this.pendingForSource(req.source);
    const inFlightUserUsd = req.userId
      ? this.pendingForUserSource(req.userId, req.source)
      : 0;

    if (
      !req.ownerInteractive &&
      req.sourceWeeklyBudgetUsd !== null &&
      req.sourceWeeklyBudgetUsd !== undefined
    ) {
      const projectedSource =
        (req.sourceWeeklyUsedUsd ?? 0) + inFlightSourceUsd + amount;
      if (projectedSource > req.sourceWeeklyBudgetUsd) {
        return {
          ok: false,
          reason: "source_weekly_budget",
          inFlightSourceUsd,
          inFlightUserUsd,
        };
      }
    }

    if (
      req.userId &&
      req.userWeeklyBudgetUsd !== null &&
      req.userWeeklyBudgetUsd !== undefined
    ) {
      const projectedUser =
        (req.userWeeklyValueUsd ?? 0) + inFlightUserUsd + amount;
      if (projectedUser > req.userWeeklyBudgetUsd) {
        return {
          ok: false,
          reason: "grant_weekly_budget",
          inFlightSourceUsd,
          inFlightUserUsd,
        };
      }
    }

    const nextSource = inFlightSourceUsd + amount;
    this.sourceInFlight.set(req.source, nextSource);

    let nextUser = inFlightUserUsd;
    if (req.userId) {
      nextUser = inFlightUserUsd + amount;
      this.userSourceInFlight.set(
        this.userKey(req.userId, req.source),
        nextUser,
      );
    }

    let released = false;
    const release = (): void => {
      if (released) {
        return;
      }
      released = true;
      const curSource = (this.sourceInFlight.get(req.source) ?? 0) - amount;
      if (curSource <= 1e-9) {
        this.sourceInFlight.delete(req.source);
      } else {
        this.sourceInFlight.set(req.source, curSource);
      }
      if (req.userId) {
        const key = this.userKey(req.userId, req.source);
        const curUser = (this.userSourceInFlight.get(key) ?? 0) - amount;
        if (curUser <= 1e-9) {
          this.userSourceInFlight.delete(key);
        } else {
          this.userSourceInFlight.set(key, curUser);
        }
      }
    };

    return {
      ok: true,
      release,
      inFlightSourceUsd: nextSource,
      inFlightUserUsd: nextUser,
    };
  }

  public clear(): void {
    this.sourceInFlight.clear();
    this.userSourceInFlight.clear();
  }
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeUsagePolicyBudgetTracker: InFlightValueBudgetTracker | undefined;
}

export const sharedPolicyBudgetTracker: InFlightValueBudgetTracker =
  (globalThis.__vibeUsagePolicyBudgetTracker ??=
    new InFlightValueBudgetTracker());

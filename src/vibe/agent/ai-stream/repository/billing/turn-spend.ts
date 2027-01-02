/**
 * What one turn and every helper it starts have spent, against the person's
 * "credits per turn" limit. One object per turn, handed down to each helper.
 */

/** One run's place in the turn. */
export interface TurnSpendSeat {
  /** Credits the turn's other runs have spent, live ones included. */
  others(): number;
  /** A queued message starts a new turn: what the others spent so far is over. */
  restart(): void;
  /** The run ended: its settled credits stay counted. */
  leave(credits: number): void;
}

export class TurnSpend {
  private readonly runs: { read: () => number }[] = [];
  /** Runs measured elsewhere (a connected instance), known once they end. */
  private elsewhere = 0;

  constructor(
    /** The person's limit; 0 = none. */
    readonly limit: number,
    /** The turn is a person's own chat, not a scheduled or background run. */
    readonly fromOwnChat: boolean,
  ) {}

  add(credits: number): void {
    this.elsewhere += credits;
  }

  /** `own` reads what this run has spent itself. */
  join(own: () => number): TurnSpendSeat {
    const run = { read: own };
    this.runs.push(run);
    const othersTotal = (): number =>
      this.runs.reduce(
        (sum, other) => (other === run ? sum : sum + other.read()),
        this.elsewhere,
      );
    let before = 0;
    return {
      others: () => othersTotal() - before,
      restart: () => {
        before = othersTotal();
      },
      leave: (credits) => {
        run.read = (): number => credits;
      },
    };
  }
}

/** One admitted turn: what was asked, what setup made ready, and what comes of it. */

import type { ResolvedRelayContext } from "next-vibe/realtime/core/relay-context";

import type { MessagesWsEmit } from "../../../chat/threads/[threadId]/messages/emitter";
import type { resolveTurnRunOptions } from "../../providers/native-agent/options/resolve";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import type { TurnLease } from "../intake/turn-admission";
import type { IncognitoTurnDeliveryCollector } from "../messages/incognito-delivery";
import type { StreamSetupResult } from "../setup/setup";
import type { TurnTiming } from "../timing/turn-timing";
import type { TurnOutcome } from "./turn-outcome";
import type { CreateAiStreamParams } from "./turn-params";

export interface Turn {
  /** The caller's request as it came in; `data` below is the resolved one. */
  asked: Omit<CreateAiStreamParams, "data"> & { awaitResult: boolean };
  data: AiStreamPostRequestOutput;
  ready: StreamSetupResult;
  outcome: TurnOutcome;
  /** The run that answers; also the turn's name for drain, Stop and the caller. */
  runId: string;
  userId: string | undefined;
  /** A person waits for this answer, not another agent, a task or a relay. */
  isPersonTurn: boolean;
  startedAt: number;
  timing: TurnTiming;
  lease: TurnLease;
  runOptions: Extract<
    Awaited<ReturnType<typeof resolveTurnRunOptions>>,
    { success: true }
  >;
  turnStepLimit: number;
  turnCreditLimit: number;
  loadSavedTurnLimits:
    | (() => Promise<{ turnStepLimit: number; turnCreditLimit: number }>)
    | undefined;
  resolvedRelayContext: ResolvedRelayContext | undefined;
  wsEmit: MessagesWsEmit;
  emitTitle: (threadId: string, title: string) => void;
  incognitoRun: IncognitoTurnDeliveryCollector | null;
  /** Null for a relay: its caller delivers the rows. */
  incognitoDelivery: IncognitoTurnDeliveryCollector | null;
}

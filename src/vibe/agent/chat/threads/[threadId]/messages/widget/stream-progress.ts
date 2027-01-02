import type { ChatMessage } from "../../../../db";
import { ChatMessageRole, ThreadStreamingState } from "../../../../enum";
import type { StepMessage, TurnSegment } from "./details-display";
import { isToolRunning } from "./tool-call-result";

type ProgressMessage = Pick<
  ChatMessage,
  "id" | "role" | "content" | "metadata"
>;

type StreamProgressTarget =
  | { location: "thread" }
  | { location: "message"; messageId: string };

export function getStreamProgressTarget(
  messages: readonly ProgressMessage[],
  streamingState: ThreadStreamingState | undefined,
): StreamProgressTarget | null {
  // An empty assistant row can start a new step after visible tool output.
  // Queued prompts do not start a step until the stream accepts them.
  const latest = messages.findLast(({ role, metadata }) => {
    switch (role) {
      case ChatMessageRole.USER:
        return !metadata?.isQueued;
      case ChatMessageRole.ASSISTANT:
      case ChatMessageRole.ERROR:
        return true;
      case ChatMessageRole.TOOL:
        return Boolean(metadata?.toolCall);
      default:
        return false;
    }
  });

  // A turn parked between two steps waits until a server continues it, up to
  // half a minute after a deploy. The answer goes on, so it reads as working.
  const parked =
    streamingState === ThreadStreamingState.WAITING &&
    latest?.role === ChatMessageRole.TOOL;
  if (
    streamingState !== ThreadStreamingState.STREAMING &&
    !parked &&
    !(
      latest?.role === ChatMessageRole.ASSISTANT && latest.metadata?.isStreaming
    )
  ) {
    return null;
  }

  if (!latest || latest.role === ChatMessageRole.USER) {
    return { location: "thread" };
  }

  // Every tool of the step has returned and the model is on its next step,
  // which has no assistant row until its first output. A model that thinks
  // without streaming it (prod 2026-12-14: Venice Qwen 3.6 Plus, 104 s)
  // otherwise left a finished tool row and no sign of progress. The target
  // is the tool row, so its message group shows the progress and keeps its
  // steps row working instead of "Done" (prod 2026-12-19 T-159: 370 s).
  if (latest.role === ChatMessageRole.TOOL) {
    const lastNonTool = messages.findLastIndex(
      ({ role }) => role !== ChatMessageRole.TOOL,
    );
    const stepTools = messages
      .slice(lastNonTool + 1)
      .flatMap(({ metadata }) =>
        metadata?.toolCall ? [metadata.toolCall] : [],
      );
    const allReturned = stepTools.every(
      (toolCall) =>
        (toolCall.result !== undefined || toolCall.error !== undefined) &&
        !toolCall.isPartial &&
        !toolCall.waitingForConfirmation &&
        toolCall.status !== "pending",
    );
    return allReturned ? { location: "message", messageId: latest.id } : null;
  }

  // An opening think tag by itself renders no reasoning block.
  return latest.role === ChatMessageRole.ASSISTANT &&
    !latest.metadata?.isCompacting &&
    !latest.metadata?.generatedMedia?.url &&
    /^\s*(?:<think>\s*)?$/i.test(latest.content ?? "")
    ? { location: "message", messageId: latest.id }
    : null;
}

/**
 * The approval card the chat waits at. Only one of the current turn holds the
 * view: a card the person wrote past stays answerable, but following it would
 * throw every later message back up to it (T-266).
 */
export function findOpenApprovalId(
  messages: readonly ProgressMessage[],
): string | undefined {
  const turnStart = messages.findLastIndex(
    ({ role, metadata }) =>
      role === ChatMessageRole.USER && !metadata?.isQueued,
  );
  return messages
    .slice(turnStart + 1)
    .find(({ metadata }) => metadata?.toolCall?.waitingForConfirmation)?.id;
}

interface TurnIndicator {
  /** The turn's newest steps row is still working and says so itself. */
  stepsRunning: boolean;
  /** Nothing in the turn shows the work, so the thinking line does. */
  thinkingLine: boolean;
}

/**
 * The one place that decides what shows a running answer: its steps row or
 * the thinking line, never both.
 */
export function getTurnIndicator<M extends StepMessage>(turn: {
  /** The turn as the reader sees it; empty where steps have no row. */
  segments: readonly TurnSegment<M>[];
  /** The stream progress target is in this turn. */
  inProgress: boolean;
  /** A message of the turn is being written. */
  isWriting: boolean;
  /** The turn stands still until the person chooses. */
  waitsForChoice: boolean;
}): TurnIndicator {
  const last = turn.segments.at(-1);
  const step = last?.kind === "steps" ? last.steps.at(-1) : undefined;
  const stepsRunning =
    step !== undefined &&
    !turn.waitsForChoice &&
    (turn.inProgress ||
      turn.isWriting ||
      (step.kind === "thinking" && step.isOpen) ||
      // Calls of one step come back in any order.
      (last?.kind === "steps" &&
        last.steps.some(
          (each) => each.kind === "tool" && isToolRunning(each.toolCall),
        )));
  return { stepsRunning, thinkingLine: turn.inProgress && !stepsRunning };
}

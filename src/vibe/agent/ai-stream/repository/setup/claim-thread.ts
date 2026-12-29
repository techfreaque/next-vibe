/** Makes a run the one that answers in a thread, and one that can be stopped. */

import "server-only";

import type { ChatThread } from "../../../chat/db";
import { ThreadStreamingState } from "../../../chat/enum";
import type { AiStreamPostRequestOutput } from "../../stream/definition";
import { admitReplacing } from "../intake/turn-admission";
import { controlAbort } from "../run-state/constants";
import { LocalStreamRuns } from "../run-state/local-stream-runs";
import { bindOwnedRunController } from "../run-state/run-heartbeat";
import { StreamControl } from "../run-state/stream-control";
import { emitStreamingState } from "../run-state/streaming-state";
import { stoppedBeforeListening } from "./early-stop";
import type { AiStreamSetupParams, SetupStreamRun } from "./setup";

export class ThreadClaim {
  private isActive = false;
  /** Ends the listening for a Stop. Does nothing before the run is active. */
  release: () => void = () => undefined;

  constructor(
    private readonly p: {
      params: AiStreamSetupParams;
      data: AiStreamPostRequestOutput;
      isIncognito: boolean;
      runId: string;
      controller: AbortController;
      onSetupRun: (run: SetupStreamRun) => void;
    },
  ) {}

  async activate(
    threadId: string,
    isNew: boolean,
    place?: Pick<ChatThread, "rootFolderId" | "folderId">,
  ): Promise<void> {
    const { params, data, isIncognito, runId, controller, onSetupRun } = this.p;
    const { logger, user } = params;
    if (this.isActive) {
      return;
    }
    const control = StreamControl.subscribe(threadId, runId, user, logger);
    void control.signal.then(({ source }) => {
      controller.abort(controlAbort(source));
      return undefined;
    });
    this.isActive = true;
    this.release = control.cancel;
    if (!isIncognito || params.incognitoConfirmation) {
      const deregister = LocalStreamRuns.register({
        threadId,
        runId,
        rootFolderId: data.rootFolderId,
        ownerKey: user.isPublic ? user.leadId : user.id,
        controller: controller,
      });
      this.release = (): void => {
        control.cancel();
        deregister();
      };
      onSetupRun({
        threadId,
        runId,
        release: this.release,
      });
    }
    // Only now: whoever sees the answer running can also stop it.
    params.incognitoConfirmation?.emit("streaming-state-changed", {
      responseData: { streamingState: ThreadStreamingState.STREAMING },
    });
    if (!isIncognito) {
      // Admission took a free thread and creation a new one. A thread another
      // run still writes to is taken only now: a confirmed tool call after its
      // message accepted the answer, a retry after its model and credit checks.
      const replacedRunId =
        params.claimedRunId || isNew
          ? params.replacedRunId
          : (await admitReplacing(threadId, logger, { runId }))?.replacedRunId;
      bindOwnedRunController(runId, controller);
      StreamControl.replace({ threadId, runId, replacedRunId }, user, logger);
      await emitStreamingState({
        threadId,
        state: ThreadStreamingState.STREAMING,
        runId,
        rootFolderId: place?.rootFolderId,
        subFolderId: place?.folderId,
        logger,
        user,
        resolvedRelayContext: params.resolvedRelayContext,
      });
    }
    const stopped = await stoppedBeforeListening({
      user,
      messageId: data.userMessageId,
      claim: isIncognito ? undefined : { threadId, runId },
    });
    if (stopped) {
      logger.info("[Cancel] Run was stopped before it listened", {
        threadId,
        runId,
        source: stopped,
      });
      controller.abort(controlAbort(stopped));
    }
  }
}

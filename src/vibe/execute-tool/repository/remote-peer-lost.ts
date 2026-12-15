/**
 * A remote call whose result can no longer arrive: the peer instance it was
 * sent to went offline (its reverse-ws socket closed or fell silent past the
 * heartbeat deadline) before it answered.
 *
 * Every such call is ONE error row, grouped by this message and carrying the
 * peer, its transports, the tool and the run/task ids (never user content),
 * and is settled through the same path as a peer-reported failure
 * (settleRemoteCallResult), so the waiting loop continues in every callback
 * mode.
 */

import "server-only";

import type { EndpointLogger } from "../../logger/types";
import type { PeerPresence } from "../../remote-connection/peer-presence";

export const REMOTE_PEER_LOST_MESSAGE =
  "[RouteExecute] Remote call lost: peer instance went offline before answering";

export function logRemotePeerLost(
  logger: EndpointLogger,
  details: {
    /** Where the loss was established: the live inline wait or a parked call. */
    stage: "inline-wait" | "parked";
    instanceId: string;
    toolName: string | null;
    callId: string;
    runId: string | null;
    callbackMode: string | null;
    requestTransport: string;
    resultTransport: string | null;
    peerPresence: PeerPresence;
    /** How long the call waited for its result before the loss was settled. */
    waitedMs: number | null;
    /** Whether the waiting run continues with the failure (a backlog row does not). */
    revived: boolean;
  },
): void {
  // One group per stage and transport pair; the peer, tool and ids differ
  // per occurrence and ride the stored sample (refusalDetail).
  logger.error(REMOTE_PEER_LOST_MESSAGE, {
    stage: details.stage,
    requestTransport: details.requestTransport,
    resultTransport: details.resultTransport,
    refusalDetail: {
      instanceId: details.instanceId,
      toolName: details.toolName,
      callbackMode: details.callbackMode,
      callId: details.callId,
      runId: details.runId,
      waitedMs: details.waitedMs,
      revived: details.revived,
      peerPresence: details.peerPresence,
    },
  });
}

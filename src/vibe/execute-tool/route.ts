/**
 * Route Execute Route
 * POST /api/[locale]/system/unified-interface/execute-tool
 */

import { Methods } from "../core/definition/enums";
import { endpointsHandler } from "../core/route/multi";
import executeDefinition from "./definition";
import { RouteExecuteRepository } from "./repository";
import { AcceptSignals } from "./repository/accept-signals";
import { ControlSignals } from "./repository/control-signals";
import { handleIncomingToolRequest } from "./repository/incoming";
import { PeerMediaDelivery } from "./repository/peer-media-delivery";
import { RelayHeartbeats } from "./repository/relay-heartbeats";
import { handleToolResult } from "./repository/result-handler";
import { withDirectDispatchContext } from "./repository/transport/direct-context";

export const { POST, tools } = endpointsHandler({
  endpoint: executeDefinition,
  [Methods.POST]: {
    handler: async ({
      data,
      user,
      locale,
      logger,
      t,
      toolExecutionContext,
      platform,
      request,
    }) =>
      RouteExecuteRepository.execute(
        data,
        user,
        locale,
        logger,
        t,
        await withDirectDispatchContext(
          toolExecutionContext,
          request?.headers,
          user,
          logger,
        ),
        platform,
      ),
    onRemoteEvent: {
      "tool-execute-request": (props) => handleIncomingToolRequest(props),
      "tool-execute-result": (props) => handleToolResult(props),
      "tool-media-delivered": (props) =>
        PeerMediaDelivery.handleAcknowledgement(props),
      "tool-control": (props) => ControlSignals.relayFromPeer(props),
      "call-accepted": (props) => AcceptSignals.relayFromPeer(props),
      "relay-heartbeat": (props) => RelayHeartbeats.relayFromPeer(props),
    },
  },
});

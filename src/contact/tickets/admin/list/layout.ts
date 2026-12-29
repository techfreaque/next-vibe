import type { DashboardDefault } from "next-vibe/dataflow/dashboard/repository";
import type { SenseBlock } from "next-vibe/dataflow/dashboard/schema";

import { SUPPORT_TICKETS_ADMIN_ALIAS } from "../../constants";

function supportBlock(
  figure: string,
  display: SenseBlock["display"],
): SenseBlock {
  return {
    id: figure,
    source: { tool: SUPPORT_TICKETS_ADMIN_ALIAS, figure },
    display,
    width: display === "table" ? 12 : 3,
  };
}

export const supportQueueDashboard: DashboardDefault = {
  dashboard: SUPPORT_TICKETS_ADMIN_ALIAS,
  sources: [SUPPORT_TICKETS_ADMIN_ALIAS],
  blocks: [
    supportBlock("openTickets", "tile"),
    supportBlock("waitingTickets", "tile"),
    supportBlock("closedTickets", "tile"),
    supportBlock("ticketsNeedingReply", "tile"),
    supportBlock("firstReplyTime", "tile"),
    supportBlock("longestReplyTimes", "table"),
  ],
};

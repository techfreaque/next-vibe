import { getElementById } from "next-vibe/ui/lib/dom";

import { DOM_IDS } from "../layout";

/** The bar over the top of the chat covers this much of it. */
const TOP_BAR_PX = 68;
/** A message of which less shows counts as out of view. */
const MIN_VISIBLE_PX = 24;

/** Ids of the chat's rows the person sees now, from top to bottom. */
export function rowsOnScreen(inputHeight: number): string[] {
  const container = getElementById(DOM_IDS.MESSAGES_CONTAINER);
  if (!container) {
    return [];
  }
  const area = container.getBoundingClientRect();
  const top = area.top + TOP_BAR_PX;
  const bottom = area.bottom - inputHeight;
  return [...container.querySelectorAll("[data-chat-message-ids]")].flatMap(
    (element) => {
      const row = element.getBoundingClientRect();
      const visible = Math.min(row.bottom, bottom) - Math.max(row.top, top);
      return visible >= Math.min(MIN_VISIBLE_PX, row.height) && row.height > 0
        ? (element.getAttribute("data-chat-message-ids") ?? "").split(" ")
        : [];
    },
  );
}

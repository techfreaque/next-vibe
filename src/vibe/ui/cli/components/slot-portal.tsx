import type * as React from "react";

import type {
  SlotHostProps,
  SlotPortalProps,
} from "../../web/components/slot-portal";

export type {
  SlotHostProps,
  SlotPortalProps,
  SlotTarget,
} from "../../web/components/slot-portal";

/** Slots exist only in the web /tools frame; this platform renders inline. */
export function SlotHost(props: SlotHostProps): React.JSX.Element | null {
  void props;
  return null;
}
SlotHost.displayName = "SlotHost";

export function SlotPortal(props: SlotPortalProps): React.JSX.Element | null {
  void props;
  return null;
}
SlotPortal.displayName = "SlotPortal";

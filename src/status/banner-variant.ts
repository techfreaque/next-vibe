/** Banner colour of a state, shared by the widgets of the status page. */

import { ComponentState, type ComponentStateValue } from "./enum";

export function bannerVariant(
  state: ComponentStateValue,
): "success" | "warning" | "danger" | "info" {
  switch (state) {
    case ComponentState.DOWN:
      return "danger";
    case ComponentState.DEGRADED:
      return "warning";
    case ComponentState.MAINTENANCE:
      return "info";
    default:
      return "success";
  }
}

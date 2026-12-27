/**
 * Who made a change, as the history shows it (client-safe).
 */
import { CortexRevisionSource } from "./enum";

export const CORTEX_REVISION_SOURCE_LABELS = {
  [CortexRevisionSource.AI]: "widget.byAi",
  [CortexRevisionSource.USER]: "widget.byUser",
  [CortexRevisionSource.BACKGROUND]: "widget.byBackground",
  [CortexRevisionSource.SYNC]: "widget.bySync",
} as const;

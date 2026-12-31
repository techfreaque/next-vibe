import "server-only";

import type { JsonValue } from "next-vibe/core/utils/json";

import { AlertKind, type AlertKindValue } from "./enum";
import type { AlertComposer, AlertContext, AlertReport } from "./report";

/** Who writes the text of each kind. The owner of the data does. */
const COMPOSERS: Record<typeof AlertKindValue, () => Promise<AlertComposer>> = {
  [AlertKind.FREE_POOL]: async () =>
    (await import("@/credits/public-cap/alert/report")).freePoolAlert,
};

export async function composeAlert(
  kind: typeof AlertKindValue,
  facts: JsonValue,
  context: AlertContext,
): Promise<AlertReport | null> {
  return (await COMPOSERS[kind]()).compose(facts, context);
}

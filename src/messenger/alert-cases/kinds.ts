import "server-only";

import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { AlertKind, type AlertKindValue } from "./enum";
import type { AlertComposer } from "./report";

/** Who writes the text of each kind. The owner of the data does. */
const COMPOSERS: Record<typeof AlertKindValue, () => Promise<AlertComposer>> = {
  [AlertKind.FREE_POOL]: async () =>
    (await import("@/credits/public-cap/alert/report")).freePoolAlert,
  [AlertKind.PAYMENT]: async () =>
    (await import("@/payment/risk/alert/report")).paymentAlert,
  [AlertKind.PROVIDER]: async () =>
    (await import("@/finance/alert/provider-report")).providerAlert,
  [AlertKind.FINANCE]: async () =>
    (await import("@/finance/alert/finance-report")).financeAlert,
  [AlertKind.MODEL]: async () =>
    (await import("@/analytics/api-reliability/provider-cap-alert/report"))
      .modelAlert,
  [AlertKind.SIGNUPS]: async () =>
    (await import("@/credits/anti-farming/alert/report")).signupAlert,
  [AlertKind.API_ACCESS]: async () =>
    (await import("@/api-keys/unlock/alert/report")).lockedAccountAlert,
  [AlertKind.SYSTEM]: async () => (await import("./system/report")).systemAlert,
};

export async function alertComposer(
  kind: typeof AlertKindValue,
): Promise<AlertComposer> {
  return await COMPOSERS[kind]();
}

/**
 * Load every composer. The first load evaluates each owner's report module and
 * blocked the event loop for 320 ms inside the check's first run with a case.
 */
export async function warmAlertComposers(): Promise<void> {
  for (const load of Object.values(COMPOSERS)) {
    await load();
    await yieldToEventLoop();
  }
}

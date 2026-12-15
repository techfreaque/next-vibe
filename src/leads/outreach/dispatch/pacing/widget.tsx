"use client";

import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { DispatchStats } from "../widget-parts";
import type definitions from "./definition";

export default function PacingWidget(): JSX.Element | null {
  const result = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  if (!result) {
    return null;
  }
  return (
    <WidgetShell>
      <DispatchStats
        rows={[
          [t("fields.coldMode"), t(result.coldMode)],
          [t("fields.coldSent"), result.coldSent],
          [t("fields.coldReserved"), result.coldReserved],
          [t("fields.coldCap"), result.coldCap],
          [
            t("fields.followupOpen"),
            t(result.followupOpen ? "mode.open" : "result.followupCap"),
          ],
          [t("fields.followupsSent"), result.followupsSent],
          [t("fields.followupsReserved"), result.followupsReserved],
          [t("fields.followupCap"), result.followupCap],
          [t("fields.bounced"), result.bounced],
          [t("fields.verified"), result.verified],
          [t("fields.verifiedBounced"), result.verifiedBounced],
          [t("fields.allSent"), result.allSent],
          [t("fields.allBounced"), result.allBounced],
        ]}
      />
    </WidgetShell>
  );
}

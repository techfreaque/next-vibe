"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  useWidgetEndpointMutations,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { type JSX, useState } from "react";

import type definition from "./definition";
import { legacyRevenueBlocks } from "./layout";

export function SubscriptionStatsContainer(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const mutations = useWidgetEndpointMutations();
  const [legacyOpen, setLegacyOpen] = useState(false);
  const ownLayout = data?.view?.origin !== "default";
  return (
    <SenseDashboardWidget
      compactActions
      visibleBlock={(block) =>
        ownLayout || legacyOpen || !legacyRevenueBlocks.has(block.id)
      }
      footer={
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={mutations?.read?.isFetching}
            onClick={() => void mutations?.read?.refetch?.()}
          >
            {t("widget.refresh")}
          </Button>
          {!ownLayout && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLegacyOpen((open) => !open)}
            >
              {legacyOpen ? t("widget.hideLegacy") : t("widget.showLegacy")}
            </Button>
          )}
        </Div>
      }
    />
  );
}

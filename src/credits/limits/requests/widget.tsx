"use client";

import { formatTimestamp } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { scopedTranslation } from "../i18n";
import { asksText } from "../text";
import type endpoints from "./definition";

/** Every open request. A click opens the limits of that person. */
export function LimitRequests(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  const open = async (userId: string): Promise<void> => {
    const { default: person } = await import("../user/[userId]/definition");
    navigation.push(person.GET, { urlPathParams: { userId } });
  };
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("requests.title")}
        subtitle={t("requests.description")}
      />
      {!value ? (
        <LoadingBlock />
      ) : value.requests.length === 0 ? (
        <EmptyBlock
          title={t("requests.empty")}
          message={t("requests.emptyHint")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {value.requests.map((request) => (
            <ListItem
              key={request.id}
              title={asksText(t, request.name, request, locale)}
              subtitle={request.reason}
              wrapTitle
              wrapSubtitle
              meta={formatTimestamp(request.createdAt, locale)}
              actions={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => void open(request.userId)}
                >
                  {t("requests.open")}
                </Button>
              }
              onClick={() => void open(request.userId)}
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}

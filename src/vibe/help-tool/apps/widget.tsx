"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX } from "react";

import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "../../unified-ui/_shared/use-widget-context";
import { useEndpoint } from "../../unified-ui/hooks/use-endpoint";
import { type AppActions, useAppActions } from "./actions";
import appsEndpoints, { type AppsResponse } from "./definition";
import { scopedTranslation } from "./i18n";
import { type AppsChoice, AppsView } from "./view";

const appsRead = { GET: appsEndpoints.GET };

/** The page "Apps" in Settings. */
export function AppsWidget(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <WidgetShell scroll={false}>
      <WidgetHeader size="page" title={t("title")} />
      <Apps />
    </WidgetShell>
  );
}

/** The apps with their current state, as the page or as a step. */
export function Apps({
  choice,
}: {
  choice?: (data: AppsResponse, actions: AppActions) => AppsChoice;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const { read } = useEndpoint(appsRead, undefined, logger, user);
  const { response, refetch } = read;
  const data = response?.success ? response.data : undefined;
  if (data) {
    return <LoadedApps data={data} choice={choice} />;
  }
  if (response?.success !== false) {
    return <LoadingBlock />;
  }
  return (
    <Div className="flex flex-col items-start gap-3">
      <P role="alert">{response.message}</P>
      <Button type="button" variant="outline" onClick={() => void refetch()}>
        {t("retry")}
      </Button>
    </Div>
  );
}

function LoadedApps({
  data,
  choice,
}: {
  data: AppsResponse;
  choice?: (data: AppsResponse, actions: AppActions) => AppsChoice;
}): JSX.Element {
  const locale = useWidgetLocale();
  const actions = useAppActions(data);
  return (
    <AppsView
      data={data}
      actions={actions}
      locale={locale}
      choice={choice?.(data, actions)}
    />
  );
}

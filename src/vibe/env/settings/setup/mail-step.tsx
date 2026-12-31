"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { H2, P } from "next-vibe/ui/components/typography";
import { type JSX, useEffect, useState } from "react";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
} from "../../../unified-ui/_shared/use-widget-context";
import { resolveEndpoint } from "../../../unified-ui/hooks/resolve-endpoint";
import { EndpointsPage } from "../../../unified-ui/renderers/web/EndpointsPage";
import type endpoints from "./definition";

/** Outgoing mail. The screen belongs to the mail accounts of the app. */
export function MailStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const props = { user, locale, logger, platform };
  const [screens, setScreens] =
    useState<Record<"status" | "form", CreateApiEndpointAny | null>>();
  useEffect(() => {
    void Promise.all([
      resolveEndpoint("system-mail"),
      resolveEndpoint("system-mail-save"),
    ]).then(([status, form]) => setScreens({ status, form }));
  }, []);

  return (
    <Div className="flex flex-col gap-5">
      <Div className="flex flex-col gap-1">
        <H2 className="border-0 p-0 text-xl font-semibold">
          {t("mail.title")}
        </H2>
        <P className="text-muted-foreground">{t("mail.body")}</P>
      </Div>
      {!screens && <LoadingBlock />}
      {screens?.status && (
        <EndpointsPage {...props} endpoint={{ GET: screens.status }} />
      )}
      {screens?.form && (
        <EndpointsPage {...props} endpoint={{ POST: screens.form }} />
      )}
      <Div className="flex justify-between gap-2 border-t pt-5">
        <Button type="button" variant="ghost" onClick={onBack}>
          {t("back")}
        </Button>
        <Button type="button" size="lg" variant="outline" onClick={onNext}>
          {t("continue")}
        </Button>
      </Div>
    </Div>
  );
}

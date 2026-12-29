"use client";

import { Button } from "next-vibe/ui/components/button";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { FilingDownloadButton } from "../shared/download-button";
import type definition from "./definition";

export function FilingOriginalWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("original.title")}
        subtitle={t("original.description")}
        backButton={
          navigation.canGoBack && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              {t("back")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {data && (
        <>
          <P>{data.filename}</P>
          <P className="break-all">
            {t("fields.sha256")} {data.sha256}
          </P>
          {interactive && !responseOnly && (
            <FilingDownloadButton
              original={data}
              label={t("actions.saveOriginal")}
            />
          )}
        </>
      )}
    </WidgetShell>
  );
}

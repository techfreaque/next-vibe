"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";
import { scopedTranslation } from "./i18n";
import { ReportView } from "./report-view";

export function ModelCatalogScanWidget(): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const value = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const dashboard = value?.view && <SenseDashboardWidget inline />;

  const handleRun = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      navigation.push(def.default.POST, {});
    })();
  };

  const runButton = (
    <Button type="button" className="min-h-11" onClick={handleRun}>
      {t("widget.runNow")}
    </Button>
  );

  if (value?.scan && value.report) {
    return (
      <ReportView
        scan={value.scan}
        report={value.report}
        history={value.history}
        locale={locale}
        title={t("get.title")}
        buttons={runButton}
        dashboard={dashboard}
      />
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("get.title")}
        backButton={
          navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={(): void => navigation.pop()}
            >
              {t("widget.back")}
            </Button>
          ) : undefined
        }
      />
      {dashboard}
      {value && (
        <EmptyBlock
          title={t("widget.empty.title")}
          message={t("widget.empty.message")}
          action={{ label: t("widget.runNow"), onClick: handleRun }}
        />
      )}
    </WidgetShell>
  );
}

export function ModelCatalogScanRunWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const children = field.children;
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const result = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={(): void => navigation.pop()}
    >
      {t("widget.back")}
    </Button>
  ) : undefined;

  return (
    <WidgetShell layout="page" className="gap-4">
      {!(result?.scan && result.report) && (
        <WidgetHeader
          size="page"
          title={t("post.title")}
          backButton={backButton}
        />
      )}
      <Div className="grid gap-3 @md:grid-cols-2">
        <BooleanFieldWidget fieldName="force" field={children.force} />
        <BooleanFieldWidget fieldName="sendEmail" field={children.sendEmail} />
      </Div>
      <FormAlertWidget field={{}} />
      <Div className="flex justify-end @max-md:[&_button]:min-h-11 @max-md:[&_button]:w-full">
        <SubmitButtonWidget<typeof definition.POST>
          field={{
            text: "widget.runNow",
            loadingText: "widget.running",
            icon: "search",
            variant: "primary",
            size: "sm",
          }}
        />
      </Div>
      {result?.skipped ? (
        <P className="text-sm text-muted-foreground">{t("widget.skipped")}</P>
      ) : null}
      {result?.scan && result.report ? (
        <ReportView
          scan={result.scan}
          report={result.report}
          locale={locale}
          title={t("post.title")}
          buttons={backButton}
        />
      ) : null}
    </WidgetShell>
  );
}

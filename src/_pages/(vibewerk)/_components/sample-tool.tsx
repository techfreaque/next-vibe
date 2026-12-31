"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { H3, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { EndpointFormValues } from "next-vibe/unified-ui/_shared/react-types";
import { NavigationStackProvider } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { EndpointRenderer } from "next-vibe/unified-ui/renderers/web/EndpointRenderer";
import type { JSX } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { STORY_DEMO_VISITOR } from "@/_pages/(unbottled)/story/_components/demo-visitor";

import { scopedTranslation } from "../i18n";
import type { Field } from "./sample-data";
import { sampleTools, Severity } from "./sample-tools";

/** A tool as the app draws it. Saving checks the fields and keeps nothing. */
function ToolForm<TEndpoint extends CreateApiEndpointAny>({
  locale,
  endpoint,
  values,
}: {
  locale: CountryLanguage;
  endpoint: TEndpoint;
  values: EndpointFormValues<TEndpoint>;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const [saved, setSaved] = useState(false);
  const form = useForm<EndpointFormValues<TEndpoint>>({
    resolver: zodResolver(endpoint.formSchema),
    values,
  });
  return (
    <Div className="p-5 sm:p-6">
      <H3 className="mb-4 text-xl font-semibold tracking-tight">
        {endpoint.scopedTranslation.scopedT(locale).t(endpoint.title)}
      </H3>
      <NavigationStackProvider>
        <EndpointRenderer
          endpoint={endpoint}
          locale={locale}
          form={form}
          onSubmit={() => setSaved(true)}
          response={undefined}
          logger={logger}
          user={STORY_DEMO_VISITOR}
          platform={Platform.NEXT_PAGE}
        />
      </NavigationStackProvider>
      <P aria-live="polite" className="mt-3 text-sm text-muted-foreground">
        {t(saved ? "tools.saved" : "tools.note")}
      </P>
    </Div>
  );
}

/** The tool that answers the sentence of a field. */
export function SampleTool({
  locale,
  field,
}: {
  locale: CountryLanguage;
  field: Field;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  switch (field) {
    case "office":
      return (
        <ToolForm
          locale={locale}
          endpoint={sampleTools.keys}
          values={{
            key: t("tools.keys.sample.key"),
            holder: t("tools.keys.sample.holder"),
            back: "2027-01-22",
            deposit: 20,
          }}
        />
      );
    case "trade":
      return (
        <ToolForm
          locale={locale}
          endpoint={sampleTools.siteReport}
          values={{
            site: t("tools.siteReport.sample.site"),
            hours: 3,
            material: t("tools.siteReport.sample.material"),
            open: t("tools.siteReport.sample.open"),
          }}
        />
      );
    case "firm":
      return (
        <ToolForm
          locale={locale}
          endpoint={sampleTools.matter}
          values={{
            client: "Autohaus Lindner",
            opponent: "Reifen Nord",
            area: t("tools.matter.sample.area"),
            limitation: "2027-12-31",
          }}
        />
      );
    case "security":
      return (
        <ToolForm
          locale={locale}
          endpoint={sampleTools.weakness}
          values={{
            system: t("tools.weakness.sample.system"),
            severity: Severity.HIGH,
            what: t("tools.weakness.sample.what"),
            due: "2027-01-12",
          }}
        />
      );
  }
}

"use client";

import { WidgetDataSchema } from "next-vibe/core/utils/json";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import {
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "next-vibe/ui/components/form/form";
import { Textarea } from "next-vibe/ui/components/textarea";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import type definition from "./definition";

export function BackgroundAgentSetupWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const [draft, setDraft] = useState<string>();
  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} />
      <FormAlertWidget field={{}} />
      {interactive && !responseOnly && form && (
        <>
          <FormField
            control={form.control}
            name="setup"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("setup")}</FormLabel>
                <FormControl>
                  <Textarea
                    ref={field.ref}
                    name={field.name}
                    rows={8}
                    value={draft ?? JSON.stringify(field.value, null, 2) ?? ""}
                    onBlur={field.onBlur}
                    onChange={(event) => {
                      const source = event.target.value;
                      setDraft(source);
                      try {
                        const json = WidgetDataSchema.safeParse(
                          JSON.parse(source),
                        );
                        field.onChange(json.success ? json.data : source);
                      } catch {
                        field.onChange(source);
                      }
                    }}
                  />
                </FormControl>
                <FormDescription>{t("setupDescription")}</FormDescription>
                <FormMessage t={t} />
              </FormItem>
            )}
          />
          <SubmitButtonWidget<typeof definition.POST> field={{}} />
        </>
      )}
      {data && (
        <DetailGrid>
          <DetailField label={t("threadId")} value={data.threadId} />
          {data.scheduleId && (
            <DetailField label={t("scheduleId")} value={data.scheduleId} />
          )}
          {data.executionId && (
            <DetailField label={t("executionId")} value={data.executionId} />
          )}
        </DetailGrid>
      )}
    </WidgetShell>
  );
}

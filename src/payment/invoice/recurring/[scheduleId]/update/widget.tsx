"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";
import { z } from "zod";

import { RecurringScheduleForm } from "../../shared/schedule-form";
import getDefinition from "../get/definition";
import type definition from "./definition";

export function RecurringUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const data = useWidgetValue<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const scheduleId = form.watch("scheduleId");
  const read = useApiQuery({
    endpoint: getDefinition.GET,
    urlPathParams: { scheduleId },
    options: { enabled: interactive && Boolean(scheduleId) && !data?.saved },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  });
  const saved = read.data?.schedule.id === scheduleId ? read.data : undefined;

  // Open the form with the saved values.
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || filledFor.current === saved.schedule.id) {
      return;
    }
    const { schedule, lines } = saved;
    filledFor.current = schedule.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("partnerId", schedule.partnerId ?? "", opts);
    form.setValue("frequency", schedule.frequency, opts);
    form.setValue("nextRunDate", schedule.nextRunDate, opts);
    form.setValue("endDate", schedule.endDate ?? undefined, opts);
    form.setValue("delivery", schedule.delivery, opts);
    form.setValue("dueDays", schedule.dueDays, opts);
    form.setValue(
      "currency",
      z.enum(CurrenciesArr).safeParse(schedule.currency).data,
      opts,
    );
    form.setValue("vatTreatment", schedule.vatTreatment ?? undefined, opts);
    form.setValue("title", schedule.title, opts);
    form.setValue("notes", schedule.notes ?? undefined, opts);
    form.setValue(
      "lineItems",
      lines.map((line) => ({
        ...line,
        productId: line.productId ?? undefined,
      })),
      opts,
    );
  }, [form, saved]);

  const openRecord = (id: string): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    navigation.replace(getDefinition.GET, {
      urlPathParams: { scheduleId: id },
    });
  };
  useOpenSaved(data?.saved ? scheduleId : undefined, openRecord);

  if (data?.saved) {
    return (
      <WidgetShell layout="page">
        <ResultBanner variant="success" title={t("recurring.updateSuccess")}>
          <Button
            type="button"
            size="sm"
            onClick={() => openRecord(scheduleId)}
          >
            {t("recurring.open")}
          </Button>
        </ResultBanner>
      </WidgetShell>
    );
  }
  if (interactive && !saved && read.isLoading) {
    return (
      <WidgetShell layout="page">
        <LoadingBlock />
      </WidgetShell>
    );
  }
  return (
    <RecurringScheduleForm
      editing
      fields={field.children}
      companyId={saved?.schedule.companyId}
      companyCurrency={saved?.schedule.currency}
      title={t("recurring.updateTitle")}
      subtitle={t("recurring.updateDescription")}
    >
      <SubmitButtonWidget<typeof definition.PATCH>
        field={{ text: "recurring.save", loadingText: "recurring.saving" }}
      />
    </RecurringScheduleForm>
  );
}

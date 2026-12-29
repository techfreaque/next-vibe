"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect } from "react";

import { accountingCalendarDay } from "../../../shared/calendar-date";
import { scopedTranslation as correctionText } from "../../correction/i18n";
import { useCorrectEntry } from "../../correction/use-correct-entry";
import { JournalEntryPreview } from "../../shared/entry-preview";
import journalDetails from "../get/definition";
import type definition from "./definition";

export function CoaJournalReverseWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const entryId = form.watch("entryId");
  const t = useWidgetTranslation<typeof definition.POST>();
  const reversed = Boolean(data?.reversalEntryId);
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();

  const { t: correctionT } = correctionText.scopedT(useWidgetLocale());
  useEffect(() => {
    if (interactive && !responseOnly && !form.getValues("reversalDate")) {
      form.setValue("reversalDate", accountingCalendarDay(new Date()));
    }
  }, [form, interactive, responseOnly]);
  const entry = useApiQuery({
    endpoint: journalDetails.GET,
    urlPathParams: { entryId: entryId ?? "" },
    options: { enabled: interactive && !responseOnly && Boolean(entryId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
  }).data?.result;
  const correct = useCorrectEntry();

  const handleViewEntry = (reversalEntryId: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../get/definition");
      navigation.push(def.default.GET, {
        urlPathParams: { entryId: reversalEntryId },
      });
    })();
  };

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("journalReverse.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("journalReverse.title")}
      description={t("journalReverse.description")}
      backButton={backButton}
      notice={
        entry?.correctable && !reversed ? (
          <ResultBanner
            variant="info"
            title={correctionT("hintTitle")}
            message={correctionT("hint")}
          >
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="self-start"
              onClick={() => correct(entry)}
            >
              {correctionT("action")}
            </Button>
          </ResultBanner>
        ) : undefined
      }
      primaryAction={
        reversed ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "journalReverse.title", variant: "destructive" }}
          />
        )
      }
    >
      {data?.reversalEntryId ? (
        <ResultBanner
          variant="success"
          title={t("journalReverse.widget.reversalCreated")}
          message={data.reversalEntryNumber}
        >
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => {
              handleViewEntry(data.reversalEntryId);
            }}
          >
            {t("journalReverse.widget.viewReversalButton")}
          </Button>
          {entry?.correctable && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => correct(entry)}
            >
              {correctionT("action")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        <AdminFormSection title={t("journalReverse.title")}>
          {!entryId && (
            <EntityPickerFieldWidget
              fieldName="entryId"
              field={field.children.entryId}
            />
          )}
          <DateFieldWidget
            utcCalendarDay
            fieldName="reversalDate"
            field={withValue(field.children.reversalDate, undefined, null)}
          />
          {interactive && !responseOnly && entryId && (
            <JournalEntryPreview entryId={entryId} />
          )}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}

"use client";

import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import moduleSettings from "next-vibe/core/installation-modules/definition";
import { getRuntimeTimeZone } from "next-vibe/core/utils/time-zone";
import { SetupStepContext } from "next-vibe/env/settings/setup/step-context";
import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import { AutocompleteField } from "next-vibe/ui/components/autocomplete-field";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TimezoneFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/timezone-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useContext, useMemo, useState } from "react";
import { z } from "zod";

import {
  formatCreditAmount,
  formatCreditCostValue,
} from "@/products/credit-money";

import endpoints from "./definition";
import { LimitMode, LimitWindow } from "./enum";
import type { LimitSettingsOutput } from "./fields";
import { scopedTranslation } from "./i18n";
import { AmountField } from "./parts";

type Draft = Pick<LimitSettingsOutput, "timeZone" | "day" | "week" | "month">;

type OwnLimit = LimitSettingsOutput["own"][number];

const PERIODS = [
  ["day", "fields.day"],
  ["week", "fields.week"],
  ["month", "fields.month"],
] as const;

/** Who may use more or less than everybody else. A click opens the person. */
function OwnLimits({ own }: { own: readonly OwnLimit[] }): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { push } = useWidgetNavigation();
  const open = async (userId: string): Promise<void> => {
    const { default: person } = await import("./user/[userId]/definition");
    push(person.GET, { urlPathParams: { userId } });
  };
  const add = async (): Promise<void> => {
    const { default: list } = await import("@/users/list/definition");
    push(list.GET, {
      renderInModal: true,
      pickerCallback: (picked) => {
        const { data } = z.object({ id: z.uuid() }).safeParse(picked);
        if (data) {
          void open(data.id);
        }
      },
    });
  };
  return (
    <SectionGroup title={t("own.title")} subtitle={t("own.hint")} wrapTitle>
      <Div className="flex flex-col gap-3 p-4">
        {own.length > 0 && (
          <Div className="flex flex-col gap-2">
            {own.map((person) => (
              <ListItem
                key={person.userId}
                title={person.name}
                subtitle={person.email}
                wrapTitle
                meta={PERIODS.flatMap(([key, label]) => {
                  const amount = person[key];
                  return amount === undefined
                    ? []
                    : [
                        `${t(label)}: ${
                          amount === null
                            ? t("enums.source.none")
                            : formatCreditAmount(amount, locale)
                        }`,
                      ];
                }).join(" · ")}
                onClick={() => void open(person.userId)}
              />
            ))}
          </Div>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-fit"
          onClick={() => void add()}
        >
          {t("own.add")}
        </Button>
      </Div>
    </SectionGroup>
  );
}

/** What happens at the limit, and the limits everybody starts with. */
export function LimitSettings(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const setup = useContext(SetupStepContext);
  const patch = useApiMutation(endpoints.PATCH, logger, user);
  const [updated, setUpdated] = useState<LimitSettingsOutput>();
  const [draft, setDraft] = useState<Draft>();
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();
  const zones = useMemo(
    () =>
      ["UTC", ...Intl.supportedValuesOf("timeZone")].map((zone) => ({
        value: zone,
        label: toTranslatedKey(zone.replaceAll("_", " ")),
      })),
    [],
  );
  const saved = updated ?? value?.settings;
  const header = (
    <WidgetHeader
      size="page"
      title={t("settings.title")}
      subtitle={t("settings.description")}
      actions={
        !setup && saved && saved.openRequests > 0 ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              void import("./requests/definition").then((requests) =>
                navigation.push(requests.default.GET),
              )
            }
          >
            {t("fields.openRequests")}: {saved.openRequests}
          </Button>
        ) : undefined
      }
    />
  );
  if (!saved) {
    return <LoadingBlock />;
  }
  if (saved.locked) {
    return (
      <WidgetShell layout="page">
        {header}
        <P>{t("errors.locked")}</P>
      </WidgetShell>
    );
  }
  const form: Draft = draft ?? {
    ...saved,
    timeZone: saved.timeZone ?? getRuntimeTimeZone(),
  };
  const change = (part: Partial<Draft>): void => {
    setMessage(undefined);
    setDraft({ ...form, ...part });
  };
  const save = async (): Promise<void> => {
    const { timeZone, day, week, month } = form;
    const result = await patch.mutateAsync({
      requestData: {
        day,
        week,
        month,
        ...(timeZone !== null && { timeZone }),
      },
    });
    if (!result.success) {
      setMessage({ text: result.message, failed: true });
      return;
    }
    setUpdated(result.data.settings);
    setDraft(undefined);
    if (setup) {
      setup.onNext();
    } else {
      setMessage({ text: t("settings.saved"), failed: false });
    }
  };
  const busy = patch.isPending;
  const asks = saved.mode === LimitMode.ASK;
  const periods = [
    ["day", t("fields.day"), t("settings.startsDay")],
    ["week", t("fields.week"), t("settings.startsWeek")],
    ["month", t("fields.month"), t("settings.startsMonth")],
  ] as const;
  const unlimited =
    form.day === null && form.week === null && form.month === null;

  return (
    <WidgetShell layout="page" scroll={!setup}>
      {header}
      <SectionGroup title={t("fields.mode")} wrapTitle>
        <Div className="flex flex-col gap-1 p-4">
          <P className="m-0 text-sm font-medium">{t(saved.mode)}</P>
          <P className="m-0 text-sm text-muted-foreground">
            {t(asks ? "settings.askHint" : "settings.buyHint")}
          </P>
          {!setup && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-2 w-fit"
              onClick={() => navigation.push(moduleSettings.GET)}
            >
              {t("settings.changeMode")}
            </Button>
          )}
        </Div>
      </SectionGroup>
      <SectionGroup title={t("settings.everybody")} wrapTitle>
        <Div className="flex flex-col gap-4 p-4">
          <P className="m-0 text-sm text-muted-foreground">
            {t("settings.everybodyHint", {
              creditValue: formatCreditCostValue(locale),
            })}
          </P>
          <Div className="grid gap-4 @sm:grid-cols-3">
            {periods.map(([key, label, starts]) => (
              <AmountField
                key={key}
                id={`credit-limit-${key}`}
                label={label}
                hint={form[key] === null ? t("enums.source.none") : starts}
                value={form[key]}
                disabled={busy}
                onChange={(amount) => change({ [key]: amount })}
              />
            ))}
          </Div>
          {unlimited && asks && (
            <Alert variant="warning">
              <AlertDescription>{t("settings.openEnd")}</AlertDescription>
            </Alert>
          )}
          <Div className="flex max-w-md flex-col gap-1.5">
            <Span className="text-sm font-medium">{t("fields.timeZone")}</Span>
            <AutocompleteField
              aria-label={t("fields.timeZone")}
              value={form.timeZone ?? ""}
              options={zones}
              placeholder={t("settings.chooseTimeZone")}
              allowCustom={false}
              disabled={busy}
              onChange={(timeZone) => {
                if (timeZone) {
                  change({ timeZone });
                }
              }}
            />
            <Span className="text-xs text-muted-foreground">
              {t(
                saved.timeZone === null && !setup
                  ? "settings.timeZoneUnset"
                  : "settings.timeZoneHint",
              )}
            </Span>
          </Div>
        </Div>
      </SectionGroup>
      {message && (
        <P
          role={message.failed ? "alert" : "status"}
          className={
            message.failed ? "m-0 text-sm text-destructive" : "m-0 text-sm"
          }
        >
          {message.text}
        </P>
      )}
      <Div className="flex flex-wrap justify-between gap-2">
        {setup && (
          <Button
            type="button"
            variant="ghost"
            disabled={busy}
            onClick={setup.onBack}
          >
            {t("settings.back")}
          </Button>
        )}
        <Button
          type="button"
          disabled={busy || (!draft && !setup && saved.timeZone !== null)}
          onClick={() => void save()}
        >
          {t(setup ? "settings.saveNext" : "settings.save")}
        </Button>
      </Div>
      {!setup && <OwnLimits own={saved.own} />}
    </WidgetShell>
  );
}

/** The same change as a plain form, for the command line and the assistant. */
export function LimitSettingsChange({
  field,
}: {
  field: typeof endpoints.PATCH.fields;
}): JSX.Element {
  const result = useWidgetValue<typeof endpoints.PATCH>();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { children } = field;
  if (result) {
    const { mode, day, week, month } = result.settings;
    const rows = [
      [LimitWindow.DAY, day],
      [LimitWindow.WEEK, week],
      [LimitWindow.MONTH, month],
    ] as const;
    return (
      <WidgetShell>
        <WidgetHeader title={t("settings.title")} />
        <P>
          {t("fields.mode")}: {t(mode)}
        </P>
        {rows.map(([window, amount]) => (
          <P key={window}>
            {t(window)}:{" "}
            {amount === null
              ? t("enums.source.none")
              : formatCreditAmount(amount, locale)}
          </P>
        ))}
      </WidgetShell>
    );
  }
  return (
    <WidgetShell>
      <WidgetHeader title={t("settings.changeTitle")} />
      <FormAlertWidget field={{}} />
      <NumberFieldWidget fieldName="day" field={children.day} />
      <NumberFieldWidget fieldName="week" field={children.week} />
      <NumberFieldWidget fieldName="month" field={children.month} />
      <TimezoneFieldWidget fieldName="timeZone" field={children.timeZone} />
      <SubmitButtonWidget<typeof endpoints.PATCH>
        field={{ text: "settings.save" }}
      />
    </WidgetShell>
  );
}

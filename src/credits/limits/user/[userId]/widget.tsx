"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Textarea } from "next-vibe/ui/components/textarea";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useToolPageNested } from "next-vibe/unified-ui/templates/control-panel/context";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";

import { formatCreditAmount } from "@/products/credit-money";

import { LimitRequestStatus, LimitSource, LimitWindow } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { AmountField, LIMIT_OF_WINDOW, LimitUsage } from "../../parts";
import { asksText } from "../../text";
import endpoints, {
  type UserLimitsChangeInput,
  type UserLimitsOutput,
} from "./definition";

type LimitState = UserLimitsOutput["limits"][number];
type Choice = Pick<LimitState, "source" | "amount">;
type Draft = Partial<Record<LimitState["window"], Choice>>;

function changesOf(draft: Draft): UserLimitsChangeInput {
  const day = draft[LimitWindow.DAY];
  const week = draft[LimitWindow.WEEK];
  const month = draft[LimitWindow.MONTH];
  return {
    daySource: day?.source,
    day: day?.amount ?? undefined,
    weekSource: week?.source,
    week: week?.amount ?? undefined,
    monthSource: month?.source,
    month: month?.amount ?? undefined,
  };
}

/** One person: what they used, what they may use, and their open request. */
export function UserLimits(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const form = useWidgetForm<typeof endpoints.GET>();
  const userId = form.watch("userId");
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const patch = useApiMutation(endpoints.PATCH, logger, user);
  const onUserPage = useToolPageNested();
  const [updated, setUpdated] = useState<UserLimitsOutput>();
  const [draft, setDraft] = useState<Draft>({});
  const [newLimit, setNewLimit] = useState<number | null>();
  const [note, setNote] = useState("");
  const [message, setMessage] = useState<{ text: string; failed: boolean }>();
  const current = updated ?? value;
  if (!current) {
    return <LoadingBlock />;
  }
  const { name, exempt, locked, limits, timeZone, request } = current;
  const busy = patch.isPending;

  const save = async (
    requestData: UserLimitsChangeInput,
    done: string,
  ): Promise<void> => {
    setMessage(undefined);
    const result = await patch.mutateAsync({
      requestData,
      urlPathParams: { userId },
    });
    if (!result.success) {
      setMessage({ text: result.message, failed: true });
      return;
    }
    setUpdated(result.data);
    setDraft({});
    setMessage({ text: done, failed: false });
  };

  const decide = (approved: boolean): void => {
    if (!request) {
      return;
    }
    const amount = newLimit === undefined ? request.amount : newLimit;
    void save(
      {
        requestId: request.id,
        decision: approved
          ? LimitRequestStatus.APPROVED
          : LimitRequestStatus.DECLINED,
        note: note.trim() || undefined,
        ...(approved &&
          changesOf({ [request.window]: { source: LimitSource.OWN, amount } })),
      },
      t("request.decided", { name }),
    );
  };

  return (
    <WidgetShell padding="none">
      <WidgetHeader
        size="page"
        title={t("user.title")}
        about={onUserPage ? undefined : name}
        subtitle={t("user.description")}
      />
      {locked || exempt ? (
        <P>{t(locked ? "errors.locked" : "user.exempt")}</P>
      ) : (
        <>
          {request && (
            <SectionGroup title={asksText(t, name, request, locale)} wrapTitle>
              <Div className="flex flex-col gap-4 p-4">
                <P className="m-0 whitespace-pre-wrap text-sm [overflow-wrap:anywhere]">
                  {request.reason}
                </P>
                <Div className="max-w-xs">
                  <AmountField
                    id="limit-request-amount"
                    label={t("fields.amount")}
                    value={newLimit === undefined ? request.amount : newLimit}
                    disabled={busy}
                    onChange={setNewLimit}
                  />
                </Div>
                <Div className="flex flex-col gap-1.5">
                  <Label htmlFor="limit-request-note">{t("fields.note")}</Label>
                  <Textarea
                    id="limit-request-note"
                    value={note}
                    maxLength={1000}
                    disabled={busy}
                    onChange={(event) => setNote(event.target.value)}
                  />
                </Div>
                <Div className="flex flex-wrap gap-2">
                  <Button
                    type="button"
                    disabled={busy || newLimit === null}
                    onClick={() => decide(true)}
                  >
                    {t("request.approve")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    disabled={busy}
                    onClick={() => decide(false)}
                  >
                    {t("request.decline")}
                  </Button>
                </Div>
              </Div>
            </SectionGroup>
          )}
          {limits.map((state) => {
            const { window: period, defaultAmount } = state;
            const choice = draft[period] ?? state;
            const key = period.replaceAll(".", "-");
            return (
              <Div
                key={period}
                className="flex flex-col gap-3 rounded-lg border bg-card p-4"
              >
                <LimitUsage
                  state={state}
                  timeZone={timeZone}
                  locale={locale}
                  t={t}
                />
                <ChoiceCards
                  id={key}
                  label={t(LIMIT_OF_WINDOW[period])}
                  columns
                  value={choice.source}
                  disabled={busy}
                  options={[
                    {
                      value: LimitSource.DEFAULT,
                      title:
                        defaultAmount === null
                          ? t("user.defaultNone")
                          : t("user.defaultOf", {
                              limit: formatCreditAmount(defaultAmount, locale),
                            }),
                    },
                    { value: LimitSource.OWN, title: t(LimitSource.OWN) },
                    { value: LimitSource.NONE, title: t(LimitSource.NONE) },
                  ]}
                  onChange={(source) => {
                    setMessage(undefined);
                    setDraft({
                      ...draft,
                      [period]: {
                        source,
                        amount:
                          source === LimitSource.OWN
                            ? (state.amount ?? defaultAmount)
                            : null,
                      },
                    });
                  }}
                />
                {choice.source === LimitSource.OWN && (
                  <Div className="max-w-xs">
                    <AmountField
                      id={`${key}-amount`}
                      label={t("fields.amount")}
                      value={choice.amount}
                      disabled={busy}
                      onChange={(amount) => {
                        setMessage(undefined);
                        setDraft({
                          ...draft,
                          [period]: { source: LimitSource.OWN, amount },
                        });
                      }}
                    />
                  </Div>
                )}
              </Div>
            );
          })}
        </>
      )}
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
      {!locked && !exempt && (
        <Div>
          <Button
            type="button"
            disabled={busy || Object.keys(draft).length === 0}
            onClick={() => void save(changesOf(draft), t("user.saved"))}
          >
            {t("user.save")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}

/** The same change as a plain form, for the command line and the assistant. */
export function UserLimitsChange({
  field: { children },
}: {
  field: typeof endpoints.PATCH.fields;
}): JSX.Element {
  const result = useWidgetValue<typeof endpoints.PATCH>();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  if (result) {
    return (
      <WidgetShell>
        <WidgetHeader title={t("user.title")} about={result.name} />
        {result.limits.map((state) => (
          <LimitUsage
            key={state.window}
            state={state}
            timeZone={result.timeZone}
            locale={locale}
            t={t}
          />
        ))}
      </WidgetShell>
    );
  }
  return (
    <WidgetShell>
      <WidgetHeader title={t("user.changeTitle")} />
      <FormAlertWidget field={{}} />
      <SelectFieldWidget fieldName="daySource" field={children.daySource} />
      <NumberFieldWidget fieldName="day" field={children.day} />
      <SelectFieldWidget fieldName="weekSource" field={children.weekSource} />
      <NumberFieldWidget fieldName="week" field={children.week} />
      <SelectFieldWidget fieldName="monthSource" field={children.monthSource} />
      <NumberFieldWidget fieldName="month" field={children.month} />
      <TextareaFieldWidget fieldName="note" field={children.note} />
      <SubmitButtonWidget<typeof endpoints.PATCH>
        field={{ text: "user.save" }}
      />
    </WidgetShell>
  );
}

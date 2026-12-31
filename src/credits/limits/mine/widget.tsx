"use client";

import { AnalyticsSegmented } from "next-vibe/ui/components/analytics";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { createContext, type JSX, useContext } from "react";

import { formatCreditAmount } from "@/products/credit-money";

import {
  LimitMode,
  LimitRequestStatus,
  LimitWindow,
  LimitWindowDB,
} from "../enum";
import { type CreditLimitsT, scopedTranslation } from "../i18n";
import { LIMIT_OF_WINDOW, LimitUsage } from "../parts";
import endpoints, { type MyLimitsOutput } from "./definition";

const requestForm = { POST: endpoints.POST };

/** Only a window with a limit can be raised. */
const RaisableWindows =
  createContext<readonly (typeof LimitWindowDB)[number][]>(LimitWindowDB);

function requestText(
  request: NonNullable<MyLimitsOutput["request"]>,
  t: CreditLimitsT,
  amount: string,
): string {
  if (request.status === LimitRequestStatus.OPEN) {
    return t(
      request.window === LimitWindow.DAY
        ? "mine.waitingDay"
        : request.window === LimitWindow.WEEK
          ? "mine.waitingWeek"
          : "mine.waitingMonth",
      { amount },
    );
  }
  return t(
    request.status === LimitRequestStatus.APPROVED
      ? "mine.lastApproved"
      : "mine.lastDeclined",
  );
}

/** What I used, when it starts again, and how to get more. */
export function MyLimits(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const mutations = useWidgetEndpointMutations();
  if (!value) {
    return <LoadingBlock />;
  }
  const { limits, timeZone, exempt, mode, request } = value;
  const limited = limits.filter(({ amount }) => amount !== null);
  const [first] = limited;
  const waiting = request?.status === LimitRequestStatus.OPEN;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("mine.title")}
        subtitle={t("mine.description")}
      />
      {(exempt || !first) && (
        <P>{t(exempt ? "mine.exempt" : "mine.unlimited")}</P>
      )}
      {!exempt && limits.length > 0 && (
        <Div className="flex flex-col gap-5 rounded-lg border bg-card p-4">
          {limits.map((state) => (
            <LimitUsage
              key={state.window}
              state={state}
              timeZone={timeZone}
              locale={locale}
              t={t}
            />
          ))}
        </Div>
      )}
      {!exempt && request && (
        <Div
          className="flex flex-col gap-1 rounded-lg border bg-card p-4"
          aria-live="polite"
        >
          <P className="m-0 text-sm">
            {requestText(
              request,
              t,
              formatCreditAmount(request.amount, locale),
            )}
          </P>
          {request.answer && (
            <P className="m-0 whitespace-pre-wrap text-sm text-muted-foreground [overflow-wrap:anywhere]">
              {request.answer}
            </P>
          )}
        </Div>
      )}
      {!exempt &&
        first &&
        !waiting &&
        (mode === LimitMode.ASK ? (
          <SectionGroup title={t("mine.formTitle")} wrapTitle>
            <RaisableWindows.Provider
              value={limited.map((state) => state.window)}
            >
              <EndpointsPage
                endpoint={requestForm}
                locale={locale}
                logger={logger}
                platform={platform}
                user={user}
                endpointOptions={{
                  create: {
                    autoPrefillData: { window: first.window },
                    formOptions: { persistForm: false },
                    mutationOptions: {
                      onSuccess: () => {
                        void mutations?.read?.refetch();
                      },
                    },
                  },
                }}
              />
            </RaisableWindows.Provider>
          </SectionGroup>
        ) : (
          <P>{t("mine.contact")}</P>
        ))}
    </WidgetShell>
  );
}

/** Which limit, how much, and what for. */
export function LimitRequestForm({
  field: { children },
}: {
  field: typeof endpoints.POST.fields;
}): JSX.Element {
  const form = useWidgetForm<typeof endpoints.POST>();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const windows = useContext(RaisableWindows);
  const result = useWidgetValue<typeof endpoints.POST>();
  if (result) {
    return (
      <WidgetShell>
        <P>{t("success.sent")}</P>
        <P>{t("success.sentHint")}</P>
      </WidgetShell>
    );
  }
  return (
    <WidgetShell>
      <FormAlertWidget field={{}} />
      {windows.length === 1 && windows[0] ? (
        <P className="m-0 text-sm font-medium">
          {t(LIMIT_OF_WINDOW[windows[0]])}
        </P>
      ) : (
        <Div className="flex flex-col items-start gap-2">
          <Span className="text-sm font-medium">{t("fields.window")}</Span>
          <AnalyticsSegmented
            size="field"
            label={t("fields.window")}
            value={form.watch("window")}
            options={windows.map((window) => ({
              value: window,
              label: t(window),
            }))}
            onSelect={(window) =>
              form.setValue("window", window, { shouldDirty: true })
            }
          />
        </Div>
      )}
      <NumberFieldWidget fieldName="amount" field={children.amount} />
      <TextareaFieldWidget fieldName="reason" field={children.reason} />
      <SubmitButtonWidget<typeof endpoints.POST>
        field={{ text: "mine.submit" }}
      />
    </WidgetShell>
  );
}

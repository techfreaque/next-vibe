"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { DateTimeFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/datetime-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import definition from "./definition";
import { scopedTranslation } from "./i18n";

export function PublicBanPanel({
  accountId,
}: {
  accountId: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  return (
    <EndpointsPage
      key={accountId}
      endpoint={{ GET: definition.GET }}
      endpointOptions={{ read: { initialState: { accountId } } }}
      locale={locale}
      logger={logger}
      platform={platform}
      user={user}
    />
  );
}

export function PublicBanHistoryWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const accountId = useWidgetForm<typeof definition.GET>().watch("accountId");
  const history = useWidgetValue<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  const { push } = useWidgetNavigation();

  return (
    <SectionGroup title={t("historyTitle")}>
      <FormAlertWidget field={{}} />
      {!responseOnly && !history && (
        <Div className="flex flex-col gap-3">
          <TextFieldWidget
            fieldName="accountId"
            field={field.children.accountId}
          />
          <SubmitButtonWidget<typeof definition.GET>
            field={field.children.submit}
          />
        </Div>
      )}
      {!responseOnly && accountId && history && (
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            push(definition.POST, {
              data: { accountId },
              popNavigationOnSuccess: 1,
            })
          }
        >
          {t("ban")}
        </Button>
      )}
      {history?.bans.length === 0 && <P>{t("empty")}</P>}
      {history?.bans.map((ban) => (
        <Div
          key={ban.id}
          className="flex flex-col gap-3 rounded-lg border p-3 break-words"
        >
          <Div className="flex flex-row flex-wrap items-baseline gap-2">
            <Span className="font-semibold">{t(ban.reason)}</Span>
            <Span className="text-sm text-muted-foreground">
              {t(ban.liftedAt ? "lifted" : ban.active ? "active" : "expired")}
            </Span>
          </Div>
          <DetailGrid>
            <DetailField label={t("note")} value={ban.note} />
            <DetailField
              label={t("bannedAt")}
              value={formatDate(new Date(ban.bannedAt), locale, "PPP p")}
            />
            <DetailField
              label={t("bannedBy")}
              value={`${t(ban.bannedByRole)} (${ban.bannedById})`}
            />
            {ban.until && (
              <DetailField
                label={t("until")}
                value={formatDate(new Date(ban.until), locale, "PPP p")}
              />
            )}
            {ban.liftedAt && ban.liftedByRole && (
              <DetailField
                label={t("liftedBy")}
                value={`${t(ban.liftedByRole)} (${ban.liftedById}) · ${formatDate(new Date(ban.liftedAt), locale, "PPP p")}`}
              />
            )}
            <DetailField
              label={t("accounts")}
              value={ban.accountIds.join(", ")}
            />
            <DetailField label={t("banId")} value={ban.id} />
          </DetailGrid>
          {!responseOnly && ban.active && (
            <Button
              type="button"
              variant="outline"
              className="self-start"
              onClick={() =>
                push(definition.PATCH, {
                  data: { banId: ban.id },
                  popNavigationOnSuccess: 1,
                })
              }
            >
              {t("lift")}
            </Button>
          )}
        </Div>
      ))}
    </SectionGroup>
  );
}

export function PublicBanCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const result = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const { children } = field;
  return (
    <WidgetShell>
      <SectionGroup title={t("ban")}>
        <FormAlertWidget field={{}} />
        {result && (
          <Div>
            <P>{t("banRecorded")}</P>
            <DetailField label={t("banId")} value={result.id} />
          </Div>
        )}
        {!result && !responseOnly && (
          <>
            <P>{t("banDescription")}</P>
            <TextFieldWidget fieldName="accountId" field={children.accountId} />
            <SelectFieldWidget fieldName="reason" field={children.reason} />
            <TextareaFieldWidget fieldName="note" field={children.note} />
            <DateTimeFieldWidget fieldName="until" field={children.until} />
            <BooleanFieldWidget
              fieldName="includeLinkedAccounts"
              field={children.includeLinkedAccounts}
            />
            <SubmitButtonWidget<typeof definition.POST>
              field={children.submit}
            />
          </>
        )}
      </SectionGroup>
    </WidgetShell>
  );
}

export function PublicBanLiftWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(useWidgetLocale());
  const result = useWidgetValue<typeof definition.PATCH>();
  const responseOnly = useWidgetResponseOnly();
  return (
    <WidgetShell>
      <SectionGroup title={t("lift")}>
        <FormAlertWidget field={{}} />
        {result && (
          <Div>
            <P>{t("banLifted")}</P>
            <DetailField label={t("banId")} value={result.id} />
          </Div>
        )}
        {!result && !responseOnly && (
          <>
            <P>{t("liftDescription")}</P>
            <TextFieldWidget fieldName="banId" field={field.children.banId} />
            <SubmitButtonWidget<typeof definition.PATCH>
              field={field.children.submit}
            />
          </>
        )}
      </SectionGroup>
    </WidgetShell>
  );
}

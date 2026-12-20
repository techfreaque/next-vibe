"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type definition from "./definition";

function formatUsd(
  amount: number | null,
  locale: CountryLanguage,
): string | null {
  if (amount === null) {
    return null;
  }
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  }).format(amount);
}

export function UsagePolicyGrantsListWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const isMcp = useIsMcp();
  const { push, pop, canGoBack } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  const handleOpenSetGrant = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.PUT, { popNavigationOnSuccess: 1 });
    })();
  };

  const handleOpenRevokeGrant = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.DELETE, { popNavigationOnSuccess: 1 });
    })();
  };

  return (
    <WidgetShell>
      {canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => pop()}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("grants.get.widget.back")}
        </Button>
      )}
      <WidgetHeader
        title={t("grants.get.title")}
        actions={
          <Div className="flex items-center gap-2">
            <Button type="button" size="sm" onClick={handleOpenSetGrant}>
              {t("grants.get.widget.addGrant")}
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleOpenRevokeGrant}
            >
              {t("grants.get.widget.revoke")}
            </Button>
          </Div>
        }
      />
      <P className="text-xs text-muted-foreground">
        {t("grants.get.widget.hostToolsNotice")}
      </P>
      {!value || value.grants.length === 0 ? (
        <EmptyBlock
          title={t("grants.get.widget.empty")}
          message={t("settings.get.widget.noGrantsYet")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {value.grants.map((grant) => {
            const budget = formatUsd(grant.weeklyValueBudgetUsd, locale);
            return (
              <ListItem
                key={`${grant.userId}:${grant.source}`}
                title={`${grant.source} · ${grant.userId}`}
                subtitle={
                  budget
                    ? t("settings.get.widget.grantBudget", { budget })
                    : t("settings.get.widget.noLimit")
                }
                badges={
                  <StatusPill
                    status={grant.allowed ? "allowed" : "denied"}
                    variant={grant.allowed ? "success" : "danger"}
                    label={t(
                      grant.allowed
                        ? "settings.get.widget.grantAllowed"
                        : "settings.get.widget.grantDenied",
                    )}
                  />
                }
              />
            );
          })}
        </Div>
      )}
    </WidgetShell>
  );
}
UsagePolicyGrantsListWidget.cliWidget = true;

export function UsagePolicyGrantSetWidget({
  field,
}: {
  field: typeof definition.PUT.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.PUT>();
  const t = useWidgetTranslation<typeof definition.PUT>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const { pop, canGoBack } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  return (
    <WidgetShell>
      {canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => pop()}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("grants.get.widget.back")}
        </Button>
      )}
      <WidgetHeader title={t("grants.put.title")} />
      <P className="text-xs text-muted-foreground">
        {t("grants.get.widget.hostToolsNotice")}
      </P>
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <FormAlertWidget field={{}} />
          <UuidFieldWidget fieldName="userId" field={field.children.userId} />
          <SelectFieldWidget fieldName="source" field={field.children.source} />
          <BooleanFieldWidget
            fieldName="allowed"
            field={field.children.allowed}
          />
          <NumberFieldWidget
            fieldName="weeklyValueBudgetUsd"
            field={field.children.weeklyValueBudgetUsd}
          />
          <SubmitButtonWidget<typeof definition.PUT>
            field={{ text: "grants.put.submit", icon: "user-check" }}
          />
        </Div>
      )}
      {value && (
        <StatusPill
          status={value.grant.allowed ? "allowed" : "denied"}
          variant={value.grant.allowed ? "success" : "danger"}
          label={`${value.grant.source} · ${value.grant.userId}`}
        />
      )}
    </WidgetShell>
  );
}
UsagePolicyGrantSetWidget.cliWidget = true;

export function UsagePolicyGrantDeleteWidget({
  field,
}: {
  field: typeof definition.DELETE.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const { pop, canGoBack } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  return (
    <WidgetShell>
      {canGoBack && (
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => pop()}
          className="self-start gap-1.5 -ml-1"
        >
          <ChevronLeft className="h-4 w-4" />
          {t("grants.get.widget.back")}
        </Button>
      )}
      <WidgetHeader title={t("grants.delete.title")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <FormAlertWidget field={{}} />
          <UuidFieldWidget fieldName="userId" field={field.children.userId} />
          <SelectFieldWidget fieldName="source" field={field.children.source} />
          <SubmitButtonWidget<typeof definition.DELETE>
            field={{ text: "grants.delete.submit", icon: "trash" }}
          />
        </Div>
      )}
      {value && (
        <StatusPill
          status={value.deleted ? "deleted" : "not-found"}
          variant={value.deleted ? "success" : "muted"}
          label={
            value.deleted
              ? t("grants.delete.success.title")
              : t("errors.notFound.title")
          }
        />
      )}
    </WidgetShell>
  );
}
UsagePolicyGrantDeleteWidget.cliWidget = true;

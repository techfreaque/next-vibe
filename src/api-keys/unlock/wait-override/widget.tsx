/**
 * Per-account API waiting period widgets (admin):
 *  - view: the account's override, the global waiting period and the one
 *    that applies, with a button to change it;
 *  - edit: set a number of days or clear the override.
 */

"use client";

import { Button } from "next-vibe/ui/components/button";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";
import { useMemo } from "react";

import type definition from "./definition";

interface WaitState {
  overrideDays: number | null;
  globalDays: number;
  effectiveDays: number;
}

function StateGrid({ state }: { state: WaitState }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <MetricGrid columns={3}>
      <MetricCard
        label={t("waitOverride.response.effectiveDays")}
        value={t("waitOverride.widget.days", { count: state.effectiveDays })}
      />
      <MetricCard
        label={t("waitOverride.response.overrideDays")}
        value={
          state.overrideDays === null
            ? t("waitOverride.widget.none")
            : t("waitOverride.widget.days", { count: state.overrideDays })
        }
      />
      <MetricCard
        label={t("waitOverride.response.globalDays")}
        value={t("waitOverride.widget.days", { count: state.globalDays })}
      />
    </MetricGrid>
  );
}

export function ApiUnlockWaitOverrideViewWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const emptyField = useMemo(() => ({}), []);
  const userId = form?.watch("userId");

  const openEdit = (): void => {
    if (!userId) {
      return;
    }
    void (async (): Promise<void> => {
      const waitDefinition = await import("./definition");
      navigation.push(waitDefinition.default.POST, {
        data: { userId, days: data?.overrideDays ?? undefined },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  return (
    <WidgetShell className="gap-4">
      <UuidFieldWidget fieldName="userId" field={field.children.userId} />
      <FormAlertWidget field={emptyField} />
      {data ? (
        <>
          <StateGrid state={data} />
          <P className="m-0 text-sm text-muted-foreground">
            {t("waitOverride.widget.explain")}
          </P>
          <Button type="button" className="self-start" onClick={openEdit}>
            {t("waitOverride.widget.change")}
          </Button>
        </>
      ) : userId ? (
        <LoadingBlock />
      ) : null}
    </WidgetShell>
  );
}

export function ApiUnlockWaitOverrideEditWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const children = field.children;
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const emptyField = useMemo(() => ({}), []);
  return (
    <WidgetShell className="gap-4">
      <FormAlertWidget field={emptyField} />
      <P className="m-0 text-sm text-muted-foreground">
        {t("waitOverride.widget.explain")}
      </P>
      <UuidFieldWidget fieldName="userId" field={children.userId} />
      <NumberFieldWidget fieldName="days" field={children.days} />
      <BooleanFieldWidget fieldName="clear" field={children.clear} />
      <SubmitButtonWidget<typeof definition.POST>
        field={children.submitButton}
      />
      {data && <StateGrid state={data} />}
    </WidgetShell>
  );
}

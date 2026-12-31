"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import {
  type AnalyticsFilterChip,
  AnalyticsToolbar,
} from "next-vibe/ui/components/analytics";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Filter } from "next-vibe/ui/components/icons/Filter";
import { Span } from "next-vibe/ui/components/span";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useDirectoryHistory } from "next-vibe/unified-ui/hooks/use-directory-history";
import { MultiSelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/multiselect-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type React from "react";
import { useState } from "react";

import { USER_FIGURES_ALIAS } from "../figures/constants";
import type { UserListRequestOutput } from "../list/definition";
import { AccountStateFilter, PayerFilter, UsersAudience } from "../list/enum";
import { scopedTranslation as listScopedTranslation } from "../list/i18n";
import { USERS_STATS_ALIAS } from "./constants";
import type definition from "./definition";
import { ACTIVITY_FIGURES } from "./layout";

interface CustomWidgetProps {
  field: (typeof definition.GET)["fields"];
}

type ListDrill = Partial<UserListRequestOutput>;

function dayDate(key: string): Date {
  return new Date(`${key}T00:00:00.000Z`);
}

export function UsersStatsContainer({
  field,
}: CustomWidgetProps): React.JSX.Element {
  const children = field.children;
  const t = useWidgetTranslation<typeof definition.GET>();
  const { t: lt } = listScopedTranslation.scopedT(useWidgetLocale());
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const isTextPlatform = isCliPlatform(platform) || platform === Platform.MCP;
  const form = useWidgetForm<typeof definition.GET>();
  const saveDirectoryHistory = useDirectoryHistory(
    USERS_STATS_ALIAS,
    form.getValues,
  );
  const onSubmit = useWidgetOnSubmit();
  const value = useWidgetValue<typeof definition.GET>();
  const { endpointMutations } = useWidgetContext();
  const navigate = useRelatedEntityNavigation();
  const [showFilters, setShowFilters] = useState(false);
  const [showAccountActivity, setShowAccountActivity] = useState(false);

  const submit = (): void => {
    onSubmit?.();
  };

  // Current cohort filters, forwarded to every drill-down.
  const audience = form.watch("audience") ?? UsersAudience.HUMANS;
  const channel = form.watch("channel");
  const channelType = form.watch("channelType");
  const refCode = form.watch("refCode");
  const payer = form.watch("payer");
  const plan = form.watch("plan");
  const accountState = form.watch("accountState");
  const base: ListDrill = {
    audience,
    channel: channel || undefined,
    channelType,
    refCode: refCode || undefined,
    payer,
    plan,
    accountState:
      accountState && accountState.length > 0 ? accountState : undefined,
  };
  const period = value?.window;
  const signupWindow: ListDrill = period
    ? { signupFrom: dayDate(period.from), signupTo: dayDate(period.to) }
    : {};

  const openList = (extra: ListDrill): void => {
    saveDirectoryHistory();
    navigate(() => import("../list/definition").then((m) => m.default.GET), {
      data: { ...base, ...extra },
    });
  };
  const chips: AnalyticsFilterChip[] = [];
  if (audience === UsersAudience.ALL) {
    chips.push({
      key: "audience",
      label: lt("get.fields.audience.label"),
      value: lt(UsersAudience.ALL),
      onRemove: () => {
        form.setValue("audience", UsersAudience.HUMANS, { shouldDirty: true });
        submit();
      },
    });
  }
  if (channel) {
    chips.push({
      key: "channel",
      label: lt("get.fields.channel.label"),
      value: channel,
      onRemove: () => {
        form.setValue("channel", "", { shouldDirty: true });
        submit();
      },
    });
  }
  if (channelType) {
    chips.push({
      key: "channelType",
      label: lt("get.fields.channelType.label"),
      value: lt(channelType),
      onRemove: () => {
        form.setValue("channelType", undefined, { shouldDirty: true });
        submit();
      },
    });
  }
  if (refCode) {
    chips.push({
      key: "refCode",
      label: lt("get.fields.refCode.label"),
      value: refCode,
      onRemove: () => {
        form.setValue("refCode", "", { shouldDirty: true });
        submit();
      },
    });
  }
  if (payer && payer !== PayerFilter.ANY) {
    chips.push({
      key: "payer",
      label: lt("get.fields.payer.label"),
      value: lt(payer),
      onRemove: () => {
        form.setValue("payer", undefined, { shouldDirty: true });
        submit();
      },
    });
  }
  if (plan) {
    chips.push({
      key: "plan",
      label: lt("get.fields.plan.label"),
      value: lt(plan),
      onRemove: () => {
        form.setValue("plan", undefined, { shouldDirty: true });
        submit();
      },
    });
  }
  if (accountState && accountState.length > 0) {
    chips.push({
      key: "accountState",
      label: lt("get.fields.accountState.label"),
      value: accountState.map((s) => lt(s)).join(", "),
      onRemove: () => {
        form.setValue("accountState", [], { shouldDirty: true });
        submit();
      },
    });
  }
  const clearFilters = (): void => {
    form.setValue("audience", UsersAudience.HUMANS, { shouldDirty: true });
    form.setValue("channel", "", { shouldDirty: true });
    form.setValue("channelType", undefined, { shouldDirty: true });
    form.setValue("refCode", "", { shouldDirty: true });
    form.setValue("payer", undefined, { shouldDirty: true });
    form.setValue("plan", undefined, { shouldDirty: true });
    form.setValue("accountState", [], { shouldDirty: true });
    submit();
  };

  const toolbar = (
    <AnalyticsToolbar
      locale={locale}
      period={period}
      value={{
        range: form.watch("range"),
        granularity: form.watch("granularity"),
        from: form.watch("from"),
        to: form.watch("to"),
      }}
      onChange={(patch) => {
        if (patch.range !== undefined) {
          form.setValue("range", patch.range, { shouldDirty: true });
        }
        if (patch.granularity !== undefined) {
          form.setValue("granularity", patch.granularity, {
            shouldDirty: true,
          });
        }
        if ("from" in patch) {
          form.setValue("from", patch.from, { shouldDirty: true });
        }
        if ("to" in patch) {
          form.setValue("to", patch.to, { shouldDirty: true });
        }
        submit();
      }}
      onRefresh={() => {
        void endpointMutations?.read?.refetch?.();
      }}
      isLoading={endpointMutations?.read?.isLoading === true}
      filters={chips}
      onClearFilters={clearFilters}
    >
      <Button
        type="button"
        variant={showFilters ? "secondary" : "outline"}
        size="sm"
        className="h-7 gap-1 text-xs"
        onClick={() => setShowFilters((v) => !v)}
        aria-expanded={showFilters}
      >
        <Filter className="h-3.5 w-3.5" />
        {t("widget.filters")}
      </Button>
    </AnalyticsToolbar>
  );

  const filters = showFilters && (
    <Div className="grid grid-cols-1 gap-3 rounded-lg border p-3 @sm:grid-cols-2 @3xl:grid-cols-4">
      <SelectFieldWidget fieldName="audience" field={children.audience} />
      <TextFieldWidget fieldName="channel" field={children.channel} />
      <SelectFieldWidget fieldName="channelType" field={children.channelType} />
      <TextFieldWidget fieldName="refCode" field={children.refCode} />
      <SelectFieldWidget fieldName="payer" field={children.payer} />
      <SelectFieldWidget fieldName="plan" field={children.plan} />
      <MultiSelectFieldWidget
        fieldName="accountState"
        field={children.accountState}
      />
    </Div>
  );
  const formAlert = (
    <Div className="min-w-0 [overflow-wrap:anywhere]">
      <FormAlertWidget field={children.formAlert} />
    </Div>
  );

  const review = value ? value.kpis.signups.value - value.totals.verified : 0;
  return (
    <SenseDashboardWidget
      visibleBlock={({ id, source }) =>
        isTextPlatform ||
        showAccountActivity ||
        source.tool !== USER_FIGURES_ALIAS ||
        id !== source.figure ||
        !ACTIVITY_FIGURES.has(source.figure)
      }
      onOpenLink={() => {
        saveDirectoryHistory();
        return false;
      }}
      footer={
        <Span className="text-xs text-muted-foreground">
          {t("widget.definitions")}
        </Span>
      }
      filters={
        <>
          <NavigateButtonWidget field={children.backButton} />
          {toolbar}
          {filters}
          {formAlert}
          <Span className="text-xs text-muted-foreground">
            {t("widget.cohortNote")}
          </Span>
          <Div className="flex flex-wrap gap-2">
            {review > 0 && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  openList({
                    ...signupWindow,
                    requiredState: AccountStateFilter.UNVERIFIED,
                  })
                }
              >
                {t("widget.reviewUnverified", { count: review })}
              </Button>
            )}
            {value?.view.origin === "default" && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                aria-expanded={showAccountActivity}
                onClick={() => setShowAccountActivity((shown) => !shown)}
              >
                {t("widget.activityToggle")}
              </Button>
            )}
          </Div>
        </>
      }
    />
  );
}

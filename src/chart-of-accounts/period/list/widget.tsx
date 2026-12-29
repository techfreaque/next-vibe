"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import { type JSX, type ReactNode, useEffect, useRef } from "react";

import { PeriodStatus } from "../../enum";
import type definition from "./definition";
import type { CoaPeriodListResponseOutput } from "./definition";

type Period = CoaPeriodListResponseOutput["periods"][number];

function PeriodBadge({ status }: { status: string }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const label =
    status === PeriodStatus.OPEN
      ? PeriodStatus.OPEN
      : status === PeriodStatus.LOCKED
        ? PeriodStatus.LOCKED
        : PeriodStatus.CLOSED;
  return (
    <StatusPill
      status={status}
      label={t(label)}
      variant={
        label === PeriodStatus.OPEN
          ? "success"
          : label === PeriodStatus.LOCKED
            ? "danger"
            : "muted"
      }
    />
  );
}

function periodBadge(status: string): JSX.Element {
  return <PeriodBadge status={status} />;
}

export function CoaPeriodListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const create = (): void => {
    void import("../create/definition").then(({ default: endpoint }) =>
      push(endpoint.POST, {
        data: { companyId: form.getValues("companyId") },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  return (
    <CollectionButtons
      allowed
      main={{ label: t("get.widget.createButton"), onClick: create }}
      renderCell={(column, value) =>
        column === "status" && typeof value === "string"
          ? periodBadge(value)
          : undefined
      }
    >
      {children}
    </CollectionButtons>
  );
}

export function CoaPeriodListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<Period>();
  const onSubmit = useWidgetOnSubmit();
  const pickerLoaded = useRef(false);
  useEffect(() => {
    if (onPick && onSubmit && !pickerLoaded.current) {
      pickerLoaded.current = true;
      onSubmit();
    }
  }, [onPick, onSubmit]);
  const { pop, push } = useWidgetNavigation();
  const open = (row: Period): void => {
    if (onPick) {
      onPick(row);
      pop();
      return;
    }
    void import("../[periodId]/get/definition").then(({ default: record }) =>
      push(record.GET, { urlPathParams: { periodId: row.id } }),
    );
  };
  return (
    <CollectionResult
      title={t("get.title")}
      description={t("get.description")}
      empty={t("get.widget.empty")}
      emptyHint={t("get.widget.emptyHint")}
      rows={(data?.periods ?? []).map((row) => ({
        id: row.id,
        title: row.name,
        facts: [
          row.companyName,
          formatDocDate(row.startDate, locale),
          formatDocDate(row.endDate, locale),
        ],
        badges: periodBadge(row.status),
        onClick: interactive ? () => open(row) : undefined,
      }))}
    />
  );
}

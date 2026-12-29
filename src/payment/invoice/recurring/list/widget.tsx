"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import { RecurringStatus } from "../enum";
import { CompanyOffNotice } from "../shared/company-off-notice";
import type definition from "./definition";

/** Buttons and notices around the shared list. */
export function RecurringListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const companyId = data?.selectedCompanyId;
  const canManage = Boolean(companyId && data?.canManage);
  const running = data?.schedules.some(
    ({ status }) => status === RecurringStatus.ACTIVE,
  );

  const create = canManage && companyId && (
    <Button
      type="button"
      size="sm"
      onClick={() => {
        void import("../create/definition").then((module) =>
          push(module.default.POST, { data: { companyId } }),
        );
      }}
    >
      {t("recurring.createTitle")}
    </Button>
  );
  return (
    <CollectionSlots
      buttons={
        <Div className="flex flex-wrap gap-2">
          {create}
          {canManage && companyId && data?.companyEnabled && running && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                void import("../run/definition").then((module) =>
                  push(module.default.POST, {
                    data: { companyId, dryRun: true },
                  }),
                );
              }}
            >
              {t("recurring.runDue")}
            </Button>
          )}
        </Div>
      }
      emptyAction={create || null}
      header={
        companyId && running && !data?.companyEnabled ? (
          <CompanyOffNotice companyId={companyId} />
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

/** The list as a result in a chat; the app shows the shared list. */
export function RecurringListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const schedules = data?.schedules ?? [];
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("recurring.listTitle")}
        subtitle={t("recurring.listDescription")}
      />
      {schedules.length === 0 ? (
        <EmptyBlock
          title={t("recurring.empty")}
          message={t("recurring.emptyHint")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {schedules.map((schedule) => (
            <ListItem
              key={schedule.id}
              title={schedule.customerName}
              subtitle={[
                schedule.title,
                t(`recurring.frequency.${schedule.frequency}`),
                schedule.nextRunDate
                  ? formatDocDate(schedule.nextRunDate, locale)
                  : t(schedule.status),
              ].join(" · ")}
              meta={formatMoney(schedule.total, schedule.currency, locale)}
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}

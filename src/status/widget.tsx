"use client";

import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { bannerVariant } from "./banner-variant";
import { DayBars } from "./day-bars";
import type definition from "./definition";
import type { StatusIncidentRow } from "./definition";
import {
  ComponentState,
  type ComponentStateValue,
  IncidentImpact,
  type IncidentImpactValue,
} from "./enum";
import { useShownTime } from "./shown-time";

const PILL_TONE: Record<ComponentStateValue, string> = {
  [ComponentState.OPERATIONAL]: "bg-success/10 text-success",
  [ComponentState.DEGRADED]: "bg-warning/10 text-warning",
  [ComponentState.DOWN]: "bg-destructive/10 text-destructive",
  [ComponentState.MAINTENANCE]: "bg-info/10 text-info",
  [ComponentState.NO_DATA]: "bg-muted text-muted-foreground",
};

const IMPACT_TONE: Record<IncidentImpactValue, string> = {
  [IncidentImpact.MINOR]: "bg-warning/10 text-warning",
  [IncidentImpact.MAJOR]: "bg-destructive/10 text-destructive",
  [IncidentImpact.MAINTENANCE]: "bg-info/10 text-info",
};

export function StatusPageWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const time = useShownTime(useWidgetLocale());
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const isAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);

  if (!data) {
    return (
      <WidgetShell>
        <Span className="text-sm text-muted-foreground">
          {t("widget.loading")}
        </Span>
      </WidgetShell>
    );
  }

  const openCreate = (): void => {
    void (async (): Promise<void> => {
      const def = await import("./incidents/definition");
      push(def.default.POST, {});
    })();
  };
  const openUpdate = (incident: StatusIncidentRow): void => {
    void (async (): Promise<void> => {
      const def = await import("./incidents/[incidentId]/definition");
      push(def.default.POST, {
        urlPathParams: { incidentId: incident.id },
        data: { components: incident.components },
      });
    })();
  };

  const open = data.incidents.filter((incident) => !incident.resolvedAt);
  const past = data.incidents.filter((incident) => incident.resolvedAt);

  const incidentCard = (incident: StatusIncidentRow): JSX.Element => (
    <Div
      key={incident.id}
      className="flex flex-col gap-2 rounded-lg border border-border p-4"
    >
      <Div className="flex flex-row flex-wrap items-center gap-2">
        <Badge
          className={cn("border-transparent", IMPACT_TONE[incident.impact])}
        >
          {t(incident.impact)}
        </Badge>
        <Span className="font-semibold">{incident.title}</Span>
        <Span className="text-sm text-muted-foreground">
          {t(incident.state)}
        </Span>
        {isAdmin ? (
          <Button
            size="sm"
            variant="ghost"
            className="ml-auto"
            onClick={() => openUpdate(incident)}
          >
            {t("widget.addUpdate")}
          </Button>
        ) : null}
      </Div>
      <Span className="text-xs text-muted-foreground">
        {`${incident.components.map((component) => t(component)).join(", ")} · ${
          incident.resolvedAt
            ? t("widget.lasted", {
                from: time(incident.startedAt),
                to: time(incident.resolvedAt),
              })
            : t("widget.since", {
                from: time(incident.startedAt),
              })
        }`}
      </Span>
      <Div className="flex flex-col gap-2 border-l-2 border-border pl-3">
        {incident.updates.map((update) => (
          <Div key={update.createdAt} className="flex flex-col gap-0.5">
            <Span className="text-xs font-medium">
              {`${t(update.state)} · ${time(update.createdAt)}`}
            </Span>
            <Span className="text-sm">{update.message}</Span>
          </Div>
        ))}
      </Div>
    </Div>
  );

  return (
    <WidgetShell className="gap-6">
      <ResultBanner
        variant={bannerVariant(data.overall)}
        title={t(`widget.overall.${overallKey(data.overall)}`)}
        message={
          data.checkedAt
            ? t("widget.checkedAt", {
                time: time(data.checkedAt),
              })
            : t("widget.noProbeYet")
        }
      />

      {open.length > 0 ? (
        <Div className="flex flex-col gap-3">
          <Span className="text-lg font-semibold">
            {t("widget.openIncidents")}
          </Span>
          {open.map(incidentCard)}
        </Div>
      ) : null}

      <Div className="flex flex-col gap-4">
        <Div className="flex flex-row items-center gap-2">
          <Span className="text-lg font-semibold">
            {t("widget.components")}
          </Span>
          {isAdmin ? (
            <Button
              size="sm"
              variant="outline"
              className="ml-auto"
              onClick={openCreate}
            >
              {t("widget.postIncident")}
            </Button>
          ) : null}
        </Div>
        {data.components.map((row) => (
          <Div
            key={row.component}
            className="flex flex-col gap-2 rounded-lg border border-border p-4"
          >
            <Div className="flex flex-row flex-wrap items-center gap-2">
              <Span className="font-medium">{t(row.component)}</Span>
              <Badge className={cn("border-transparent", PILL_TONE[row.state])}>
                {t(row.state)}
              </Badge>
              <Span className="ml-auto text-sm text-muted-foreground">
                {row.uptime === null
                  ? t("widget.noUptime")
                  : t("widget.uptime", { percent: row.uptime.toFixed(2) })}
              </Span>
            </Div>
            <DayBars
              className="gap-px"
              barClassName="h-8"
              label={t("widget.historyLabel", { days: row.days.length })}
              days={row.days.map(({ date, state, uptime }) => ({
                date,
                state,
                title:
                  uptime === null
                    ? `${date}: ${t(state)}`
                    : `${date}: ${t(state)} · ${uptime.toFixed(2)}%`,
              }))}
            />
            <Div className="flex flex-row justify-between text-xs text-muted-foreground">
              <Span>{t("widget.daysAgo", { days: row.days.length })}</Span>
              <Span>{t("widget.today")}</Span>
            </Div>
          </Div>
        ))}
      </Div>

      <Div className="flex flex-col gap-3">
        <Span className="text-lg font-semibold">
          {t("widget.pastIncidents")}
        </Span>
        {past.length > 0 ? (
          past.map(incidentCard)
        ) : (
          <Span className="text-sm text-muted-foreground">
            {t("widget.noIncidents")}
          </Span>
        )}
      </Div>
    </WidgetShell>
  );
}

function overallKey(
  state: ComponentStateValue,
): "operational" | "degraded" | "down" | "maintenance" {
  switch (state) {
    case ComponentState.DOWN:
      return "down";
    case ComponentState.DEGRADED:
      return "degraded";
    case ComponentState.MAINTENANCE:
      return "maintenance";
    default:
      return "operational";
  }
}

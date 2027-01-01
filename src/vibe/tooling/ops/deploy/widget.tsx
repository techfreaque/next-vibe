"use client";

import { Pre } from "next-vibe/ui/components/pre";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import type endpoints from "./definition";

export default function ReleaseWidget(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.POST>();
  const t = useWidgetTranslation<typeof endpoints.POST>();
  const report = value?.report;

  return (
    <WidgetShell>
      <WidgetHeader title={t("release.title")} />
      {report && (
        <Pre className="whitespace-pre-wrap break-words">
          {[
            `${t("release.commit")} · ${report.revision}`,
            t(`release.${report.status}`),
            report.reason && t(`release.${report.reason}`),
            ...(report.details ?? []),
            ...Object.entries(report.nodes ?? {}).map(
              ([node, state]) =>
                `${node} · ${state ? `${state.revision} · ${t("started")} ${state.startedAt}` : t("unavailable")}`,
            ),
            report.rollbackNodes &&
              t("release.rollbackNodes", {
                nodes: report.rollbackNodes.join(", ").toUpperCase(),
              }),
            report.migrations === null && t("release.migrationsUnknown"),
            report.migrations &&
              report.migrations.length > 0 &&
              t("release.migrationsSince", {
                migrations: report.migrations.join(", "),
              }),
            report.browser && t("release.browser", report.browser),
            report.edge && t("release.edge", report.edge),
            report.edge?.pageLimit503 &&
              t("release.pageLimit", { count: report.edge.pageLimit503 }),
            ...(report.sites ?? []).flatMap(({ site, status, problem }) => [
              t(`release.site.${status}`, { site }),
              problem,
            ]),
          ]
            .filter(Boolean)
            .join("\n")}
        </Pre>
      )}
    </WidgetShell>
  );
}

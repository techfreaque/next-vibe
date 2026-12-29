"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { SenseTableQuery } from "next-vibe/dataflow/views/table/schema";
import { Button } from "next-vibe/ui/components/button";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  type CollectionRow,
  CollectionWorkspace,
} from "next-vibe/unified-ui/templates/collection/workspace";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import type { JSX } from "react";

import { SKILL_MODERATION_ALIAS } from "../constants";
import { SkillStatus } from "../enum";
import { scopedTranslation as skillLabels } from "../labels/i18n";
import definition from "./definition";

export function SkillModerationContainer({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const response = useWidgetResponse();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: skillLabel } = skillLabels.scopedT(locale);
  const interactive = useWidgetIsInteractive();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const form = useWidgetForm<typeof definition.GET>();
  const read = useWidgetEndpointMutations()?.read;
  const { push } = useWidgetNavigation();
  const minReports = form.watch("minReports") ?? 1;
  const offset = form.watch("offset") ?? 0;
  const limit = form.watch("limit") ?? 50;
  const page = Math.floor(offset / limit) + 1;
  const back = <NavigateButtonWidget field={field.children.backButton} />;
  const formatCount = new Intl.NumberFormat(stableIntlLocale(locale));
  const moveTo = (start: number): void => {
    form.setValue("offset", start, { shouldDirty: true });
  };

  if (response?.success === false || !data) {
    return (
      <WidgetShell layout="page">
        <WidgetHeader size="page" title={t("get.title")} backButton={back} />
        {response?.success === false ? (
          <EmptyBlock
            title={t("get.errors.server.title")}
            message={response.message}
            action={
              interactive && read
                ? { label: t("get.retry"), onClick: () => void read.refetch() }
                : undefined
            }
          />
        ) : (
          <LoadingBlock message={t("get.loading")} />
        )}
      </WidgetShell>
    );
  }

  const canModerate =
    interactive &&
    permissionsRegistry.validateEndpointAccess(definition.PATCH, user, platform)
      .allowed;
  const handleModerate = (
    id: string,
    action: (typeof definition.PATCH)["types"]["RequestInput"]["action"],
  ): void => {
    push(definition.PATCH, {
      data: { id, action },
      renderInModal: true,
      popNavigationOnSuccess: 1,
      onSuccessCallback: () => void read?.refetch(),
    });
  };

  const labels = {
    name: t("get.response.skills.name.content"),
    reportCount: t("get.response.skills.reportCount.content"),
    voteCount: t("get.response.skills.voteCount.content"),
    status: t("get.response.skills.status.content"),
  };
  const rows = data.skills.map((skill): CollectionRow => {
    const status = skill.status ? skillLabel(skill.status) : null;
    const reports = formatCount.format(skill.reportCount);
    const votes = formatCount.format(skill.voteCount);
    const statusPill = status && (
      <StatusPill
        status={status}
        variant={skill.status === SkillStatus.PUBLISHED ? "success" : "muted"}
      />
    );
    return {
      record: { recordOf: SKILL_MODERATION_ALIAS, id: skill.id },
      title: skill.name,
      compactSummary: [
        `${labels.reportCount} · ${reports}`,
        `${labels.voteCount} · ${votes}`,
        status,
      ]
        .filter(Boolean)
        .join(" · "),
      table: {
        key: skill.id,
        cells: {
          name: skill.name,
          reportCount: skill.reportCount,
          voteCount: skill.voteCount,
          status,
        },
      },
      facts: [
        { label: labels.reportCount, value: reports },
        { label: labels.voteCount, value: votes },
        ...(statusPill ? [{ label: labels.status, value: statusPill }] : []),
      ],
      actions: canModerate && (
        <>
          {skill.status === SkillStatus.PUBLISHED && (
            <Button
              type="button"
              variant="outline"
              className="min-h-11 h-auto whitespace-normal"
              onClick={() => handleModerate(skill.id, "hide")}
            >
              {t("patch.actions.hide")}
            </Button>
          )}
          <Button
            type="button"
            className="min-h-11 h-auto whitespace-normal"
            onClick={() => handleModerate(skill.id, "clear")}
          >
            {t("patch.actions.clear")}
          </Button>
        </>
      ),
    };
  });

  return (
    <CollectionWorkspace
      viewId={SKILL_MODERATION_ALIAS}
      scopeKey={String(minReports)}
      locale={locale}
      question={t("get.title")}
      summary={`${t("get.response.totalCount.content")} · ${formatCount.format(data.totalCount)}`}
      scope={[]}
      views={[]}
      buttons={back}
      rows={rows}
      columns={[
        { id: "name", label: labels.name },
        { id: "reportCount", label: labels.reportCount, numeric: true },
        { id: "voteCount", label: labels.voteCount, numeric: true },
        { id: "status", label: labels.status },
      ]}
      capabilities={{ sort: false, columns: false, export: false }}
      searchField={false}
      result={{ total: data.totalCount }}
      pageSize={limit}
      query={{ page }}
      onQueryChange={(query: SenseTableQuery) => {
        if (interactive && query.page !== undefined && query.page !== page) {
          moveTo(query.page === 1 ? 0 : offset + (query.page - page) * limit);
        }
      }}
      loading={read?.isFetching}
      empty={{
        filtered: false,
        title: t(offset > 0 ? "get.emptyPage" : "get.empty"),
        action: interactive && offset > 0 && (
          <Button type="button" variant="outline" onClick={() => moveTo(0)}>
            {t("get.firstPage")}
          </Button>
        ),
      }}
    />
  );
}

SkillModerationContainer.cliWidget = true;

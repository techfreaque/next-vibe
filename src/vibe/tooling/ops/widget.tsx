"use client";

import { scopedTranslation as agentsTranslation } from "next-vibe/agent/ai-stream/run/i18n";
import { Div } from "next-vibe/ui/components/div";
import { Pre } from "next-vibe/ui/components/pre";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type endpoints from "./definition";
import type { scopedTranslation } from "./i18n";
import type { OperationsSnapshot } from "./schema";

type Translate = ReturnType<typeof scopedTranslation.scopedT>["t"];

function snapshotText(
  value: OperationsSnapshot,
  t: Translate,
  agentT: ReturnType<typeof agentsTranslation.scopedT>["t"],
): string {
  const { tasks, agents, quota, errors, deploy, hoster } = value;
  const unavailable = t("unavailable");

  const local = value.localInstance ?? t("local");
  const remote = value.instance ?? unavailable;

  return [
    value.capturedAt,
    `${t("tasks")} · ${remote}`,
    ...("data" in tasks
      ? [
          t("shown", {
            shown: tasks.data.tasks.length,
            total: tasks.data.total,
          }),
          ...tasks.data.tasks.map(
            ({ id, title, status, newFromPeople }) =>
              `- ${newFromPeople ? "* " : ""}${title.replace(/\s+/gu, " ")} · ${status.split(".").at(-1)} · ${id}`,
          ),
        ]
      : [`${unavailable} (${tasks.error})`]),
    `${t("agents")} · ${local}`,
    ...("data" in agents
      ? [
          String(
            agents.data.agents.filter(({ status }) => status === "running")
              .length,
          ),
          ...agents.data.agents.map(
            ({ name, model, status, finishedAt }) =>
              `- ${name} · ${model ?? unavailable} · ${agentT(status)}${finishedAt ? ` · ${finishedAt}` : ""}`,
          ),
        ]
      : [`${unavailable} (${agents.error})`]),
    `${t("quota")} · ${local}`,
    ...("data" in quota
      ? [
          ...quota.data.providers.map(
            ({ provider, weekly, stale, policy, snapshotAgeHours }) =>
              `- ${provider} · ${weekly ? `${weekly.usedPercent}% / ${weekly.targetPercent === null ? unavailable : `${weekly.targetPercent}%`}` : unavailable}${stale ? ` · ${t("stale")}` : ""}${snapshotAgeHours === null ? "" : ` · ${t("quotaAge", { hours: snapshotAgeHours.toFixed(1) })}`}${policy?.reason ? ` · ${policy.reason}` : ""}`,
          ),
          `${t("recommendation")} · ${quota.data.recommend ?? unavailable}`,
        ]
      : [`${unavailable} (${quota.error})`]),
    `${t("errors")} · ${remote}${value.errorSource === "readOnlyQuery" ? ` · ${t("readOnlyQuery")}` : ""}`,
    "data" in errors
      ? `${t("open")} ${errors.data.open} · ${t("recent")} ${errors.data.recent}`
      : `${unavailable} (${errors.error})`,
    `${t("deploy")} · ${remote}`,
    "data" in deploy
      ? `${t("head")} ${deploy.data.head} · ${t("deployed")} ${deploy.data.deployed ?? unavailable} · ${t("commitsAhead")} ${deploy.data.commitsAhead ?? unavailable}${deploy.data.startedAt ? ` · ${t("started")} ${deploy.data.startedAt}` : ""}`
      : `${unavailable} (${deploy.error})`,
    ...(hoster
      ? [
          t("hosterWork"),
          ...("error" in hoster
            ? [`${unavailable} (${hoster.error})`]
            : hoster.data.length === 0
              ? [t("hosterQuiet")]
              : hoster.data.map(
                  ({ name, startsAt, endsAt }) =>
                    `- ${name} · ${startsAt} – ${endsAt ?? "?"}`,
                )),
        ]
      : []),
  ].join("\n");
}

export default function OperationsWidget({
  field,
}: {
  field: typeof endpoints.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof endpoints.POST>();
  const t = useWidgetTranslation<typeof endpoints.POST>();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const locale = useWidgetLocale();
  const { t: agentT } = agentsTranslation.scopedT(locale);
  const text = value?.snapshot ? snapshotText(value.snapshot, t, agentT) : null;

  if (isMcp && text) {
    return <Span>{text}</Span>;
  }
  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-3">
          <FormAlertWidget field={{}} />
          <TextFieldWidget
            fieldName="sourceInstance"
            field={field.children.sourceInstance}
          />
          <BooleanFieldWidget
            fieldName="refreshQuota"
            field={field.children.refreshQuota}
          />
          <SubmitButtonWidget<typeof endpoints.POST>
            field={{ text: "read", icon: "activity" }}
          />
        </Div>
      )}
      {text && <Pre className="whitespace-pre-wrap break-words">{text}</Pre>}
    </WidgetShell>
  );
}

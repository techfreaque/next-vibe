"use client";

import { Methods } from "next-vibe/core/definition/enums";
import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import type { HelpToolMetadataSerialized } from "next-vibe/help-tool/definition";
import { useToolList } from "next-vibe/help-tool/hooks";
import { categoryLabel } from "next-vibe/help-tool/localized-label";
import {
  AUDIENCE_ROLES,
  audienceLabel,
  type AudienceRole,
} from "next-vibe/identity/roles/audience";
import { AutocompleteField } from "next-vibe/ui/components/autocomplete-field";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MultiSelect } from "next-vibe/ui/components/multi-select";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { type JSX, useMemo, useState } from "react";

import { CATEGORY_REGISTRY } from "@/generated/categories/registry";

import { NOT_OFFERED, SUGGESTED_TOOLS } from "./constants";
import endpoints, {
  type ApprovalRuleSaveRequest,
  type ApprovalRulesResponse,
} from "./definition";

type Rule = ApprovalRulesResponse["rules"][number];
/** A line of the list. Without roles the tool does not ask yet. */
type Line = Omit<Rule, "roles"> & { roles: Rule["roles"] | null };
type RulesT = ReturnType<typeof useWidgetTranslation<typeof endpoints.GET>>;

function toolId(tool: HelpToolMetadataSerialized): string {
  return tool.aliases?.[0] ?? tool.id ?? tool.name;
}

type SuggestedTool = (typeof SUGGESTED_TOOLS)[number];

function isSuggested(id: string): id is SuggestedTool {
  return SUGGESTED_TOOLS.some((tool) => tool === id);
}

/** The app a tool belongs to, as the menu calls it. */
function appName(category: string | undefined, locale: string): string {
  return category
    ? categoryLabel(
        category,
        locale,
        CATEGORY_REGISTRY.find(({ key }) => key === category),
      )
    : "";
}

/** Every change is saved at once: there is one decision per line. */
function useSaveRule(t: RulesT): {
  save: (rule: ApprovalRuleSaveRequest) => void;
  isPending: boolean;
  status: { text: string; failed: boolean } | null;
} {
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const mutation = useApiMutation(endpoints.PATCH, logger, user);
  const [status, setStatus] = useState<{
    text: string;
    failed: boolean;
  } | null>(null);
  return {
    isPending: mutation.isPending,
    status,
    save: (rule) => {
      void (async (): Promise<void> => {
        setStatus(null);
        const result = await mutation.mutateAsync({ requestData: rule });
        if (result.success) {
          await apiClient.refetchEndpointVariants(endpoints.GET, logger);
        }
        setStatus({
          text: result.success ? t("saved") : result.message,
          failed: !result.success,
        });
      })();
    },
  };
}

function ToolLine({
  line,
  detail,
  audiences,
  disabled,
  onSave,
  t,
}: {
  line: Line;
  detail: string;
  audiences: readonly AudienceRole[];
  disabled: boolean;
  onSave: (rule: ApprovalRuleSaveRequest) => void;
  t: RulesT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { tool, roles } = line;
  const suggested = line.name !== null && isSuggested(tool);
  const name = suggested ? t(`tools.${tool}.name`) : (line.name ?? tool);
  return (
    <Div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <Div className="flex min-w-0 flex-1 basis-40 flex-col gap-0.5 leading-snug">
        <Span className="text-sm font-medium wrap-anywhere">{name}</Span>
        <Span className="text-xs text-muted-foreground wrap-anywhere">
          {suggested
            ? t(`tools.${tool}.asks`)
            : line.name
              ? t("list.otherAsks", { app: detail })
              : t("list.gone")}
        </Span>
      </Div>
      {roles && (
        <MultiSelect
          className="order-last w-full @lg:order-none @lg:w-72"
          aria-label={t("list.who", { tool: name })}
          options={AUDIENCE_ROLES.filter(
            (role) => audiences.includes(role) || roles.includes(role),
          ).map((role) => ({
            value: role,
            label: audienceLabel(role, locale),
          }))}
          value={roles}
          searchable={false}
          disabled={disabled}
          placeholder={t("list.everyone")}
          onChange={(next) =>
            onSave({
              tool,
              asks: true,
              roles: AUDIENCE_ROLES.filter((role) => next.includes(role)),
            })
          }
        />
      )}
      <Switch
        checked={roles !== null}
        disabled={disabled}
        aria-label={t("list.asks", { tool: name })}
        onCheckedChange={(asks) => onSave({ tool, asks, roles: [] })}
      />
    </Div>
  );
}

export function ApprovalRules(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const tools = useToolList("allowed", user, logger);
  const { save, isPending, status } = useSaveRule(t);
  const details = useMemo(
    () =>
      new Map(
        tools.map((tool) => [toolId(tool), appName(tool.category, locale)]),
      ),
    [tools, locale],
  );
  const lines = useMemo((): Line[] => {
    const rules = value?.rules ?? [];
    return [
      ...rules,
      ...SUGGESTED_TOOLS.flatMap((id): Line[] => {
        const tool = tools.find((candidate) => toolId(candidate) === id);
        return tool && !rules.some((rule) => rule.tool === id)
          ? [{ tool: id, name: tool.title ?? id, roles: null }]
          : [];
      }),
    ];
  }, [tools, value]);
  const options = useMemo(() => {
    const listed = new Set(lines.map(({ tool }) => tool));
    const shownAs = (tool: HelpToolMetadataSerialized): string =>
      [tool.title || toolId(tool), appName(tool.category, locale)].join(" · ");
    const seen = new Map<string, number>();
    // Whatever only reads or answers has nothing to ask first.
    const changing = tools.filter(
      ({ method, category, subCategory }) =>
        method !== Methods.GET &&
        ![category, subCategory].some((part) => part && NOT_OFFERED.has(part)),
    );
    for (const tool of changing) {
      seen.set(shownAs(tool), (seen.get(shownAs(tool)) ?? 0) + 1);
    }
    return changing.flatMap((tool) => {
      const id = toolId(tool);
      const app = appName(tool.category, locale);
      return listed.has(id)
        ? []
        : [
            {
              value: id,
              label: toTranslatedKey(tool.title || id),
              category: toTranslatedKey(app),
              // Two tools can share a name: then what they do tells them apart.
              description:
                (seen.get(shownAs(tool)) ?? 0) > 1
                  ? toTranslatedKey(tool.description || id)
                  : undefined,
            },
          ];
    });
  }, [tools, lines, locale]);

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (!value) {
    return <LoadingBlock />;
  }
  if (responseOnly) {
    return (
      <Div className="flex flex-col gap-2">
        <Span className="font-medium">
          {t(value.rules.length > 0 ? "list.title" : "list.empty")}
        </Span>
        {value.rules.map(({ tool, name, roles }) => (
          <Span key={tool}>
            {`${name ?? tool} (${tool}): ${
              roles.length > 0
                ? roles.map((role) => audienceLabel(role, locale)).join(", ")
                : t("list.everyone")
            }`}
          </Span>
        ))}
      </Div>
    );
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={t("title")} subtitle={t("how")} />
      {lines.length > 0 && (
        <SectionGroup title={t("list.title")} subtitle={t("list.hint")}>
          <Div className="-my-3 flex flex-col divide-y">
            {lines.map((line) => (
              <ToolLine
                key={line.tool}
                line={line}
                detail={details.get(line.tool) ?? line.tool}
                audiences={value.audiences}
                disabled={isPending}
                onSave={save}
                t={t}
              />
            ))}
          </Div>
        </SectionGroup>
      )}
      <SectionGroup title={t("add.title")}>
        <AutocompleteField
          aria-label={t("add.label")}
          value=""
          onChange={(tool) => {
            if (tool) {
              save({ tool, asks: true, roles: [] });
            }
          }}
          options={options}
          allowCustom={false}
          disabled={isPending || options.length === 0}
          placeholder={t("add.placeholder")}
          searchPlaceholder={t("add.search")}
        />
      </SectionGroup>
      <P className="text-sm text-muted-foreground">{t("schedules")}</P>
      {status && (
        <P
          role={status.failed ? "alert" : "status"}
          className={
            status.failed
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {status.text}
        </P>
      )}
    </WidgetShell>
  );
}
ApprovalRules.cliWidget = true;

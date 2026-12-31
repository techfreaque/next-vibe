"use client";

import { toTranslatedKey } from "next-vibe/core/i18n/core/scoped-translation";
import type { HelpToolMetadataSerialized } from "next-vibe/help-tool/definition";
import { useToolList } from "next-vibe/help-tool/hooks";
import { categoryLabel } from "next-vibe/help-tool/localized-label";
import { scopedTranslation as rolesTranslation } from "next-vibe/identity/roles/i18n";
import { AutocompleteField } from "next-vibe/ui/components/autocomplete-field";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { X } from "next-vibe/ui/components/icons/X";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MultiSelect } from "next-vibe/ui/components/multi-select";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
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

import endpoints, {
  type ApprovalRuleSaveRequest,
  type ApprovalRulesResponse,
} from "./definition";
import { RULE_ROLES } from "./rules";

type Rule = ApprovalRulesResponse["rules"][number];
type RulesT = ReturnType<typeof useWidgetTranslation<typeof endpoints.GET>>;

function toolId(tool: HelpToolMetadataSerialized): string {
  return tool.aliases?.[0] ?? tool.id ?? tool.name;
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

function RuleRow({
  rule,
  app,
  disabled,
  onSave,
  t,
}: {
  rule: Rule;
  app: string;
  disabled: boolean;
  onSave: (rule: ApprovalRuleSaveRequest) => void;
  t: RulesT;
}): JSX.Element {
  const { t: tRole } = rolesTranslation.scopedT(useWidgetLocale());
  const name = rule.name ?? rule.tool;
  return (
    <Div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <Div className="flex min-w-0 grow basis-56 flex-col gap-0.5 leading-snug">
        <Span className="text-sm font-medium wrap-anywhere">{name}</Span>
        <Span className="text-xs text-muted-foreground wrap-anywhere">
          {rule.name ? app : t("list.gone")}
        </Span>
      </Div>
      <Div className="flex w-full items-center gap-2 @lg:w-auto">
        <MultiSelect
          className="min-w-0 flex-1 @lg:w-64 @lg:flex-none"
          aria-label={t("list.who", { tool: name })}
          options={RULE_ROLES.map((role) => ({
            value: role,
            label: tRole(role),
          }))}
          value={rule.roles}
          searchable={false}
          disabled={disabled}
          placeholder={t("list.everyone")}
          onChange={(next) =>
            onSave({
              tool: rule.tool,
              asks: true,
              roles: RULE_ROLES.filter((role) => next.includes(role)),
            })
          }
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="shrink-0"
          disabled={disabled}
          aria-label={t("list.remove", { tool: name })}
          title={t("list.remove", { tool: name })}
          onClick={() => onSave({ tool: rule.tool, asks: false, roles: [] })}
        >
          <X className="h-4 w-4" />
        </Button>
      </Div>
    </Div>
  );
}

export function ApprovalRules(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const locale = useWidgetLocale();
  const { t: tRole } = rolesTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const tools = useToolList("allowed", user, logger);
  const { save, isPending, status } = useSaveRule(t);
  const apps = useMemo(
    () =>
      new Map(
        tools.map((tool) => [toolId(tool), appName(tool.category, locale)]),
      ),
    [tools, locale],
  );
  const options = useMemo(() => {
    const listed = new Set(value?.rules.map(({ tool }) => tool));
    return tools.flatMap((tool) => {
      const id = toolId(tool);
      return listed.has(id)
        ? []
        : [
            {
              value: id,
              label: toTranslatedKey(tool.title || id),
              description: toTranslatedKey(appName(tool.category, locale)),
            },
          ];
    });
  }, [tools, value, locale]);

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
                ? roles.map((role) => tRole(role)).join(", ")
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
      {value.rules.length === 0 ? (
        <EmptyBlock title={t("list.empty")} message={t("list.emptyHint")} />
      ) : (
        <SectionGroup title={t("list.title")} subtitle={t("schedules")}>
          <Div className="-my-3 flex flex-col divide-y">
            {value.rules.map((rule) => (
              <RuleRow
                key={rule.tool}
                rule={rule}
                app={apps.get(rule.tool) ?? rule.tool}
                disabled={isPending}
                onSave={save}
                t={t}
              />
            ))}
          </Div>
        </SectionGroup>
      )}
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

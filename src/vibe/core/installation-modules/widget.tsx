"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { type JSX, useState } from "react";

import helpEndpoints from "../../help-tool/definition";
import {
  useWidgetEndpointMutations,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "../../unified-ui/_shared/use-widget-context";
import { apiClient } from "../../unified-ui/hooks/store";
import { useApiMutation } from "../../unified-ui/hooks/use-api-mutation";
import { Icon } from "../../unified-ui/widgets/form-fields/icon-field/icon-component";
import {
  type InstallationModuleId,
  installationModuleIds,
  installationModules,
  moduleRequirements,
  planModuleChange,
} from "./catalog";
import endpoints from "./definition";
import type { scopedTranslation } from "./i18n";

type ModuleT = ReturnType<typeof scopedTranslation.scopedT>["t"];
type Settings = typeof endpoints.GET.types.ResponseOutput;

export function ModuleRows({
  enabled,
  busy,
  t,
  onChange,
}: {
  enabled: readonly InstallationModuleId[];
  busy: boolean;
  t: ModuleT;
  onChange: (id: InstallationModuleId, enable: boolean) => void;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-3">
      <P className="text-sm leading-snug text-muted-foreground">
        {t("background")}
      </P>
      <Div className="flex flex-col divide-y rounded-lg border">
        {installationModuleIds.map((id) => {
          const name = t(`modules.${id}.name`);
          const requirements = moduleRequirements(id);
          const dependents = installationModuleIds.filter((candidate) =>
            moduleRequirements(candidate).includes(id),
          );
          const entry = installationModules[id];
          return (
            <Div
              key={id}
              className="flex items-start gap-3 px-3 py-2.5 sm:px-4"
            >
              <Icon icon={entry.icon} className="mt-1 size-4 shrink-0" />
              <Div className="flex min-w-0 flex-1 flex-col gap-1">
                <Span className="font-medium">{name}</Span>
                <P className="text-sm leading-snug text-muted-foreground">
                  {t(`modules.${id}.description`)}
                </P>
                {(requirements.length > 0 || dependents.length > 0) && (
                  <Div className="flex flex-wrap gap-1">
                    {requirements.length > 0 && (
                      <Span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                        {t("requires", {
                          names: requirements
                            .map((item) => t(`modules.${item}.name`))
                            .join(", "),
                        })}
                      </Span>
                    )}
                    {dependents.length > 0 && (
                      <Span className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                        {t("requiredBy", {
                          names: dependents
                            .map((item) => t(`modules.${item}.name`))
                            .join(", "),
                        })}
                      </Span>
                    )}
                  </Div>
                )}
              </Div>
              <Switch
                aria-label={name}
                checked={enabled.includes(id)}
                disabled={busy}
                onCheckedChange={(enable) => onChange(id, enable)}
              />
            </Div>
          );
        })}
      </Div>
    </Div>
  );
}

export function ModuleSettings(): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const response = useWidgetValue<typeof endpoints.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const endpointMutations = useWidgetEndpointMutations();
  const mutation = useApiMutation(endpoints.PATCH, logger, user);
  const [updated, setUpdated] = useState<Settings>();
  const [pending, setPending] = useState<{
    id: InstallationModuleId;
    enable: boolean;
    affected: InstallationModuleId[];
  }>();
  const [error, setError] = useState<string>();
  const settings = updated ?? response;

  if (!settings) {
    return <LoadingBlock message={t("loading")} />;
  }

  const apply = async (
    id: InstallationModuleId,
    enable: boolean,
  ): Promise<void> => {
    setError(undefined);
    const result = await mutation.mutateAsync({
      requestData: {
        moduleId: id,
        enable,
        apply: true,
        expectedRevision: settings.revision,
      },
    });
    if (!result.success) {
      setUpdated(undefined);
      setPending(undefined);
      setError(result.message);
      await endpointMutations?.read?.refetch?.();
      return;
    }
    setUpdated(result.data);
    setPending(undefined);
    await apiClient.refetchEndpointVariants(helpEndpoints.GET, logger);
  };

  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} />
      <P>{t(settings.locked ? "locked" : "description")}</P>
      {error && <P role="alert">{error}</P>}
      {pending && (
        <Div
          className="flex flex-col gap-3 rounded-lg border p-4"
          aria-live="polite"
        >
          <P>
            {t(pending.enable ? "changeOn" : "changeOff", {
              names: pending.affected
                .map((id) => t(`modules.${id}.name`))
                .join(", "),
            })}
          </P>
          <Div className="flex flex-wrap gap-2">
            <Button
              disabled={mutation.isPending}
              onClick={() => void apply(pending.id, pending.enable)}
            >
              {t("apply")}
            </Button>
            <Button
              variant="outline"
              disabled={mutation.isPending}
              onClick={() => setPending(undefined)}
            >
              {t("cancel")}
            </Button>
          </Div>
        </Div>
      )}
      <ModuleRows
        enabled={settings.enabled}
        busy={settings.locked || mutation.isPending || pending !== undefined}
        t={t}
        onChange={(id, enable) => {
          const { affected } = planModuleChange(settings.enabled, id, enable);
          if (affected.length > 0) {
            setPending({ id, enable, affected });
          } else {
            void apply(id, enable);
          }
        }}
      />
    </WidgetShell>
  );
}

export function ModuleChange(): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.PATCH>();
  const result = useWidgetValue<typeof endpoints.PATCH>();
  return (
    <WidgetShell>
      <WidgetHeader title={t("change")} />
      {result ? (
        <ModuleRows
          enabled={result.enabled}
          busy
          t={t}
          onChange={() => undefined}
        />
      ) : (
        <P>{t("reviewFirst")}</P>
      )}
    </WidgetShell>
  );
}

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
  useWidgetLocale,
  useWidgetLogger,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "../../unified-ui/_shared/use-widget-context";
import { apiClient } from "../../unified-ui/hooks/store";
import { useApiMutation } from "../../unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "../../unified-ui/hooks/use-endpoint";
import { Icon } from "../../unified-ui/widgets/form-fields/icon-field/icon-component";
import {
  type InstallationModuleId,
  installationModuleIds,
  installationModules,
  moduleRequirements,
  planModuleChange,
  setupModuleIds,
} from "./catalog";
import endpoints from "./definition";
import { scopedTranslation } from "./i18n";

type ModuleT = ReturnType<typeof scopedTranslation.scopedT>["t"];
type Settings = typeof endpoints.GET.types.ResponseOutput;
type Change = Pick<
  typeof endpoints.PATCH.types.RequestOutput,
  "moduleId" | "enable"
>;
type Preview = Change &
  ReturnType<typeof planModuleChange> & { revision: Settings["revision"] };
type SetupNavigation = { onNext: () => void; onBack: () => void };

const moduleRead = { GET: endpoints.GET };

function ModuleRows({
  available = installationModuleIds,
  enabled,
  busy,
  t,
  onChange,
}: {
  available?: readonly InstallationModuleId[];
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
        {available.map((id) => {
          const name = t(`modules.${id}.name`);
          const requirements = moduleRequirements(id);
          const dependents = available.filter((candidate) =>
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

function ModuleEditor({
  response,
  refetch,
  readError,
  reading,
  setup,
}: {
  response: Settings | undefined;
  refetch?: () => Promise<void>;
  readError?: string;
  reading?: boolean;
  setup?: SetupNavigation;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const patch = useApiMutation(endpoints.PATCH, logger, user);
  const post = useApiMutation(endpoints.POST, logger, user);
  const [updated, setUpdated] = useState<Settings>();
  const [draft, setDraft] = useState<{
    revision: Settings["revision"];
    enabled: InstallationModuleId[];
  }>();
  const [preview, setPreview] = useState<Preview>();
  const [error, setError] = useState<string>();
  const settings = updated ?? response;
  const pending =
    settings && !settings.locked && preview?.revision === settings.revision
      ? preview
      : undefined;
  const saving = patch.isPending || post.isPending;
  const busy = saving || reading || Boolean(readError);

  const save = async (
    choice: Change | { selection: InstallationModuleId[] },
  ): Promise<void> => {
    if (!settings || busy) {
      return;
    }
    if (settings.locked) {
      setup?.onNext();
      return;
    }
    setError(undefined);
    const expectedRevision = settings.revision;
    const result = await ("selection" in choice
      ? post.mutateAsync({ requestData: { ...choice, expectedRevision } })
      : patch.mutateAsync({
          requestData: { ...choice, apply: true, expectedRevision },
        }));
    setPreview(undefined);
    if (!result.success) {
      setUpdated(undefined);
      setError(result.message);
      await refetch?.();
      return;
    }
    if (setup) {
      setup.onNext();
    } else {
      setUpdated(result.data);
      await apiClient.refetchEndpointVariants(helpEndpoints.GET, logger);
    }
  };

  let enabled = settings?.enabled;
  if (settings && setup && !settings.locked) {
    if (draft?.revision === settings.revision) {
      enabled = draft.enabled;
    } else if (settings.revision === "initial") {
      enabled = setupModuleIds;
    }
  }

  const confirm = ({
    moduleId,
    enable,
    enabled: selection,
    revision,
  }: Preview): void => {
    if (setup) {
      setDraft({ enabled: selection, revision });
      setPreview(undefined);
    } else {
      void save({ moduleId, enable });
    }
  };

  return (
    <WidgetShell scroll={!setup}>
      <WidgetHeader title={t("title")} />
      <P>{t(settings?.locked ? "locked" : "description")}</P>
      {(readError || error) && <P role="alert">{readError ?? error}</P>}
      {readError && (
        <Button
          type="button"
          variant="outline"
          disabled={reading}
          onClick={() => void refetch?.()}
        >
          {t("retry")}
        </Button>
      )}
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
              type="button"
              disabled={busy}
              onClick={() => confirm(pending)}
            >
              {t("apply")}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setPreview(undefined)}
            >
              {t("cancel")}
            </Button>
          </Div>
        </Div>
      )}
      {settings && enabled ? (
        <ModuleRows
          available={settings.available}
          enabled={enabled}
          busy={settings.locked || busy || pending !== undefined}
          t={t}
          onChange={(moduleId, enable) => {
            const change = { moduleId, enable };
            const plan = {
              ...change,
              ...planModuleChange(enabled, moduleId, enable),
              revision: settings.revision,
            };
            if (plan.affected.length > 0) {
              setPreview(plan);
            } else {
              confirm(plan);
            }
          }}
        />
      ) : (
        !readError && <LoadingBlock message={t("loading")} />
      )}
      {setup && (
        <Div className="flex flex-col-reverse gap-3 border-t pt-5 sm:flex-row sm:items-center sm:justify-between">
          <Button
            type="button"
            variant="ghost"
            disabled={saving}
            onClick={setup.onBack}
          >
            {t("back")}
          </Button>
          <Div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="lg"
              disabled={!settings || busy || pending !== undefined}
              onClick={() => void save({ selection: setupModuleIds })}
            >
              {t("skip")}
            </Button>
            <Button
              type="button"
              size="lg"
              disabled={!enabled || busy || pending !== undefined}
              onClick={() => enabled && void save({ selection: enabled })}
            >
              {t("continue")}
            </Button>
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}

export function ModuleSettings(): JSX.Element {
  const response = useWidgetValue<typeof endpoints.GET>();
  const endpointMutations = useWidgetEndpointMutations();

  return (
    <ModuleEditor
      response={response}
      refetch={endpointMutations?.read?.refetch}
    />
  );
}

export function SetupModuleSettings(setup: SetupNavigation): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { read } = useEndpoint(moduleRead, undefined, logger, user);
  const response = read.response;

  return (
    <ModuleEditor
      response={response?.success ? response.data : undefined}
      readError={response?.success === false ? response.message : undefined}
      reading={read.isFetching}
      refetch={read.refetch}
      setup={setup}
    />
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
          available={result.available}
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

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { Switch } from "next-vibe/ui/components/switch";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { PasswordFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/password-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useState } from "react";

import { BackButton } from "../back-button";
import { LabeledField } from "../labeled-field";
import type definition from "./definition";
import { type OwnServersT, scopedTranslation } from "./i18n";
import type { OwnServer, OwnServerModelInput } from "./schema";
import testEndpoints, { type OwnServerTestResponse } from "./test/definition";

/** A saved model as the form edits it. No cost entered stays empty. */
function toInput(model: OwnServer["models"][number]): OwnServerModelInput {
  return {
    remoteId: model.remoteId,
    name: model.name,
    contextWindow: model.contextWindow,
    usesTools: model.usesTools,
    readsImages: model.readsImages,
    inputCost: model.inputCost || undefined,
    outputCost: model.outputCost || undefined,
  };
}

function abilityLine(
  model: Partial<Omit<OwnServer["models"][number], "id">>,
  locale: ReturnType<typeof useWidgetLocale>,
  t: OwnServersT,
): string {
  return [
    model.contextWindow
      ? t("tokens", { count: model.contextWindow.toLocaleString(locale) })
      : null,
    model.usesTools ? t("usesTools") : null,
    model.readsImages ? t("readsImages") : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** The connected servers with their models, also part of the provider page. */
export function OwnServerList({
  servers,
  renderDetails,
  renderActions,
}: {
  servers: readonly OwnServer[];
  /** More about a server, below its address. */
  renderDetails?: (server: OwnServer) => ReactNode;
  /** More buttons of a server. */
  renderActions?: (server: OwnServer) => ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const responseOnly = useWidgetResponseOnly();
  const { push } = useWidgetNavigation();
  const open = (server?: OwnServer): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.POST, {
        data: server
          ? {
              serverId: server.id,
              name: server.name,
              baseUrl: server.baseUrl,
              models: server.models.map(toInput),
            }
          : {},
      });
    })();
  };
  const remove = (server: OwnServer): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.DELETE, {
        data: { serverId: server.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };
  return (
    <SectionGroup title={t("title")}>
      <Div className="flex flex-col gap-4">
        {servers.length === 0 && (
          <P className="max-w-2xl text-sm text-muted-foreground">
            {t("empty")}
          </P>
        )}
        {servers.length > 0 && (
          <Div className="-my-3 flex flex-col divide-y">
            {servers.map((server) => (
              <Div
                key={server.id}
                className="flex flex-wrap items-start gap-x-4 gap-y-2 py-3"
              >
                <Div className="flex min-w-0 grow basis-64 flex-col gap-1">
                  <Span className="text-sm font-medium">{server.name}</Span>
                  <Span className="break-all text-xs text-muted-foreground">
                    {server.baseUrl}
                  </Span>
                  {renderDetails?.(server)}
                  <Div className="mt-1 flex flex-col gap-1">
                    {server.models.length === 0 && (
                      <Span className="text-sm text-muted-foreground">
                        {t("noModels")}
                      </Span>
                    )}
                    {server.models.map((model) => (
                      <Div
                        key={model.id}
                        className="flex flex-wrap items-baseline gap-x-2"
                      >
                        <Span className="text-sm wrap-anywhere">
                          {model.name}
                        </Span>
                        <Span className="text-xs text-muted-foreground">
                          {abilityLine(model, locale, t)}
                        </Span>
                      </Div>
                    ))}
                  </Div>
                </Div>
                {!responseOnly && (
                  <Div className="flex flex-wrap gap-2">
                    {renderActions?.(server)}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => open(server)}
                    >
                      {t("edit")}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => remove(server)}
                    >
                      {t("remove.submit")}
                    </Button>
                  </Div>
                )}
              </Div>
            ))}
          </Div>
        )}
        {!responseOnly && (
          <Div className="flex pt-1">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => open()}
            >
              {t("add")}
            </Button>
          </Div>
        )}
      </Div>
    </SectionGroup>
  );
}

export function OwnServers(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const isMcp = useIsMcp();
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return value ? (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={t("title")} />
      <OwnServerList servers={value.servers} />
    </WidgetShell>
  ) : (
    <LoadingBlock />
  );
}
OwnServers.cliWidget = true;

function numberIn(text: string): number | undefined {
  return text === "" ? undefined : Number(text);
}

function ModelDetails({
  model,
  onChange,
  t,
}: {
  model: OwnServerModelInput;
  onChange: (part: Partial<OwnServerModelInput>) => void;
  t: OwnServersT;
}): JSX.Element {
  const id = `own-model-${model.remoteId}`;
  return (
    <Div className="grid gap-4 border-t pt-3 @lg:grid-cols-2">
      <LabeledField label={t("fields.modelName")} htmlFor={`${id}-name`}>
        <Input
          id={`${id}-name`}
          value={model.name ?? ""}
          onChange={(event) => onChange({ name: event.target.value })}
        />
      </LabeledField>
      <LabeledField label={t("fields.context")} htmlFor={`${id}-context`}>
        <Input
          type="number"
          id={`${id}-context`}
          value={model.contextWindow ?? Number.NaN}
          min={1000}
          onChangeText={(text) => onChange({ contextWindow: numberIn(text) })}
        />
      </LabeledField>
      {(["usesTools", "readsImages"] as const)
        // Nobody knows them before the test question of a new model.
        .filter((ability) => model[ability] !== undefined)
        .map((ability) => (
          <Label
            key={ability}
            className="flex cursor-pointer items-center gap-2 text-sm font-normal"
          >
            <Switch
              checked={model[ability] ?? false}
              onCheckedChange={(checked) => onChange({ [ability]: checked })}
              aria-label={t(`fields.${ability}`)}
            />
            {t(`fields.${ability}`)}
          </Label>
        ))}
      {(["inputCost", "outputCost"] as const).map((cost) => (
        <LabeledField
          key={cost}
          label={t(`fields.${cost}`)}
          hint={cost === "outputCost" ? t("fields.costHint") : undefined}
          htmlFor={`${id}-${cost}`}
        >
          <Input
            type="number"
            id={`${id}-${cost}`}
            value={model[cost] ?? Number.NaN}
            min={0}
            // Any amount: a step would refuse the ones between two steps.
            step="any"
            onChangeText={(text) => onChange({ [cost]: numberIn(text) })}
          />
        </LabeledField>
      ))}
    </Div>
  );
}

function ModelChoice({
  offered,
  chosen,
  onChange,
  t,
}: {
  offered: OwnServerTestResponse["offered"];
  chosen: readonly OwnServerModelInput[];
  onChange: (chosen: OwnServerModelInput[]) => void;
  t: OwnServersT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const [open, setOpen] = useState<string>();
  const rows = [
    ...chosen,
    ...offered.filter(
      ({ remoteId }) => !chosen.some((model) => model.remoteId === remoteId),
    ),
  ].toSorted((left, right) => left.remoteId.localeCompare(right.remoteId));
  const change = (remoteId: string, part: Partial<OwnServerModelInput>): void =>
    onChange(
      chosen.map((model) =>
        model.remoteId === remoteId ? { ...model, ...part } : model,
      ),
    );
  return (
    <SectionGroup
      title={t("models")}
      subtitle={t("save.chosen", { count: chosen.length })}
    >
      <Div className="-my-3 flex max-h-[32rem] flex-col divide-y overflow-y-auto">
        {rows.map(({ remoteId, contextWindow }) => {
          const model = chosen.find((entry) => entry.remoteId === remoteId);
          return (
            <Div key={remoteId} className="flex flex-col gap-3 py-3">
              <Div className="flex flex-wrap items-center justify-between gap-2">
                <Label className="flex min-w-0 grow basis-56 cursor-pointer items-start gap-3">
                  <Checkbox
                    className="mt-0.5 shrink-0"
                    checked={model !== undefined}
                    onCheckedChange={(checked) =>
                      onChange(
                        checked
                          ? [
                              ...chosen,
                              {
                                remoteId,
                                name: remoteId.split("/").at(-1) ?? remoteId,
                                contextWindow,
                              },
                            ]
                          : chosen.filter(
                              (entry) => entry.remoteId !== remoteId,
                            ),
                      )
                    }
                  />
                  <Span className="flex min-w-0 flex-col gap-0.5 leading-snug">
                    <Span className="text-sm font-medium wrap-anywhere">
                      {model?.name ?? remoteId}
                    </Span>
                    <Span className="text-xs font-normal text-muted-foreground">
                      {abilityLine(model ?? { contextWindow }, locale, t)}
                    </Span>
                  </Span>
                </Label>
                {model && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    aria-expanded={open === remoteId}
                    onClick={() =>
                      setOpen(open === remoteId ? undefined : remoteId)
                    }
                  >
                    {t("fields.details")}
                  </Button>
                )}
              </Div>
              {model && open === remoteId && (
                <ModelDetails
                  model={model}
                  onChange={(part) => change(remoteId, part)}
                  t={t}
                />
              )}
            </Div>
          );
        })}
      </Div>
    </SectionGroup>
  );
}

export function OwnServerForm({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const saving = useWidgetIsSubmitting();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const test = useApiMutation(testEndpoints.POST, logger, user);
  const [tested, setTested] = useState<
    | { ok: true; offered: OwnServerTestResponse["offered"] }
    | { ok: false; message: string }
  >();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (value) {
    return (
      <WidgetShell>
        <WidgetHeader
          size="page"
          backButton={<BackButton label={t("back")} />}
          title={t("edit")}
          about={value.server.name}
        />
        <P className="text-sm">{t("save.done")}</P>
        <OwnServerList servers={[value.server]} />
      </WidgetShell>
    );
  }
  if (responseOnly) {
    return <WidgetShell />;
  }

  const serverId = form.watch("serverId");
  const chosen = form.watch("models") ?? [];
  const runTest = (): void => {
    void (async (): Promise<void> => {
      if (!(await form.trigger(["name", "baseUrl"]))) {
        return;
      }
      setTested(undefined);
      const { baseUrl, apiKey } = form.getValues();
      const result = await test.mutateAsync({
        requestData: { serverId, baseUrl, apiKey: apiKey || undefined },
      });
      if (!result.success) {
        setTested({ ok: false, message: result.message });
        return;
      }
      // The address that answered, with the /v1 the server wants.
      form.setValue("baseUrl", result.data.address);
      setTested({ ok: true, offered: result.data.offered });
    })();
  };
  const offered = tested?.ok ? tested.offered : [];
  return (
    <WidgetShell>
      <WidgetHeader
        backButton={<BackButton label={t("back")} />}
        size="page"
        title={t(serverId ? "edit" : "add")}
        about={serverId ? form.watch("name") : undefined}
      />
      <Div className="flex max-w-2xl flex-col gap-4">
        <TextFieldWidget fieldName="name" field={field.children.name} />
        <TextFieldWidget fieldName="baseUrl" field={field.children.baseUrl} />
        <PasswordFieldWidget fieldName="apiKey" field={field.children.apiKey} />
        <P className="-mt-2 text-xs text-muted-foreground">
          {t(serverId ? "fields.apiKeyKeep" : "fields.apiKeyHint")}
        </P>
        <Div className="flex">
          <Button
            type="button"
            variant={chosen.length > 0 ? "outline" : "default"}
            disabled={test.isPending || saving}
            onClick={runTest}
          >
            {t(
              test.isPending
                ? "test.testing"
                : tested
                  ? "test.again"
                  : "test.submit",
            )}
          </Button>
        </Div>
        {tested && (
          <ResultBanner
            variant={tested.ok && offered.length > 0 ? "success" : "danger"}
            title={
              tested.ok
                ? t(offered.length > 0 ? "test.works" : "test.worksNoModels")
                : tested.message
            }
          />
        )}
        {(offered.length > 0 || chosen.length > 0) && (
          <ModelChoice
            offered={offered}
            chosen={chosen}
            onChange={(models) =>
              form.setValue("models", models, { shouldDirty: true })
            }
            t={t}
          />
        )}
        <FormAlertWidget field={{}} />
        {chosen.length > 0 && (
          <Div className="flex flex-wrap items-center gap-3">
            <SubmitButtonWidget<typeof definition.POST>
              field={{ text: "save.submit" }}
            />
            {saving && (
              <Span className="text-sm text-muted-foreground">
                {t("save.saving")}
              </Span>
            )}
          </Div>
        )}
      </Div>
    </WidgetShell>
  );
}
OwnServerForm.cliWidget = true;

export function OwnServerTest({
  field,
}: {
  field: typeof testEndpoints.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof testEndpoints.POST>();
  const t = useWidgetTranslation<typeof testEndpoints.POST>();
  const locale = useWidgetLocale();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return (
    <WidgetShell>
      <WidgetHeader size="page" title={t("test.title")} />
      {!responseOnly && (
        <Div className="flex max-w-2xl flex-col gap-4">
          <FormAlertWidget field={{}} />
          <TextFieldWidget fieldName="baseUrl" field={field.children.baseUrl} />
          <PasswordFieldWidget
            fieldName="apiKey"
            field={field.children.apiKey}
          />
          <Div className="flex">
            <SubmitButtonWidget<typeof testEndpoints.POST>
              field={{ text: "test.submit" }}
            />
          </Div>
        </Div>
      )}
      {value && value.offered.length === 0 && (
        <EmptyBlock title={t("test.worksNoModels")} />
      )}
      {value && value.offered.length > 0 && (
        <Div className="flex flex-col gap-1">
          <Span className="break-all text-sm font-medium">{value.address}</Span>
          {value.offered.map(({ remoteId, contextWindow }) => (
            <Span key={remoteId} className="text-sm wrap-anywhere">
              {`${remoteId} · ${t("tokens", { count: contextWindow.toLocaleString(locale) })}`}
            </Span>
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}
OwnServerTest.cliWidget = true;

export function OwnServerRemove({
  field,
}: {
  field: typeof definition.DELETE.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const form = useWidgetForm<typeof definition.DELETE>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return (
    <WidgetShell>
      <WidgetHeader
        size="page"
        backButton={<BackButton label={t("back")} />}
        title={t("remove.title")}
      />
      {value ? (
        <P className="text-sm">{t("remove.done")}</P>
      ) : (
        !responseOnly && (
          <Div className="flex max-w-2xl flex-col gap-4">
            <P className="text-sm">{t("remove.description")}</P>
            <FormAlertWidget field={{}} />
            {!form.formState.defaultValues?.serverId && (
              <TextFieldWidget
                fieldName="serverId"
                field={field.children.serverId}
              />
            )}
            <Div className="flex">
              <SubmitButtonWidget<typeof definition.DELETE>
                field={{ text: "remove.submit", variant: "destructive" }}
              />
            </Div>
          </Div>
        )
      )}
    </WidgetShell>
  );
}
OwnServerRemove.cliWidget = true;

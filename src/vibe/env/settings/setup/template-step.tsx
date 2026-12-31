"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { type JSX, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import {
  type InstallationModuleId,
  moduleRequirements,
} from "../../../core/installation-modules/catalog";
import moduleEndpoints from "../../../core/installation-modules/definition";
import { scopedTranslation as moduleTranslation } from "../../../core/installation-modules/i18n";
import { cn } from "../../../unified-ui/_shared/cn";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "../../../unified-ui/_shared/use-widget-context";
import { useApiMutation } from "../../../unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "../../../unified-ui/hooks/use-endpoint";
import {
  findTemplates,
  setupTemplates,
  templateModules,
  toggleTemplate,
} from "./templates";
import { scopedTranslation } from "./templates/i18n";
import type { SetupTemplate } from "./templates/types";

const moduleRead = { GET: moduleEndpoints.GET };

/** "What do you want to run?" It only saves a first choice of modules. */
export function TemplateStep({ onNext }: { onNext: () => void }): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { read } = useEndpoint(moduleRead, undefined, logger, user);
  const save = useApiMutation(moduleEndpoints.POST, logger, user);
  const [error, setError] = useState<string>();

  const settings = read.response?.success ? read.response.data : undefined;
  const readError =
    read.response?.success === false ? read.response.message : undefined;

  async function next(modules: InstallationModuleId[]): Promise<void> {
    if (!settings) {
      return;
    }
    // A hosted installation gets its modules from the deployment.
    if (!settings.locked) {
      setError(undefined);
      const result = await save.mutateAsync({
        requestData: {
          selection: modules,
          expectedRevision: settings.revision,
        },
      });
      if (!result.success) {
        setError(result.message);
        await read.refetch();
        return;
      }
    }
    onNext();
  }

  if (!settings && !readError) {
    return <LoadingBlock />;
  }
  return (
    <TemplateStepView
      locale={locale}
      available={settings?.available}
      error={error ?? readError}
      saving={save.isPending}
      onPick={(modules) => void next(modules)}
      onSkip={onNext}
    />
  );
}

export function TemplateStepView({
  locale,
  available,
  error,
  saving,
  onPick,
  onSkip,
}: {
  locale: CountryLanguage;
  /** Modules of this site. Undefined while they cannot be read. */
  available: readonly InstallationModuleId[] | undefined;
  error: string | undefined;
  saving: boolean;
  onPick: (modules: InstallationModuleId[]) => void;
  onSkip: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [search, setSearch] = useState("");
  const [picked, setPicked] = useState<readonly SetupTemplate["id"][]>([]);
  const found = findTemplates(search, locale);
  const chosen = setupTemplates.filter(({ id }) => picked.includes(id));
  const modules = available ? templateModules(chosen, available) : [];
  return (
    <Div className="flex flex-col gap-5">
      <Div className="flex flex-col gap-1">
        <H2 className="border-0 p-0 text-xl font-semibold">
          {t("step.title")}
        </H2>
        <P className="text-muted-foreground">{t("step.body")}</P>
      </Div>
      <Input
        aria-label={t("step.search")}
        placeholder={t("step.search")}
        value={search}
        onChange={(event) => setSearch(event.target.value)}
      />
      {search.trim() && !found.matched && (
        <P aria-live="polite">{t("step.noMatch")}</P>
      )}
      <Div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {found.templates.map((template) => (
          <TemplateCard
            key={template.id}
            locale={locale}
            template={template}
            pressed={picked.includes(template.id)}
            onToggle={() =>
              setPicked((ids) => toggleTemplate(ids, template.id))
            }
          />
        ))}
      </Div>
      {chosen.length > 0 && (
        <PickedModules locale={locale} modules={modules} chosen={chosen} />
      )}
      {error && (
        <P role="alert" className="text-sm text-destructive">
          {error}
        </P>
      )}
      <Div className="flex flex-col-reverse gap-2 border-t pt-5 sm:flex-row sm:justify-between">
        <Button type="button" variant="ghost" onClick={onSkip}>
          {t("step.self")}
        </Button>
        <Button
          type="button"
          size="lg"
          disabled={chosen.length === 0 || !available || saving}
          onClick={() => onPick(modules)}
        >
          {t("step.continueLabel")}
        </Button>
      </Div>
    </Div>
  );
}

function TemplateCard({
  locale,
  template: { id },
  pressed,
  onToggle,
}: {
  locale: CountryLanguage;
  template: SetupTemplate;
  pressed: boolean;
  onToggle: () => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Button
      type="button"
      variant="outline"
      aria-pressed={pressed}
      onClick={onToggle}
      className={cn(
        "h-auto flex-col items-start justify-start gap-1 whitespace-normal px-4 py-3 text-start font-normal",
        pressed &&
          "border-primary bg-primary/5 ring-1 ring-inset ring-primary hover:bg-primary/5",
      )}
    >
      <Span className="font-medium">{t(`${id}.name`)}</Span>
      <Span className="text-sm text-muted-foreground">
        {t(`${id}.sentence`)}
      </Span>
      <Span className="mt-1 text-sm">
        <Span className="text-muted-foreground">{t("step.firstDayLabel")}</Span>{" "}
        {t(`${id}.firstDay`)}
      </Span>
    </Button>
  );
}

/** What the choice switches on, and what comes along with a reason. */
function PickedModules({
  locale,
  modules,
  chosen,
}: {
  locale: CountryLanguage;
  modules: readonly InstallationModuleId[];
  chosen: readonly SetupTemplate[];
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: moduleT } = moduleTranslation.scopedT(locale);
  const name = (id: InstallationModuleId): string =>
    moduleT(`modules.${id}.name`);
  const listed = new Set(
    chosen.flatMap((template) =>
      template.modules === "all" ? modules : template.modules,
    ),
  );
  return (
    <Div className="flex max-w-2xl flex-col gap-1 text-sm" aria-live="polite">
      <P>
        {modules.length > 0
          ? t("step.picked", { names: modules.map(name).join(", ") })
          : t("step.pickedNothing")}
      </P>
      {modules
        .filter((id) => !listed.has(id))
        .map((id) => (
          <P key={id} className="text-muted-foreground">
            {t("step.needs", {
              name: name(id),
              by: modules
                .filter((other) => moduleRequirements(other).includes(id))
                .map(name)
                .join(", "),
            })}
          </P>
        ))}
    </Div>
  );
}

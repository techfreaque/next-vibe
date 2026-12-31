"use client";

import { Div } from "next-vibe/ui/components/div";
import { H2, P } from "next-vibe/ui/components/typography";
import type { JSX } from "react";

import {
  enableModuleRequirements,
  type InstallationModuleId,
} from "../../../core/installation-modules/catalog";
import { scopedTranslation as moduleTranslation } from "../../../core/installation-modules/i18n";
import { type AppActions, isModuleCard } from "../../../help-tool/apps/actions";
import type { AppCard, AppsResponse } from "../../../help-tool/apps/definition";
import { scopedTranslation } from "../../../help-tool/apps/i18n";
import { isAlwaysThere } from "../../../help-tool/apps/sets";
import type { AppsChoice } from "../../../help-tool/apps/view";
import { Apps } from "../../../help-tool/apps/widget";
import { useWidgetLocale } from "../../../unified-ui/_shared/use-widget-context";
import { useAddressState } from "../../../unified-ui/hooks/use-address-state";

function modulesOf(marked: readonly AppCard[]): InstallationModuleId[] {
  return [...new Set(marked.flatMap(({ module }) => module ?? []))];
}

/** "What do you want to run?" The Apps screen, saved as one first choice. */
export function AppsStep({ onNext }: { onNext: () => void }): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const { t: moduleT } = moduleTranslation.scopedT(locale);
  const address = useAddressState();

  const next = (): void => {
    address.set(
      { q: undefined, set: undefined, pick: undefined },
      { replace: true },
    );
    onNext();
  };
  const choice = (data: AppsResponse, actions: AppActions): AppsChoice => {
    const selection = data.modules?.setupSelection ?? [];
    const skip = async (): Promise<void> => {
      if (await actions.saveSetup(selection)) {
        next();
      }
    };
    return {
      initial: data.apps
        .filter(({ module }) => !module || selection.includes(module))
        .map(({ key }) => key),
      always: data.apps
        .filter(({ key, module }) =>
          isModuleCard(key)
            ? module && selection.includes(module)
            : isAlwaysThere(key),
        )
        .map(({ key }) => key),
      submitLabel: t("step.next"),
      note: (marked) => {
        const chosen = modulesOf(marked);
        const along = enableModuleRequirements(chosen).filter(
          (id) => !chosen.includes(id),
        );
        return along.length > 0
          ? t("switchOnAlso", {
              names: along
                .map((id) => moduleT(`modules.${id}.name`))
                .join(", "),
            })
          : undefined;
      },
      onSave: async (marked) => {
        const saved =
          (await actions.saveSetup(
            enableModuleRequirements(modulesOf(marked)),
          )) &&
          (await actions.show(
            data.apps
              .filter(({ key }) => !isModuleCard(key))
              .map((app) => ({ key: app.key, hidden: !marked.includes(app) })),
          ));
        if (saved) {
          next();
        }
      },
      secondary: {
        label: t("step.skip"),
        onClick: () => void skip(),
      },
    };
  };

  return (
    <Div className="flex flex-col gap-5">
      <Div className="flex flex-col gap-1">
        <H2 className="border-0 p-0 text-xl font-semibold">
          {t("step.title")}
        </H2>
        <P className="text-muted-foreground">{t("step.body")}</P>
      </Div>
      <Apps choice={choice} />
    </Div>
  );
}

"use client";

import { useState } from "react";

import type { InstallationModuleId } from "../../core/installation-modules/catalog";
import modulesEndpoints from "../../core/installation-modules/definition";
import { success } from "../../core/route/response.schema";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetUser,
} from "../../unified-ui/_shared/use-widget-context";
import { apiClient } from "../../unified-ui/hooks/store";
import { useApiMutation } from "../../unified-ui/hooks/use-api-mutation";
import helpEndpoints from "../definition";
import {
  type AppVisibility,
  saveAppVisibility,
} from "../shell/app-preferences";
import appsEndpoints, { type AppsResponse } from "./definition";
import { scopedTranslation } from "./i18n";

export function isModuleCard(key: string): boolean {
  return key.startsWith("module-");
}

export interface AppActions {
  busy: boolean;
  error: string | undefined;
  /** Shows or hides apps for this person. */
  show: (changes: readonly AppVisibility[]) => Promise<boolean>;
  /** Switches modules on or off for everyone. */
  switchModules: (
    ids: readonly InstallationModuleId[],
    enable: boolean,
  ) => Promise<boolean>;
  /** Saves the first choice of a new installation. */
  saveSetup: (selection: InstallationModuleId[]) => Promise<boolean>;
}

/** Everything the Apps screen can save. Each call says whether it worked. */
export function useAppActions(data: AppsResponse): AppActions {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { t } = scopedTranslation.scopedT(locale);
  const change = useApiMutation(modulesEndpoints.PATCH, logger, user);
  const setup = useApiMutation(modulesEndpoints.POST, logger, user);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  const reload = async (): Promise<void> => {
    await Promise.all([
      apiClient.refetchEndpoint(appsEndpoints.GET, logger),
      apiClient.refetchEndpoint(modulesEndpoints.GET, logger),
      apiClient.refetchEndpointVariants(helpEndpoints.GET, logger),
    ]);
  };
  const run = async (
    work: () => Promise<string | undefined>,
  ): Promise<boolean> => {
    setBusy(true);
    setError(undefined);
    try {
      const problem = await work();
      setError(problem);
      return problem === undefined;
    } finally {
      setBusy(false);
    }
  };

  return {
    busy,
    error,
    show: (changes) =>
      run(async () => {
        if (!(await saveAppVisibility(changes, { logger, user, locale }))) {
          return t("error");
        }
        const hidden = new Map(changes.map((item) => [item.key, item.hidden]));
        apiClient.updateEndpointData(appsEndpoints.GET, logger, (current) =>
          current?.success
            ? success({
                ...current.data,
                apps: current.data.apps.map((app) => {
                  const next = hidden.get(app.key);
                  return next === undefined || app.state === "off"
                    ? app
                    : { ...app, state: next ? "hidden" : "mine" };
                }),
              })
            : current,
        );
        return undefined;
      }),
    switchModules: (ids, enable) =>
      run(async () => {
        let revision = data.modules?.revision;
        for (const moduleId of ids) {
          const result = await change.mutateAsync({
            requestData: {
              moduleId,
              enable,
              apply: true,
              expectedRevision: revision,
            },
          });
          if (!result.success) {
            await reload();
            return result.message;
          }
          ({ revision } = result.data);
        }
        await reload();
        return undefined;
      }),
    saveSetup: (selection) =>
      run(async () => {
        // A hosted installation gets its modules from the deployment.
        if (!data.modules || data.modules.locked) {
          return undefined;
        }
        const result = await setup.mutateAsync({
          requestData: {
            selection,
            expectedRevision: data.modules.revision,
          },
        });
        await reload();
        return result.success ? undefined : result.message;
      }),
  };
}

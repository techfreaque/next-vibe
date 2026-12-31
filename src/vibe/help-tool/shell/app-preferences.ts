"use client";

import settingsDefinition from "../../agent/chat/settings/definition";
import {
  type ToolPreferencePatch,
  withToolPreference,
} from "../../agent/chat/settings/tool-preferences";
import type { CountryLanguage } from "../../core/i18n/core/config";
import type { ResponseType } from "../../core/route/response.schema";
import type { JwtPayloadType } from "../../identity/auth/types";
import type { EndpointLogger } from "../../logger/types";
import { apiClient, queryClient } from "../../unified-ui/hooks/store";
import { launcherAppPreferenceId } from "./app-visibility";

type Settings = ResponseType<
  typeof settingsDefinition.GET.types.ResponseOutput
>;

/** Query of the account settings the tools shell reads its own state from. */
export function toolsSettingsKey(userId: string | undefined): string {
  return JSON.stringify(["tools-account-settings", userId]);
}

export interface AppVisibility {
  key: string;
  hidden: boolean;
}

/** Shows or hides apps for one person, on the start page and in every menu. */
export async function saveAppVisibility(
  changes: readonly AppVisibility[],
  {
    logger,
    user,
    locale,
  }: { logger: EndpointLogger; user: JwtPayloadType; locale: CountryLanguage },
): Promise<boolean> {
  if (changes.length === 0) {
    return true;
  }
  const patches = changes.map(({ key, hidden }): ToolPreferencePatch => ({
    key: "webAppHidden",
    toolId: launcherAppPreferenceId(key),
    value: hidden,
  }));
  const result = await apiClient.mutate(
    settingsDefinition.POST,
    logger,
    user,
    { toolPreference: patches, turnStepLimit: undefined },
    undefined,
    locale,
  );
  if (!result.success) {
    return false;
  }
  const queryKey = [toolsSettingsKey(user.id)];
  // A read started before the write cannot replace the acknowledged choice.
  await queryClient.cancelQueries({ queryKey, exact: true });
  queryClient.setQueryData<Settings>(queryKey, (current) =>
    current?.success
      ? {
          success: true,
          data: {
            ...current.data,
            toolPreferences: patches.reduce(
              withToolPreference,
              current.data.toolPreferences ?? {},
            ),
          },
        }
      : current,
  );
  return true;
}

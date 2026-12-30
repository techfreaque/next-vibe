import { getPreferredName } from "next-vibe/core/core-utils/path";

import type { ToolPreferences } from "../../agent/chat/settings/tool-preferences";

export function launcherAppPreferenceId(key: string): string {
  return `apps/${key}`;
}

export function isLauncherAppHidden(
  hiddenApps:
    | Readonly<NonNullable<ToolPreferences["webAppHidden"]>>
    | undefined,
  key: string,
): boolean {
  return (
    (hiddenApps?.[launcherAppPreferenceId(key)] ??
      hiddenApps?.[getPreferredName(key)]) === true
  );
}

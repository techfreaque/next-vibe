import type { LauncherGroup } from "next-vibe/help-tool/category-types";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import type { AppKey } from "./app-facts";

/** An app of /tools, as the public pages need it. */
export interface SiteApp {
  key: AppKey;
  /** Its address below /apps. */
  slug: string;
  name: string;
  icon: IconKey;
  group: LauncherGroup;
  groupName: string;
  /** What its top bar says. */
  menus: readonly string[];
  /** Its pages in groups. Every group in here has some. */
  pages: ReadonlyArray<{ label: string; entries: readonly string[] }>;
}

export interface SiteAppGroup {
  id: LauncherGroup;
  name: string;
  apps: readonly SiteApp[];
}

/** The groups of /tools, in the order the apps come in. */
export function groupApps(apps: readonly SiteApp[]): SiteAppGroup[] {
  return [...new Set(apps.map(({ group }) => group))].flatMap((id) => {
    const members = apps.filter(({ group }) => group === id);
    const [first] = members;
    return first ? [{ id, name: first.groupName, apps: members }] : [];
  });
}

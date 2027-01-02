import { objectEntries } from "next-vibe/core/utils/object";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import { type AppKey, type Job, JOBS } from "./app-facts";

/** An app of /tools, as the public pages need it. */
export interface SiteApp {
  key: AppKey;
  /** Its address below /apps. */
  slug: string;
  name: string;
  icon: IconKey;
  /** What its top bar says. */
  menus: readonly string[];
}

/** The apps behind these keys, in the order of the keys. */
export function pickApps(
  apps: readonly SiteApp[],
  keys: readonly AppKey[],
): SiteApp[] {
  return keys.flatMap((key) => apps.find((app) => app.key === key) ?? []);
}

/** The apps by the job they do: the one grouping of the whole site. */
export function groupApps(
  apps: readonly SiteApp[],
): { job: Job; apps: SiteApp[] }[] {
  return objectEntries(JOBS).map(([job, keys]) => ({
    job,
    apps: pickApps(apps, keys),
  }));
}

/** One app of every job in turn, so that the first ones show the whole range. */
export function mixApps(apps: readonly SiteApp[]): SiteApp[] {
  const groups = groupApps(apps).map((group) => group.apps);
  const longest = groups.reduce(
    (most, { length }) => Math.max(most, length),
    0,
  );
  return [...Array(longest).keys()].flatMap((turn) =>
    groups.flatMap((group) => group[turn] ?? []),
  );
}

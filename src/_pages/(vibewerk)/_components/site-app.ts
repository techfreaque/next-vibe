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

/** One colour for each job, so that a colour says what an app is for. */
const TONES: Record<Job, string> = {
  money: "bg-[#2f7d4f] text-white",
  customers: "bg-[#2b62c4] text-white",
  stock: "bg-[#b8501f] text-white",
  people: "bg-[#8b3a82] text-white",
  projects: "bg-[#4f5d68] text-white",
};

/** The colour of an app everywhere on this site. */
export function appTone(key: AppKey): string {
  const job = objectEntries(JOBS).find(([, keys]) =>
    keys.some((other) => other === key),
  );
  return TONES[job?.[0] ?? "projects"];
}

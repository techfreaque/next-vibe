import { companyOwnerApps } from "next-vibe/help-tool/apps/site-apps.server";
import { describe, expect, it } from "vitest";

import {
  BUSINESS_APP_GROUPS,
  businessApps,
  SAMPLE_DEMOS,
} from "./business-apps";
import { BUSINESS_DEMOS } from "./demo-data";

describe("business story apps", () => {
  it.each(["en-US", "de-DE"] as const)("match the /tools launcher of a company owner (%s)", async (locale) => {
    const launcher = await companyOwnerApps(locale);
    expect(
      businessApps(locale).map(({ key, label, icon, launcherGroup }) => ({ key, label, icon, launcherGroup })),
    ).toEqual(launcher.map(({ key, label, icon, group }) => ({ key, label, icon, launcherGroup: group })));
  });

  it("places every app in exactly one page section", () => {
    const placed = BUSINESS_APP_GROUPS.flatMap(({ apps }) => apps);
    expect(new Set(placed).size).toBe(placed.length);
    expect(placed.toSorted()).toEqual(businessApps("en-US").map(({ key }) => key).toSorted());
  });

  it("gives every app its own sample", () => {
    expect(Object.values(SAMPLE_DEMOS).toSorted()).toEqual([...BUSINESS_DEMOS].toSorted());
  });
});

import { expect, test } from "bun:test";

import { getEnvAvailability } from "../../availability/env-availability";
import {
  applyInstallationModels,
  onInstallationModels,
} from "./installation-store";

test("a retired catalog leaves with its listeners, a live one hears every change", async () => {
  const availability = await getEnvAvailability();
  const decide = (): void =>
    applyInstallationModels({
      ...availability,
      installationModels: { approved: null, defaults: {}, own: [] },
    });
  let retiredCalls = 0;
  const retired: WeakRef<WeakKey>[] = [];
  const evaluateCatalog = (): void => {
    const catalog = { options: Array.from({ length: 1000 }, () => "model") };
    onInstallationModels(catalog, () => {
      retiredCalls += catalog.options.length;
    });
    retired.push(new WeakRef(catalog));
  };
  const heard: string[] = [];
  const live = { name: "live" };
  onInstallationModels(live, () => heard.push(`first ${live.name}`));
  onInstallationModels(live, () => heard.push(`second ${live.name}`));
  for (let reload = 0; reload < 50; reload++) {
    evaluateCatalog();
  }

  // A WeakRef keeps its target until the current turn ends.
  await Bun.sleep(5);
  Bun.gc(true);
  await Bun.sleep(5);
  Bun.gc(true);
  heard.length = 0;
  retiredCalls = 0;
  decide();

  expect(heard).toEqual(["first live", "second live"]);
  // The conservative stack scan can keep a few of them a little longer.
  expect(retired.filter((ref) => ref.deref()).length).toBeLessThan(5);
  expect(retiredCalls).toBeLessThan(5000);
});

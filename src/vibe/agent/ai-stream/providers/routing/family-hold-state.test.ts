import { afterEach, expect, it } from "bun:test";
import { like } from "drizzle-orm";
import { db } from "next-vibe/database";

import { platformKv } from "../../../cortex/db";
import { ApiProvider } from "../../../models/models";
import { syncProviderFamilyHolds } from "./family-hold-state";
import {
  activeProviderFamilyHold,
  clearRouteStalls,
  PROVIDER_HOLD_EPISODE_MS,
  recordProviderFamilyHold,
} from "./route-stall-breaker";

const FAMILY = "hold-share-test";
const model = `${FAMILY}/model-a`;
const refusal = {
  status: 403,
  statusText: "Forbidden",
  body: '{"error":{"code":"account_temporarily_restricted"}}',
  contentType: "application/json",
};
const rows = (): Promise<{ key: string }[]> =>
  db
    .select({ key: platformKv.key })
    .from(platformKv)
    .where(like(platformKv.key, `provider-family-hold:%${FAMILY}%`));

afterEach(async () => {
  clearRouteStalls();
  await db
    .delete(platformKv)
    .where(like(platformKv.key, `provider-family-hold:%${FAMILY}%`));
});

it("keeps a provider's pause for a process that starts later", async () => {
  const now = Date.now();
  const until = now + 18 * 60 * 60_000;
  recordProviderFamilyHold(
    ApiProvider.NANO_GPT,
    model,
    { until, familyLabel: "Test models", refusal },
    now,
  );
  await syncProviderFamilyHolds(now);

  clearRouteStalls(); // A new process knows nothing.
  expect(activeProviderFamilyHold(ApiProvider.NANO_GPT, model, now)).toBe(
    undefined,
  );
  await syncProviderFamilyHolds(now);
  expect(
    activeProviderFamilyHold(
      ApiProvider.NANO_GPT,
      `${FAMILY}/model-b`,
      now,
    ),
  ).toMatchObject({ until, familyLabel: "Test models", refusal });
  // The pause is one episode, however many processes meet it.
  const again = recordProviderFamilyHold(
    ApiProvider.NANO_GPT,
    model,
    { until, familyLabel: null, refusal },
    now + 1,
  );
  expect(again.opened).toBe(false);
});

it("shares a hold on one model or one end user as just that", async () => {
  const now = Date.now();
  const until = now + 60_000;
  recordProviderFamilyHold(
    ApiProvider.AIMLAPI,
    model,
    { until, familyLabel: null, modelOnly: true, refusal },
    now,
  );
  recordProviderFamilyHold(
    ApiProvider.NANO_GPT,
    model,
    { until, familyLabel: null, endUserId: "person-a", refusal },
    now,
  );
  await syncProviderFamilyHolds(now);
  clearRouteStalls();
  await syncProviderFamilyHolds(now);

  const held = (provider: ApiProvider, id: string, person?: string): boolean =>
    activeProviderFamilyHold(provider, id, now, person) !== undefined;
  expect(held(ApiProvider.AIMLAPI, model)).toBe(true);
  expect(held(ApiProvider.AIMLAPI, `${FAMILY}/model-b`)).toBe(false);
  expect(held(ApiProvider.NANO_GPT, model, "person-a")).toBe(true);
  expect(held(ApiProvider.NANO_GPT, model, "person-b")).toBe(false);
});

it("forgets a hold when its episode is over", async () => {
  const now = Date.now();
  recordProviderFamilyHold(
    ApiProvider.NANO_GPT,
    model,
    { until: now + 60_000, familyLabel: null, refusal },
    now,
  );
  await syncProviderFamilyHolds(now);
  expect(await rows()).toHaveLength(1);
  await syncProviderFamilyHolds(now + 60_000 + PROVIDER_HOLD_EPISODE_MS);
  expect(await rows()).toHaveLength(0);
});

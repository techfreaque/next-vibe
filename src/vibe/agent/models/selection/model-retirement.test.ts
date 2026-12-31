import { expect, it } from "bun:test";

import {
  ChatModelId,
  chatModelOptionsPool,
  isRetiredChatModel,
} from "../../ai-stream/models";
import {
  type AgentEnvAvailability,
  envAvailability,
} from "../../availability/env-availability";
import { isApiProviderAvailable } from "../models";
import { isChatModelGone } from "./model-retirement";

const everyProvider: AgentEnvAvailability = {
  ...envAvailability,
  unbottledForce: false,
  gabPlanRoutes: true,
  openRouter: true,
  nanoGPT: true,
  aimlApi: true,
};

const [routed] = Object.values(ChatModelId).flatMap((id) => {
  const routes = chatModelOptionsPool.filter(
    (route) =>
      route.id === id &&
      !route.adminOnly &&
      isApiProviderAvailable(route.apiProvider, everyProvider),
  );
  return routes.length > 1 && !isRetiredChatModel(id) ? [{ id, routes }] : [];
});

function withEnded(count: number): AgentEnvAvailability {
  return {
    ...everyProvider,
    endedRoutes: (routed?.routes ?? [])
      .slice(0, count)
      .map(({ apiProvider, providerModel }) => ({
        apiProvider,
        providerModel,
        code: "free_tier_ended",
      })),
  };
}

it("counts a model as gone only when its last configured route ended", () => {
  if (!routed) {
    expect.unreachable("No model with two routes in the catalog");
  }
  expect(isChatModelGone(routed.id, everyProvider)).toBe(false);
  expect(isChatModelGone(routed.id, withEnded(1))).toBe(false);
  expect(isChatModelGone(routed.id, withEnded(routed.routes.length))).toBe(
    true,
  );
});

it("counts a retired model as gone whatever its routes say, and an unknown id never", () => {
  const retired = Object.values(ChatModelId).filter(isRetiredChatModel);
  expect(retired.every((id) => isChatModelGone(id, everyProvider))).toBe(true);
  expect(isChatModelGone("a-model-of-the-installation", everyProvider)).toBe(
    false,
  );
});

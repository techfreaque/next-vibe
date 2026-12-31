import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditRepository } from "@/credits/repository";

import { upstreamCostToCredits } from "../../../models/models";
import { ChatModelId, getChatModelById } from "../../models";
import type { StreamLoopState } from "../loop/state";
import { TurnCreditHolds } from "./credit-holds";
import * as routeCharges from "./route-charges";

afterEach(() => mock.restore());

it("frees the balance for a paid tool once the provider named its cost (Atlas 2027-01-01: a 0.88 search refused with 14 credits)", async () => {
  const model = getChatModelById(ChatModelId.KIMI_K3);
  spyOn(routeCharges, "accruedModelCreditsForTask").mockReturnValue(0);
  spyOn(CreditRepository, "reserveModelRequest").mockResolvedValue(
    success({ holdId: "hold", granted: 40, available: 40, spendable: 40, reserved: 0 }),
  );
  const shrink = spyOn(CreditRepository, "shrinkCreditHold").mockResolvedValue(undefined);
  spyOn(CreditRepository, "releaseCreditHolds").mockResolvedValue(undefined);
  const heldFor = async (costUsd: number | null): Promise<number> => {
    shrink.mockClear();
    const holds = new TurnCreditHolds({
      p: {
        ctx: { dbWriter: { creditHoldIds: [], engine: { recordedRunId: null }, deps: {} } },
        modelConfig: model,
        model: model.id,
        modelCost: 4,
        user: { isPublic: true, leadId: "lead", roles: [UserPermissionRole.PUBLIC] },
        locale: "en-GLOBAL",
        logger: createEndpointLogger(false, "en-GLOBAL"),
      },
    } as never as StreamLoopState);
    await holds.reserve({ inputTokens: 13_000, expectedCredits: 4, remainingCredits: 40, budgetModel: model });
    await holds.toolPhaseStarted({ inputTokens: 13_000, outputTokens: 200, outputChars: 600, costUsd });
    const held = shrink.mock.calls[0]?.[1] ?? 40;
    await holds.releaseAll();
    return held;
  };
  const cost = 0.00338;
  expect(await heldFor(cost)).toBeCloseTo(upstreamCostToCredits(cost, model), 4);
  expect(await heldFor(cost)).toBeLessThan(2);
  // Without a cost the dearest host counts.
  expect(await heldFor(null)).toBeGreaterThan(8);
});

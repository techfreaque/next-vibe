import { describe, expect, it, mock } from "bun:test";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

let running = 0;
let peak = 0;
const order: string[] = [];

async function tracked<T>(
  name: string,
  data: T,
): Promise<ResponseType<T>> {
  running++;
  peak = Math.max(peak, running);
  order.push(name);
  await new Promise<void>((resolve) => {
    setTimeout(resolve, 5);
  });
  running--;
  return success(data);
}

void mock.module("@/leads/analytics/overview", () => ({
  getAcquisitionOverview: () => tracked("acquisition", {}),
}));
void mock.module("@/referral/analytics/overview", () => ({
  getReferralOverview: () => tracked("referral", {}),
}));
void mock.module("@/payment/analytics/overview", () => ({
  getMoneyOverview: () => tracked("money", {}),
}));
void mock.module("next-vibe/logger/error-monitor/overview", () => ({
  getOpsOverview: () => tracked("ops", {}),
}));

describe("business overview", () => {
  it("loads its sections one at a time so the request pool stays free", async () => {
    const { BusinessOverviewRepository } = await import("./repository");
    const { GET } = (await import("./definition")).default;
    const { scopedTranslation } = await import("./i18n");
    const { t } = scopedTranslation.scopedT("en-GLOBAL");
    const result = await BusinessOverviewRepository.getOverview(
      GET.requestSchema.parse(GET.examples.requests?.default),
      createEndpointLogger(false, "en-GLOBAL"),
      t,
      "en-GLOBAL",
    );
    expect(result.success).toBe(true);
    expect(order).toEqual(["acquisition", "referral", "money", "ops"]);
    expect(peak).toBe(1);
  });
});

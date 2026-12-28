import { describe, expect, it } from "vitest";

import { ProductIds } from "@/products/repository-client";
import { safeCallbackPath } from "@/user/public/login/callback-url";

import { BillingInterval } from "./enum";
import {
  planOfferAuthHref,
  planOfferPath,
  readPlanOffer,
} from "./plan-offer-link";

const locale = "de-DE";
const offer = {
  productId: ProductIds.SUBSCRIPTION_PRO,
  interval: BillingInterval.YEARLY,
} as const;

describe("plan offer link", () => {
  it("brings a guest back to the chosen plan and interval", () => {
    for (const page of ["login", "signup"] as const) {
      const href = new URL(
        planOfferAuthHref(locale, page, offer),
        "https://example.com",
      );
      expect(href.pathname).toBe(`/de-DE/user/${page}`);
      const back = safeCallbackPath(href.searchParams.get("callbackUrl"));
      expect(back).toBe(planOfferPath(locale, offer));
      const restored = readPlanOffer(
        new URL(back ?? "", "https://example.com").searchParams,
        locale,
      );
      expect(restored?.tier.productId).toBe(offer.productId);
      expect(restored?.interval).toBe(offer.interval);
    }
  });

  it("ignores unknown plans and defaults to monthly", () => {
    expect(readPlanOffer(new URLSearchParams("offer=free"), locale)).toBeNull();
    expect(readPlanOffer(new URLSearchParams(), locale)).toBeNull();
    expect(
      readPlanOffer(
        new URLSearchParams({ offer: offer.productId, interval: "week" }),
        locale,
      )?.interval,
    ).toBe(BillingInterval.MONTHLY);
  });
});

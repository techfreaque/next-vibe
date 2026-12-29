import { describe, expect, it } from "vitest";

import { whopPaymentSchema } from "../api";
import { hasWallets } from "./wallet-domain";
import { acceptsReturnUrl, cardFormUrl, paidReturnUrl } from "./urls";

describe("checkout on our own page", () => {
  it("waits until Apple has verified exactly our domain", () => {
    const ready = { apple_pay: { state: "ready" } };
    expect(hasWallets([], "example.com")).toBe(false);
    expect(
      hasWallets([{ domain: "shop.example.com", ...ready }], "example.com"),
    ).toBe(false);
    expect(
      hasWallets(
        [{ domain: "example.com", apple_pay: { state: "pending" } }],
        "example.com",
      ),
    ).toBe(false);
    expect(
      hasWallets([{ domain: "example.com", apple_pay: null }], "example.com"),
    ).toBe(false);
    expect(hasWallets([{ domain: "example.com", ...ready }], "example.com")).toBe(
      true,
    );
  });

  it("opens on the site that the buyer returns to", () => {
    expect(
      cardFormUrl(
        "https://example.com/de-DE/subscription/overview?payment=success",
        "de-DE",
        "ch_test",
      ),
    ).toBe("https://example.com/de-DE/checkout/ch_test");
  });

  it("comes back with Whop's payment and status next to our own fields", () => {
    const url = new URL(
      paidReturnUrl(
        "https://example.com/en-US/subscription/overview?payment=success&type=credits",
        "pay_test",
        "succeeded",
      ),
    );
    expect(url.searchParams.getAll("payment")).toEqual(["success", "pay_test"]);
    expect(url.searchParams.get("status")).toBe("succeeded");
    expect(url.searchParams.get("type")).toBe("credits");
  });

  it("takes only return addresses that Whop accepts", () => {
    expect(acceptsReturnUrl("https://example.com/en-US")).toBe(true);
    expect(acceptsReturnUrl("http://localhost:3000/en-US")).toBe(true);
    expect(acceptsReturnUrl("http://192.168.1.5:3000/en-US")).toBe(false);
  });

  it("finds the checkout of a payment made on our page", () => {
    const own = { id: "pay_1", metadata: { whopCheckoutId: "ch_own" } };
    expect(whopPaymentSchema.parse(own).checkout_configuration_id).toBe(
      "ch_own",
    );
    expect(
      whopPaymentSchema.parse({ ...own, checkout_configuration_id: "ch_whop" })
        .checkout_configuration_id,
    ).toBe("ch_whop");
    expect(
      whopPaymentSchema.parse({ id: "pay_2" }).checkout_configuration_id,
    ).toBeNull();
  });
});

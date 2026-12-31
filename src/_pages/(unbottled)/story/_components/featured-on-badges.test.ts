import { expect, it } from "bun:test";

import { FEATURED_ON_BADGES } from "./featured-on-badges";

it("serves the Monero Friendly badge without contacting its listing host", async () => {
  const badge = FEATURED_ON_BADGES.find(({ slug }) => slug === "monerofriendly");

  expect(badge).toMatchObject({
    href: "https://monerofriendly.com/business/unbottled-ai",
    img: "/images/badges/monerofriendly.svg",
  });
  const image = Bun.file(
    new URL("../../../../../public/images/badges/monerofriendly.svg", import.meta.url),
  );
  expect(await image.text()).toContain("<svg");
});

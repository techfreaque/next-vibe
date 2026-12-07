import { expect, it } from "bun:test";
import { renderToString } from "react-dom/server";

import { Link } from "./link";

// next/link renders in-page anchors as-is; the router would turn "#id" into
// "/page/#id", which navigates instead of scrolling.
it("keeps in-page anchors as plain #id links, like next/link", () => {
  const html = renderToString(
    <Link href="#leaderboard" className="cta" title="Leaderboard">
      See the leaderboard
    </Link>,
  );
  expect(html).toContain('href="#leaderboard"');
  expect(html).toContain('class="cta"');
  expect(html).toContain('title="Leaderboard"');
  expect(html).toContain("See the leaderboard");
});

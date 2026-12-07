import { expect, it } from "bun:test";
import { renderToString } from "react-dom/server";

import { Image } from "./image";

// The Next build renders next/image; these attributes are what it emits, so
// below-the-fold images (footer badges) load lazily in both builds.
it("renders a lazy, async-decoded img like next/image", () => {
  const html = renderToString(
    <Image src="/images/logo.png" alt="Logo" width={32} height={32} />,
  );
  expect(html).toContain('loading="lazy"');
  expect(html).toContain('decoding="async"');
  expect(html).toContain('data-nimg="1"');
  expect(html).toContain('width="32"');
  expect(html).toContain("color:transparent");
});

it("covers its positioned parent with fill, like next/image", () => {
  const html = renderToString(
    <Image src="/images/cover.png" alt="Cover" width={640} height={360} fill />,
  );
  expect(html).toContain('data-nimg="fill"');
  expect(html).toContain("position:absolute");
  expect(html).toContain("height:100%");
  expect(html).toContain("width:100%");
  expect(html).not.toContain('width="640"');
});

it("keeps caller styles on top of the defaults", () => {
  const html = renderToString(
    <Image src="/a.png" alt="A" style={{ objectFit: "cover" }} fill />,
  );
  expect(html).toContain("object-fit:cover");
  expect(html).toContain("position:absolute");
});

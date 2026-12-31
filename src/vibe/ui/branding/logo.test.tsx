import { afterAll, expect, mock, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import * as pages from "@/generated/site/pages";

const original = { ...pages };

afterAll(() => {
  void mock.module("@/generated/site/pages", () => original);
});

async function render(site: typeof pages.SITE): Promise<string> {
  await mock.module("@/generated/site/pages", () => ({
    ...original,
    SITE: site,
  }));
  const { Logo } = await import("./logo");
  return renderToStaticMarkup(<Logo locale="en-US" disabled />);
}

test("a site shows its own name and mark, and only the name without a mark", async () => {
  const other = { id: "other", name: "Other", domain: "other.example" };
  const plain = await render(other);
  expect(plain).toContain("Other");
  expect(plain).not.toContain("<img");
  expect(plain).not.toContain("unbottled");

  const image = { src: "/mark.svg", inline: "data:image/svg+xml;base64,AA==" };
  const marked = await render({
    ...other,
    logo: { light: image, dark: image },
  });
  expect(marked).toContain(image.inline);
  expect(marked).not.toContain("unbottled");
});

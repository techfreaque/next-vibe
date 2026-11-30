import { expect, test } from "bun:test";

test("only Save can submit the graph editor form", async () => {
  const source = await Bun.file(new URL("./widget.tsx", import.meta.url)).text();
  // Require an explicit type on every editor button. On the web, the shared
  // Button renders an HTML button, whose default inside a form is "submit".
  const buttons = [...source.matchAll(/<(?:Button|button)\b/g)];
  const typedButtons = [
    ...source.matchAll(/<(?:Button|button)\s+type="(button|submit)"/g),
  ];
  expect(typedButtons).toHaveLength(buttons.length);
  expect(typedButtons.filter(([, type]) => type === "submit")).toHaveLength(1);
  expect(source).toMatch(/<Button\s+type="submit"[^>]*onClick=\{syncFormValues\}/);
});

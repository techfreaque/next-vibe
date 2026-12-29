import { expect, it } from "bun:test";

import definitions from "./definition";

it("keeps history from an older origin readable without offering deletion", () => {
  const { examples, responseSchema } = definitions.GET;
  const example = examples.responses?.default;
  const item = example?.items[0];
  if (!example || !item) {
    expect(item).toBeDefined();
    return;
  }
  const { deletable, ...olderItem } = item;

  expect(
    responseSchema.safeParse({ ...example, items: [olderItem] }),
  ).toMatchObject({
    success: true,
    data: { items: [{ id: item.id, deletable: false }] },
  });
  expect(
    responseSchema.safeParse({ ...example, items: [item] }),
  ).toMatchObject({
    success: true,
    data: { items: [{ id: item.id, deletable }] },
  });
  expect(
    responseSchema.safeParse({
      ...example,
      items: [{ ...item, deletable: "false" }],
    }).success,
  ).toBe(false);
});

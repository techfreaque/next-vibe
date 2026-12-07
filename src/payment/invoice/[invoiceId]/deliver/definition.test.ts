import { expect, test } from "bun:test";

import delivery from "./definition";

test("both delivery pickers resolve the invoice list and accept the same invoice ID", async () => {
  const { default: invoiceList } = await import("../../list/definition");
  const path = { invoiceId: "456e7890-e89b-42d3-a456-426614174000" };

  for (const endpoint of [delivery.GET, delivery.POST]) {
    const picker = endpoint.fields.children.invoiceId;
    expect(await picker.listEndpoint()).toBe(invoiceList.GET);
    expect(picker.labelField).toBe("invoiceSequenceNumber");
    expect(endpoint.requestUrlPathParamsSchema.parse(path)).toEqual(path);
    expect(endpoint.requestUrlPathParamsSchema.safeParse({}).success).toBe(false);
  }
  expect(invoiceList.GET.ui?.view?.activity?.path.join("/")).toBe(
    delivery.GET.path.join("/"),
  );
});

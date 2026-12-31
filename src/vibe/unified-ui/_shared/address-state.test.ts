import { describe, expect, test } from "bun:test";

import { readEndpointSearchParams } from "../../help-tool/shell/initial-state";
import {
  isSamePageAddress,
  readAddressState,
  withAddressState,
} from "./address-state";

describe("view state in the address", () => {
  const page = new URLSearchParams("arg.companyId=1&app=bank");

  test("is written, read and taken out again", () => {
    const opened = withAddressState(page, { tab: "credits" });
    expect(readAddressState(opened, "tab")).toBe("credits");
    expect(withAddressState(opened, { tab: undefined }).toString()).toBe(
      page.toString(),
    );
  });

  test("is never an argument of the endpoint", () => {
    const opened = withAddressState(page, { tab: "credits" });
    expect(readEndpointSearchParams(opened)).toEqual({ companyId: "1" });
  });

  test("does not make another page", () => {
    const opened = withAddressState(page, { tab: "credits" });
    expect(isSamePageAddress(page, opened)).toBe(true);
    expect(
      isSamePageAddress(page, new URLSearchParams("arg.companyId=2&app=bank")),
    ).toBe(false);
  });
});

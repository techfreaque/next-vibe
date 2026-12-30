import { expect, test } from "bun:test";

import {
  clearLegacyLibraryLink,
  copyCatalogSearchParams,
  parseLegacyLibraryLink,
  parseToolsInitialState,
  parseToolsPageState,
  parseToolsShellState,
  readEndpointSearchParams,
  toolAliasFromPathname,
  withEndpointSearchParams,
} from "next-vibe/help-tool/shell/initial-state";

import type { JwtPrivatePayloadType } from "../../identity/auth/types";
import { UserPermissionRole } from "../../identity/roles/enum";

test("reads shell and legacy catalog state alongside explicitly bound endpoint arguments", () => {
  const search = new URLSearchParams({
    shell: "library",
    job: "close-month",
    jobView: "coa-profit-loss",
    lens: "accountant",
    palette: "1",
    paletteQuery: "profit",
    catalogCompanyId: "ignored-url-company",
    view: UserPermissionRole.CUSTOMER,
    cat: "accounting",
    sub: "Ledger",
    catalog: "all",
    q: "legacy filter",
    from: "2026-01-01",
    "arg.from": "2026-02-01",
    "arg.shell": "explicit form value",
  });

  expect(parseToolsShellState(search)).toEqual({
    mode: "legacy",
    paletteOpen: true,
    paletteQuery: "profit",
    catalogCompanyId: "ignored-url-company",
  });
  expect(parseToolsInitialState(search)).toMatchObject({
    category: "accounting",
    subCategory: "Ledger",
    query: "legacy filter",
    viewAsRole: UserPermissionRole.CUSTOMER,
  });
  expect(readEndpointSearchParams(search)).toEqual({
    from: "2026-02-01",
    shell: "explicit form value",
  });
  expect(parseToolsInitialState(search, false).viewAsRole).toBeUndefined();
  expect(
    parseToolsInitialState(search, false).catalogCompanyId,
  ).toBeUndefined();
});

test("binds a result destination while preserving the previous open palette entry", () => {
  const previous = new URLSearchParams(
    "shell=library&job=close-month&jobView=coa-profit-loss&lens=accountant&palette=1&paletteQuery=profit&arg.companyId=old-company",
  );
  const args = {
    companyId: "selected-company",
    from: "2026-12-01",
  };
  const destination = withEndpointSearchParams(previous, args, true);

  expect(parseToolsShellState(previous).paletteQuery).toBe("profit");
  expect(
    parseToolsShellState(withEndpointSearchParams(previous, args)).paletteQuery,
  ).toBe("profit");
  expect(parseToolsShellState(destination)).toEqual({
    mode: "today",
    paletteOpen: false,
    paletteQuery: "",
  });
  expect(parseLegacyLibraryLink(destination)).toEqual({
    job: "close-month",
    tool: "coa-profit-loss",
  });
  expect(readEndpointSearchParams(destination)).toEqual({
    companyId: "selected-company",
    from: "2026-12-01",
  });
  expect(copyCatalogSearchParams(previous).has("arg.companyId")).toBe(false);
});

test("uses a catalog company from the URL only for confirmed local membership", () => {
  const admin: JwtPrivatePayloadType = {
    id: "00000000-0000-4000-8000-000000000001",
    leadId: "00000000-0000-4000-8000-000000000002",
    isPublic: false,
    roles: [UserPermissionRole.ADMIN],
  };
  const companies = [{ id: "preferred" }, { id: "shop" }];
  const scope = (query: string): string | undefined =>
    parseToolsPageState(
      new URLSearchParams(query),
      admin,
      undefined,
      "preferred",
      companies,
    ).catalogCompanyId;

  expect(scope("catalogCompanyId=shop")).toBe("shop");
  expect(scope("catalogCompanyId=foreign")).toBe("preferred");
  expect(scope("arg.companyId=shop")).toBe("preferred");
  expect(scope("")).toBe("preferred");
  expect(scope("catalogCompanyId=shop&inst=peer")).toBeUndefined();
  expect(
    scope(`catalogCompanyId=shop&view=${UserPermissionRole.CUSTOMER}`),
  ).toBeUndefined();
});

test("retired Library links resolve to the launcher, the job's app or the job view's tool", () => {
  const retired = new URLSearchParams(
    "shell=library&job=constructor&jobView=payment-processor:failed&lens=customer&paletteQuery=ignored",
  );
  expect(parseToolsShellState(retired)).toEqual({
    mode: "today",
    paletteOpen: false,
    paletteQuery: "",
  });
  expect(parseLegacyLibraryLink(retired)).toEqual({
    job: undefined,
    tool: "payment-processor",
  });
  expect(
    parseLegacyLibraryLink(new URLSearchParams("job=close-month")),
  ).toEqual({ job: "close-month", tool: undefined });
  for (const search of ["shell=library", "shell=today", "jobView="]) {
    expect(parseLegacyLibraryLink(new URLSearchParams(search))).toEqual({
      job: undefined,
      tool: undefined,
    });
  }
  for (const search of ["", "shell=you", "shell=menu", "cat=accounting"]) {
    expect(parseLegacyLibraryLink(new URLSearchParams(search))).toBeUndefined();
  }
  const cleaned = new URLSearchParams(
    "shell=library&job=close-month&jobView=coa-profit-loss&palette=1&arg.from=2026-01-01",
  );
  clearLegacyLibraryLink(cleaned);
  expect(cleaned.toString()).toBe("palette=1&arg.from=2026-01-01");
  const you = new URLSearchParams("shell=you&job=grow");
  clearLegacyLibraryLink(you);
  expect(you.toString()).toBe("shell=you");

  expect(toolAliasFromPathname("/en-US/tools/coa-profit-loss")).toBe(
    "coa-profit-loss",
  );
  expect(toolAliasFromPathname("/en-US/tools/api-keys/%5Bid%5D/DELETE/")).toBe(
    "api-keys/[id]/DELETE",
  );
});

test("defaults to the launcher and restores You and previous catalog routes", () => {
  expect(parseToolsShellState(new URLSearchParams()).mode).toBe("today");
  expect(
    parseToolsShellState(new URLSearchParams("palette=1&paletteQuery=users"))
      .mode,
  ).toBe("today");
  for (const search of [
    "shell=today",
    "shell=library",
    "job=operations",
    "shell=library&job=operations&lens=accountant",
    "lens=accountant",
    "sf=webPinned",
  ]) {
    expect(parseToolsShellState(new URLSearchParams(search)).mode).toBe(
      "today",
    );
  }
  for (const search of [
    "cat=accounting&sub=Ledger",
    "catalog=all&sf=webPinned",
    "q=invoices",
    "inst=peer",
    "sf=hidden",
  ]) {
    expect(parseToolsShellState(new URLSearchParams(search)).mode).toBe(
      "legacy",
    );
  }
  expect(
    parseToolsShellState(new URLSearchParams("inst=peer"), false).mode,
  ).toBe("today");
  for (const search of ["shell=you", "shell=menu"]) {
    expect(parseToolsShellState(new URLSearchParams(search)).mode).toBe("you");
  }
});

test("opts genuine customer Today reads into the local plan snapshot", () => {
  const customer: JwtPrivatePayloadType = {
    id: "00000000-0000-4000-8000-000000000001",
    leadId: "00000000-0000-4000-8000-000000000002",
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  };
  expect(
    parseToolsPageState(new URLSearchParams(), customer).includeAccountPlan,
  ).toBe(true);
  expect(
    parseToolsPageState(new URLSearchParams("shell=library"), customer)
      .includeAccountPlan,
  ).toBe(true);
  for (const search of ["shell=you", "q=receipts"]) {
    expect(
      parseToolsPageState(new URLSearchParams(search), customer)
        .includeAccountPlan,
    ).toBeUndefined();
  }
  expect(
    parseToolsPageState(new URLSearchParams(), customer, "user-me")
      .includeAccountPlan,
  ).toBeUndefined();
  expect(
    parseToolsPageState(
      new URLSearchParams({ view: UserPermissionRole.CUSTOMER }),
      {
        ...customer,
        roles: [...customer.roles, UserPermissionRole.ADMIN],
      },
    ).includeAccountPlan,
  ).toBeUndefined();
});

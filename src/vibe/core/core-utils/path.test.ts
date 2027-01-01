import { describe, expect, it } from "bun:test";

import { Methods } from "../definition/enums";
import {
  getCanonicalMethodRouteHint,
  getGluedSuffixAliasHint,
  getReadAliasHint,
  readableToolNames,
} from "./path";

describe("readableToolNames", () => {
  it("names a tool without an alias by its path", () => {
    const names = readableToolNames([
      {
        path: ["purchasing", "vendor", "[vendorId]", "update"],
        method: Methods.PATCH,
      },
      {
        path: ["purchasing", "vendor", "[vendorId]", "get"],
        method: Methods.GET,
        aliases: ["purchasing-vendor-get"],
      },
    ]);
    expect([...names]).toEqual([
      ["purchasing_vendor_vendorId_update_PATCH", "purchasing-vendor-update"],
    ]);
  });

  it("gives no name that is taken, fits two tools or hides a record", () => {
    const names = readableToolNames([
      { path: ["payment"], method: Methods.GET },
      { path: ["payment"], method: Methods.POST },
      { path: ["ssh", "users", "[username]"], method: Methods.DELETE },
      { path: ["chat", "threads"], method: Methods.POST },
      { path: ["chat", "threads", "[threadId]"], method: Methods.GET },
      { path: ["tax", "report"], method: Methods.GET },
      { path: ["figures"], method: Methods.GET, aliases: ["tax-report"] },
    ]);
    expect([...names]).toEqual([]);
  });
});

describe("getReadAliasHint", () => {
  it("suggests the published API unlock read alias", () => {
    expect(getReadAliasHint("api-unlock-status")).toBe("api-unlock");
  });

  it("suggests the published read alias when a caller appends -get", () => {
    expect(getReadAliasHint("support-ticket-admin-get")).toBe(
      "support-ticket-admin",
    );
    expect(getReadAliasHint("support-ticket-admin-update-get")).toBeNull();
  });

  it("only maps an appended -list suffix to a registered list endpoint", () => {
    expect(getReadAliasHint("projects-tasks-list")).toBe("projects-tasks");
    expect(getReadAliasHint("projects-task-list")).toBeNull();
    expect(getReadAliasHint("support-ticket-admin-list")).toBeNull();
  });

  it("preserves the meaning of registered and write-only names", () => {
    expect(getReadAliasHint("api-unlock")).toBeNull();
    expect(getReadAliasHint("api-unlock-submit-status")).toBeNull();
    expect(getReadAliasHint("constructor-status")).toBeNull();
  });
});

describe("getCanonicalMethodRouteHint", () => {
  it("finds the registered method for an alias with an appended verb", () => {
    expect(getCanonicalMethodRouteHint("credits-public-cap_POST")).toBe(
      "credits_public-cap_POST",
    );
  });

  it("leaves registered names and unknown methods without a hint", () => {
    for (const name of [
      "credits_public-cap_POST",
      "credits-public-cap",
      "credits-public-cap_DELETE",
      "constructor_POST",
    ]) {
      expect(getCanonicalMethodRouteHint(name)).toBeNull();
    }
  });
});

describe("getGluedSuffixAliasHint", () => {
  it("names the registered alias a name starts with when text is glued on", () => {
    expect(
      getGluedSuffixAliasHint("support-ticket-admin-updateasconst"),
    ).toBe("support-ticket-admin-update");
  });

  it("leaves registered names and dash or underscore tails without a hint", () => {
    for (const name of [
      "support-ticket-admin-update",
      "support-ticket-admin-update-x",
      "support-ticket-admin_x",
      "projects-tasks-create",
      "projects-tasks_POST",
      "zzz-not-a-tool",
    ]) {
      expect(getGluedSuffixAliasHint(name)).toBeNull();
    }
  });
});

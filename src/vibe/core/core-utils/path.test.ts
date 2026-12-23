import { describe, expect, it } from "bun:test";

import {
  getCanonicalMethodRouteHint,
  getGluedSuffixAliasHint,
  getReadAliasHint,
} from "./path";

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

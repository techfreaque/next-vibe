import { describe, expect, it } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { DefaultFolderId } from "../../../../core/execution-context";
import { ApiProvider } from "../../../models/models";
import { ChatModelId } from "../../models";
import { scopedTranslation } from "../../stream/i18n";
import { hostContentRefusalMessage } from "./route-refusal-failover";

const { t } = scopedTranslation.scopedT(defaultLocale);
const servingRoute = {
  id: ChatModelId.CLAUDE_SONNET_5_5,
  apiProvider: ApiProvider.AIMLAPI,
};

const admin = {
  id: "00000000-0000-4000-8000-000000000001",
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: false as const,
  roles: [UserPermissionRole.ADMIN],
};
const account = { ...admin, roles: [UserPermissionRole.CUSTOMER] };
const guest = {
  leadId: "00000000-0000-4000-8000-000000000002",
  isPublic: true as const,
  roles: [UserPermissionRole.PUBLIC],
};

function message(
  user: Parameters<typeof hostContentRefusalMessage>[3]["user"],
  uncharged: boolean,
  rootFolderId = DefaultFolderId.PRIVATE,
): string {
  return String(
    hostContentRefusalMessage(t, servingRoute, uncharged, {
      user,
      rootFolderId,
      locale: defaultLocale,
    }),
  );
}

describe("hostContentRefusalMessage", () => {
  const refusal =
    "AI/ML API, the provider running Claude Sonnet 5.5, refused this request under its content policy.";
  const plain =
    "The provider running Claude Sonnet 5.5 refused this request under its content policy.";

  it("names the provider to an admin and confirms a zero debit", () => {
    expect(message(admin, true)).toBe(
      `${refusal} You weren’t charged for this turn.`,
    );
  });

  it("reports the refusal when a zero debit cannot be confirmed", () => {
    expect(message(admin, false)).toBe(refusal);
  });

  it("names no provider to accounts, guests or readers of a public thread", () => {
    for (const text of [
      message(account, false),
      message(guest, false),
      message(admin, false, DefaultFolderId.PUBLIC),
    ]) {
      expect(text).toBe(`${plain} Pick another model to continue.`);
    }
    expect(message(account, true)).toContain("You weren’t charged");
  });
});

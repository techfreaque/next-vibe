/**
 * Who may start the backfill. What it adds is tested in search-rows.integration.test.ts;
 * a full run reads every account of the database and pays for embeddings.
 */

import "server-only";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import type {
  JwtPayloadType,
  JwtPrivatePayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import { beforeAll, describe, expect, it } from "vitest";

import backfillEndpoint from "./backfill/definition";
import { CortexBackfillAction } from "./backfill/enum";

let user: JwtPrivatePayloadType;
let publicUser: JwtPayloadType;

describe("Cortex Embedding Backfill E2E", () => {
  beforeAll(async () => {
    user = await resolveTestAdminUser();
    // A public (unauthenticated) caller sharing the admin's leadId, used to
    // assert the admin-only authorization contract.
    publicUser = {
      isPublic: true,
      leadId: user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
  });

  it("rejects a public (non-admin) caller", async () => {
    const res = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: backfillEndpoint.POST,
      data: {
        action: CortexBackfillAction.STATUS,
        maxCostUsd: 0,
        force: false,
      },
      user: publicUser,
    });

    expect(res.success, "public backfill must be rejected").toBe(false);
    if (res.success) {
      return;
    }
    // Admin-only endpoints reject unauthenticated callers with an
    // unauthorized/forbidden error.
    const code = res.errorType?.errorCode;
    expect(
      code === ErrorResponseTypes.UNAUTHORIZED.errorCode ||
        code === ErrorResponseTypes.FORBIDDEN.errorCode,
    ).toBe(true);
  });
});

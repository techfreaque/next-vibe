import { describe, expect, it, mock } from "bun:test";
import { DrizzleQueryError } from "drizzle-orm";

import { defaultLocale } from "../../core/i18n/core/config";
import { createEndpointLogger } from "../../logger/server";
import type { EndpointLogger } from "../../logger/types";
import { watchForAccessRevocation } from "./account-access";

describe("watchForAccessRevocation", () => {
  it("reports the database cause without the identity lookup's bound values", async () => {
    const userId = "11111111-1111-4111-8111-111111111111";
    const failure = new DrizzleQueryError(
      'select "is_banned" from "users" where "id" = $1',
      [userId],
      new Error("timeout exceeded when trying to connect"),
    );
    const reported = Promise.withResolvers<void>();
    const logger = createEndpointLogger(false, defaultLocale);
    const error = mock<EndpointLogger["error"]>(() => reported.resolve());
    const cancel = mock(() => undefined);
    const stop = watchForAccessRevocation(
      () => Promise.reject(failure),
      cancel,
      { ...logger, error },
    );
    try {
      await reported.promise;
      expect(error).toHaveBeenCalledWith(
        "Account access recheck failed",
        expect.objectContaining({
          driverFailure: "timeout exceeded when trying to connect",
        }),
      );
      expect(JSON.stringify(error.mock.calls)).not.toContain(userId);
      expect(cancel).not.toHaveBeenCalled();
    } finally {
      stop();
    }
  }, 8_000);
});

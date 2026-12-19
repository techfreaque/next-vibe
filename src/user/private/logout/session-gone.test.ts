import { describe, expect, it } from "bun:test";
import { fail } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";

import { scopedTranslation } from "./i18n";
import { isLogoutSessionGone, logoutFailureAction } from "./session-gone";

const { t } = scopedTranslation.scopedT("en-GLOBAL");
const message = t("errors.unauthorized.title");

describe("isLogoutSessionGone", () => {
  it("treats a not-signed-in answer as a completed logout", () => {
    for (const errorType of [
      ErrorResponseTypes.UNAUTHORIZED,
      ErrorResponseTypes.FORBIDDEN,
    ]) {
      expect(
        isLogoutSessionGone(
          fail({ message, errorType }),
        ),
      ).toBe(true);
    }
  });

  it("does not treat a lost or failed logout as completed", () => {
    for (const errorType of [
      ErrorResponseTypes.HTTP_ERROR,
      ErrorResponseTypes.INTERNAL_ERROR,
    ]) {
      expect(
        isLogoutSessionGone(
          fail({ message, errorType }),
        ),
      ).toBe(false);
    }
  });

  it("never completes a failed web logout: the session cookie still lives", () => {
    const lost = fail({ message, errorType: ErrorResponseTypes.HTTP_ERROR });
    const gone = fail({ message, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(logoutFailureAction(lost, false)).toBe("retry");
    expect(logoutFailureAction(lost, true)).toBe("queue-revoke");
    expect(logoutFailureAction(gone, false)).toBe("complete");
    expect(logoutFailureAction(gone, true)).toBe("complete");
  });
});

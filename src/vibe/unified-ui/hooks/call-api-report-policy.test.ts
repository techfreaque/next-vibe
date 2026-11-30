import { describe, expect, it } from "bun:test";

import { ErrorResponseTypes } from "../../core/route/response.schema";
import {
  callApiReportsFailure,
  serverLoggedPublicRefusal,
} from "./call-api-report-policy";

const unauthorized = ErrorResponseTypes.UNAUTHORIZED;

describe("client failure report policy", () => {
  it("leaves a logged-out caller's auth refusal to the form", () => {
    expect(callApiReportsFailure(unauthorized.errorKey, true)).toBe(false);
    expect(callApiReportsFailure(unauthorized.errorKey, false)).toBe(true);
  });

  it("treats an answered public login refusal as logged by the server", () => {
    expect(
      serverLoggedPublicRefusal({
        errorKey: unauthorized.errorKey,
        errorCode: 403,
        isPublicUser: true,
        publicRoleDenial: false,
        answeredWithRequestId: true,
      }),
    ).toBe(true);
  });

  it("keeps the client row when the server only logged at debug or never answered", () => {
    const base = {
      errorKey: unauthorized.errorKey,
      errorCode: 403,
      isPublicUser: true,
      publicRoleDenial: false,
      answeredWithRequestId: true,
    };
    // Role-gate denials are marked expected server side (debug only)
    expect(
      serverLoggedPublicRefusal({ ...base, publicRoleDenial: true }),
    ).toBe(false);
    // No request id: the server side of the call is unknown
    expect(
      serverLoggedPublicRefusal({ ...base, answeredWithRequestId: false }),
    ).toBe(false);
    // callApi reports a signed-in user's refusal itself
    expect(serverLoggedPublicRefusal({ ...base, isPublicUser: false })).toBe(
      false,
    );
    // Server failures stay client-reported errors
    expect(serverLoggedPublicRefusal({ ...base, errorCode: 500 })).toBe(false);
    // Other refusal classes are outside this rule
    expect(
      serverLoggedPublicRefusal({
        ...base,
        errorKey: ErrorResponseTypes.VALIDATION_ERROR.errorKey,
        errorCode: 400,
      }),
    ).toBe(false);
  });
});

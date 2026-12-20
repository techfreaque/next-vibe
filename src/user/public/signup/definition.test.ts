import { describe, expect, it } from "bun:test";

import { usesIdempotencyKey } from "next-vibe/core/route/idempotency/constants";

import loginEndpoints from "../login/definition";
import signupEndpoints from "./definition";
import { calculatePasswordStrength } from "./widget/calculate-password-strength";

describe("signup and login transport resend policy", () => {
  it("marks signup and login POST resendSafe without idempotency replay", () => {
    expect(signupEndpoints.POST.resendSafe).toBe(true);
    expect(usesIdempotencyKey(signupEndpoints.POST)).toBe(false);
    expect(loginEndpoints.POST.resendSafe).toBe(true);
    expect(usesIdempotencyKey(loginEndpoints.POST)).toBe(false);
  });
});

describe("signup form password confirmation", () => {
  const { POST } = signupEndpoints;
  const input = POST.examples.requests.default;

  it("accepts matching passwords", () => {
    expect(POST.formSchema.safeParse(input).success).toBe(true);
  });

  it("keeps the missing lowercase hint visible when the signup schema rejects a password", () => {
    const password = "EXAMPLE123!";
    const result = POST.formSchema.safeParse({
      ...input,
      password,
      confirmPassword: password,
    });
    expect(result.success).toBe(false);
    expect(calculatePasswordStrength(password).missing.lowercase).toBe(true);
    expect(calculatePasswordStrength(password).level).not.toBe("strong");
    expect(calculatePasswordStrength("Example123!").level).toBe("strong");
  });

  it("never rates a password the signup schema rejects above weak", () => {
    const accepts = (password: string): boolean =>
      POST.formSchema.safeParse({
        ...input,
        password,
        confirmPassword: password,
      }).success;
    for (const password of [
      "abcdefgh!!12",
      "ABCDEFGH!!12",
      "Abcdefghij!!",
      "Ab1!",
      "abcdefghijkl",
    ]) {
      expect(accepts(password)).toBe(false);
      const result = calculatePasswordStrength(password);
      expect(result.meetsRequirements).toBe(false);
      expect(result.level).toBe("weak");
      expect(result.widthPercentage).toBeLessThanOrEqual(40);
    }
    for (const password of ["Abcdefg1", "Abcdefghi1", "Abcdefghi1!"]) {
      expect(accepts(password)).toBe(true);
      const result = calculatePasswordStrength(password);
      expect(result.meetsRequirements).toBe(true);
      expect(result.level).not.toBe("weak");
    }
    expect(calculatePasswordStrength("Abcdefg1").level).toBe("fair");
    expect(calculatePasswordStrength("Abcdefghi1").level).toBe("good");
  });

  it("asks for an empty confirmation and identifies an incomplete repeat as a mismatch", () => {
    const messagesFor = (confirmPassword: string): string[] =>
      POST.formSchema.safeParse({ ...input, confirmPassword }).error?.issues
        .filter((issue) => issue.path[0] === "confirmPassword")
        .map((issue) => issue.message) ?? [];

    expect(messagesFor("")).toEqual(["fields.confirmPassword.validation.required"]);
    expect(messagesFor("Sec")).toEqual(["fields.confirmPassword.validation.mismatch"]);
    expect(POST.formSchema.safeParse({ ...input, password: "Sec", confirmPassword: "Sec" }).success)
      .toBe(false);
  });

  it("reports a mismatch on the confirmation field", () => {
    const result = POST.formSchema.safeParse({
      ...input,
      confirmPassword: "SecurePass",
    });
    expect(result.error?.issues).toContainEqual(
      expect.objectContaining({
        path: ["confirmPassword"],
        message: "fields.confirmPassword.validation.mismatch",
      }),
    );
  });
});

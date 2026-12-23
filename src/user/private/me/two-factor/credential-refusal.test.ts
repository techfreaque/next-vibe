/**
 * Verifies that expected user credential/code refusals in 2FA settings and
 * password settings are recorded as OperationalOutcome info events and marked
 * as reported HTTP refusals (instead of creating warn rows in error_logs),
 * while server-side TOTP decryption failures stay INTERNAL_ERROR + logger.error.
 */

import { eq } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { describe, expect, it, vi } from "vitest";

import { scopedTranslation as passwordScopedTranslation } from "../password/i18n";
import { PasswordUpdateRepository } from "../password/repository";
import { TwoFactorAction } from "./enum";
import { scopedTranslation as twoFactorScopedTranslation } from "./i18n";
import { TwoFactorRepository } from "./repository";
import { totpAt } from "./totp";

function spyLogger() {
  const logger = createEndpointLogger(false, defaultLocale);
  const info = vi.spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = vi.spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = vi.spyOn(logger, "error").mockImplementation(() => undefined);
  return { logger, info, warn, error };
}

describe("2FA and password settings credential refusal classification", () => {
  it("classifies wrong 2FA codes and passwords as operational outcomes and keeps decrypt failures as internal errors", async () => {
    TwoFactorRepository.resetThrottleForTests();
    const created = await createTestUser(
      `twofa-refusal-${Date.now()}@example.com`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    const t = twoFactorScopedTranslation.scopedT(defaultLocale).t;

    try {
      const setupLogger = createEndpointLogger(false, defaultLocale);
      const setup = await TwoFactorRepository.handle(
        user,
        { action: TwoFactorAction.SETUP },
        setupLogger,
        t,
      );
      expect(setup.success).toBe(true);
      if (!setup.success || !setup.data.secret) {
        return;
      }
      const secret = setup.data.secret;

      // 1. Invalid TOTP during ENABLE -> OperationalOutcome + reported HTTP refusal
      const enableSpy = spyLogger();
      const wrongEnable = await TwoFactorRepository.handle(
        user,
        { action: TwoFactorAction.ENABLE, code: "000000" },
        enableSpy.logger,
        t,
      );
      expect(wrongEnable.success).toBe(false);
      if (!wrongEnable.success) {
        expect(wrongEnable.errorType).toEqual(
          ErrorResponseTypes.VALIDATION_ERROR,
        );
        expect(hasReportedHttpRefusal(wrongEnable)).toBe(true);
        expect(httpFailureSource(wrongEnable)?.denialCode).toBe(
          "two-factor-invalid-code",
        );
      }
      expect(enableSpy.info).toHaveBeenCalledWith(
        OperationalOutcome.TWO_FACTOR_CREDENTIAL_REFUSED,
        { action: TwoFactorAction.ENABLE, credentialKind: "totp" },
      );
      expect(enableSpy.warn).not.toHaveBeenCalled();
      expect(enableSpy.error).not.toHaveBeenCalled();

      // Enable with valid code
      const enabled = await TwoFactorRepository.handle(
        user,
        { action: TwoFactorAction.ENABLE, code: totpAt(secret, Date.now()) },
        setupLogger,
        t,
      );
      expect(enabled.success).toBe(true);

      // 2. Invalid password during DISABLE -> OperationalOutcome + reported HTTP refusal
      const disableSpy = spyLogger();
      const wrongDisable = await TwoFactorRepository.handle(
        user,
        { action: TwoFactorAction.DISABLE, password: "wrong-password" },
        disableSpy.logger,
        t,
      );
      expect(wrongDisable.success).toBe(false);
      if (!wrongDisable.success) {
        expect(wrongDisable.errorType).toEqual(
          ErrorResponseTypes.VALIDATION_ERROR,
        );
        expect(hasReportedHttpRefusal(wrongDisable)).toBe(true);
        expect(httpFailureSource(wrongDisable)?.denialCode).toBe(
          "two-factor-invalid-password",
        );
      }
      expect(disableSpy.info).toHaveBeenCalledWith(
        OperationalOutcome.TWO_FACTOR_CREDENTIAL_REFUSED,
        { action: TwoFactorAction.DISABLE, credentialKind: "password" },
      );
      expect(disableSpy.error).not.toHaveBeenCalled();

      // 3. Corrupted stored ciphertext -> INTERNAL_ERROR + logger.error (not operational outcome)
      await db
        .update(users)
        .set({ twoFactorSecret: "corrupted:ciphertext:value" })
        .where(eq(users.id, user.id));
      const corruptSpy = spyLogger();
      const corruptRes = await TwoFactorRepository.handle(
        user,
        { action: TwoFactorAction.REGENERATE, code: "123456" },
        corruptSpy.logger,
        t,
      );
      expect(corruptRes.success).toBe(false);
      if (!corruptRes.success) {
        expect(corruptRes.errorType).toEqual(ErrorResponseTypes.INTERNAL_ERROR);
        expect(hasReportedHttpRefusal(corruptRes)).toBe(false);
      }
      expect(corruptSpy.error).toHaveBeenCalledWith(
        "2FA secret decryption failed",
        { userId: user.id, action: TwoFactorAction.REGENERATE },
      );
    } finally {
      TwoFactorRepository.resetThrottleForTests();
      await deleteTestUser(user.id);
    }
  }, 30_000);

  it("classifies wrong current password and mismatched confirmation in password settings as operational outcomes", async () => {
    const created = await createTestUser(
      `pw-refusal-${Date.now()}@example.com`,
    );
    expect(created.success).toBe(true);
    if (!created.success) {
      return;
    }
    const { user } = created.data;
    const t = passwordScopedTranslation.scopedT(defaultLocale).t;

    try {
      const mismatchSpy = spyLogger();
      const mismatch = await PasswordUpdateRepository.updatePassword(
        user,
        {
          currentCredentials: { currentPassword: "AnyPassword123!" },
          newCredentials: {
            newPassword: "NewPassword123!",
            confirmPassword: "DifferentPassword123!",
          },
        },
        defaultLocale,
        mismatchSpy.logger,
        t,
      );
      expect(mismatch.success).toBe(false);
      if (!mismatch.success) {
        expect(mismatch.errorType).toEqual(ErrorResponseTypes.VALIDATION_ERROR);
        expect(hasReportedHttpRefusal(mismatch)).toBe(true);
        expect(httpFailureSource(mismatch)?.denialCode).toBe(
          "password-update-mismatch",
        );
      }
      expect(mismatchSpy.info).toHaveBeenCalledWith(
        OperationalOutcome.PASSWORD_UPDATE_CREDENTIAL_REFUSED,
        { reason: "passwords_do_not_match" },
      );

      const wrongPwSpy = spyLogger();
      const wrongPw = await PasswordUpdateRepository.updatePassword(
        user,
        {
          currentCredentials: { currentPassword: "DefinitelyWrong123!" },
          newCredentials: {
            newPassword: "NewPassword123!",
            confirmPassword: "NewPassword123!",
          },
        },
        defaultLocale,
        wrongPwSpy.logger,
        t,
      );
      expect(wrongPw.success).toBe(false);
      if (!wrongPw.success) {
        expect(wrongPw.errorType).toEqual(ErrorResponseTypes.VALIDATION_ERROR);
        expect(hasReportedHttpRefusal(wrongPw)).toBe(true);
        expect(httpFailureSource(wrongPw)?.denialCode).toBe(
          "password-update-incorrect-password",
        );
      }
      expect(wrongPwSpy.info).toHaveBeenCalledWith(
        OperationalOutcome.PASSWORD_UPDATE_CREDENTIAL_REFUSED,
        { reason: "incorrect_password" },
      );
    } finally {
      await deleteTestUser(user.id);
    }
  }, 30_000);
});

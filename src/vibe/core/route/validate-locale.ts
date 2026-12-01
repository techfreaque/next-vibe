/**
 * Locale validation for an incoming request.
 *
 * Split out of `request-validator.ts` because it is an optional concern: it only
 * exists where a request carries a locale to check. An i18n-stripped build has a
 * single language and nothing to validate, so it drops this module rather than
 * carrying a fork of the request validator that steps around it.
 */

import "server-only";

import { z } from "zod";

import {
  httpRefusalForLogger,
  httpValidationEvidence,
  markHttpRefusalReported,
} from "../../logger/security-event";
import type { EndpointLogger, LoggerMetadata } from "../../logger/types";
import { Platform } from "../../platforms/platforms";
import { validateData } from "../core-utils/validation";
import type { CountryLanguage } from "../i18n/core/config";
import { CountryLanguageValues } from "../i18n/core/config";
import { scopedTranslation as sharedScopedTranslation } from "../i18n/shared";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "./response.schema";

/**
 * Built once: z.enum over every CountryLanguage is costly to construct, and
 * building it per request showed up as event-loop lag in prod profiles
 * (validateLocale < ZodEnum init, 2026-11-25).
 */
const localeSchema = z.enum(CountryLanguageValues).optional();

/**
 * Validate locale using the standard schema
 */
export function validateLocale(
  locale: CountryLanguage,
  logger: EndpointLogger,
  platform: Platform,
): ResponseType<CountryLanguage> {
  const localeValidation = validateData(
    locale,
    localeSchema,
    logger,
    platform,
    "locale-validation",
    locale,
    undefined,
    platform === Platform.NEXT_API
      ? (): Record<string, LoggerMetadata> => ({
          ...httpValidationEvidence(logger),
          ...httpRefusalForLogger(logger, "locale-validation"),
        })
      : undefined,
  );
  const validatedLocale = localeValidation.success
    ? localeValidation.data
    : undefined;
  if (!validatedLocale) {
    const { t } = sharedScopedTranslation.scopedT(locale);
    const refusal = fail({
      message: t("errors.invalidLocaleDetail", { locale: locale }),
      errorType: ErrorResponseTypes.INVALID_REQUEST_ERROR,
    });
    const evidence = httpRefusalForLogger(logger, "locale-validation");
    if (evidence) {
      if (localeValidation.success) {
        logger.error("Invalid locale provided:", { locale, ...evidence });
      }
      markHttpRefusalReported(refusal);
    } else {
      logger.error("Invalid locale provided:", locale);
    }
    return refusal;
  }
  return success(validatedLocale);
}

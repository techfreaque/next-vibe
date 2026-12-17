// oxlint-disable boilerplate/route-pattern
import { NextResponse } from "next/server";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { CountryLanguageValues } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
} from "next-vibe/core/route/response.schema";

import { scopedTranslation } from "./i18n";

const allLocales = Object.values<CountryLanguage>(CountryLanguageValues);

function getLocaleFromRequest(request: Request): CountryLanguage {
  const acceptLanguage = request.headers.get("accept-language") ?? "";
  for (const lang of acceptLanguage.split(",")) {
    const tag = lang.split(";")[0]?.trim();
    if (!tag) {
      continue;
    }
    const normalized = tag.replace("_", "-");
    const exact = allLocales.find(
      (l) => l.toLowerCase() === normalized.toLowerCase(),
    );
    if (exact) {
      return exact;
    }
    const langCode = normalized.split("-")[0]?.toLowerCase();
    if (!langCode) {
      continue;
    }
    const globalLocale = allLocales.find((l) => l === `${langCode}-GLOBAL`);
    if (globalLocale) {
      return globalLocale;
    }
    const match = allLocales.find(
      (l) => l.split("-")[0]?.toLowerCase() === langCode,
    );
    if (match) {
      return match;
    }
  }
  return allLocales[0];
}

/**
 * Unknown API path: the same JSON error envelope every endpoint returns, so
 * API clients read a NOT_FOUND result instead of an unparseable text body.
 * An open tab from a newer build calling an endpoint this server lacks (prod
 * Z23I2QYo3dGI0JF_ after the 2026-12-17 rollback) got 22 bytes of text/plain
 * and logged a non-JSON response on every poll.
 */
function notFoundResponse(request: Request): NextResponse {
  const locale = getLocaleFromRequest(request);
  const { t } = scopedTranslation.scopedT(locale);
  return NextResponse.json(
    fail({ message: t("not_found"), errorType: ErrorResponseTypes.NOT_FOUND }),
    { status: 404, headers: { "Cache-Control": "private, no-store" } },
  );
}

export function GET(request: Request): NextResponse {
  return notFoundResponse(request);
}

export function POST(request: Request): NextResponse {
  return notFoundResponse(request);
}

export function PUT(request: Request): NextResponse {
  return notFoundResponse(request);
}

export function DELETE(request: Request): NextResponse {
  return notFoundResponse(request);
}

export function PATCH(request: Request): NextResponse {
  return notFoundResponse(request);
}

export function OPTIONS(request: Request): NextResponse {
  return notFoundResponse(request);
}

import type { TranslatedKeyType } from "next-vibe/core/i18n/core/scoped-translation";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  buildSitemapIndexXml,
  buildSitemapXml,
  parseSitemapPart,
} from "@/seo/sitemap/build-sitemap";
import { loadSitemapInputs } from "@/seo/sitemap/sitemap-source";

/** Built once per (availability, public skill set, child) state. */
const cached = new Map<string, string>();
let cachedInputs = "";

import type definition from "./definition";

/**
 * `/sitemap.xml` is the sitemap index; `/sitemap.xml?type=<type>&locale=<l>`
 * serves one child (a page type in one locale). Unknown children are 404.
 */
export async function readDocument(
  data: { locale?: string; type?: string },
  logger: EndpointLogger,
  notFound: TranslatedKeyType,
): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
  const part = parseSitemapPart(data);
  if (part === null && (data.type !== undefined || data.locale !== undefined)) {
    return fail({
      message: notFound,
      errorType: ErrorResponseTypes.NOT_FOUND,
      expected: true,
    });
  }
  const { availability, storedPages } = await loadSitemapInputs(logger);
  const inputs = JSON.stringify({ availability, storedPages });
  if (inputs !== cachedInputs) {
    cached.clear();
    cachedInputs = inputs;
  }
  const key = part === null ? "index" : `${part.type}:${part.locale}`;
  let xml = cached.get(key);
  if (xml === undefined) {
    xml =
      part === null
        ? buildSitemapIndexXml(availability, storedPages)
        : buildSitemapXml(availability, storedPages, undefined, part);
    cached.set(key, xml);
  }
  return success({ body: xml });
}

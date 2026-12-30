/**
 * Locale redirect mapping: a locale-shaped first segment (/en/, /es-ES/,
 * /en-us/) is REPLACED by the best supported locale, any other path is
 * prefixed. Regression: /fr-FR/user/referral used to redirect to
 * /en-GLOBAL/fr-FR/user/referral (404), back when French was unsupported.
 */

import { describe, expect, it, spyOn } from "bun:test";
import { NextRequest } from "next-vibe/ui/lib/request";

import { AUTH_TOKEN_COOKIE_NAME, LOCALE_COOKIE_NAME } from "@/env/constants";
import { configScopedTranslation } from "@/env/i18n";
import { INDEXNOW_KEY_PATH } from "@/seo/indexnow/constants";

import {
  availableCountries,
  type CountryLanguage,
} from "../../../../core/i18n/core/config";
import * as leadOps from "../../../../identity/lead/middleware-ops";
import { middleware } from "../index";
import { buildLocaleRedirectPath, detectLocale } from "./index";

const supportedLocales: CountryLanguage[] = availableCountries.flatMap(
  ({ languages, code }) =>
    languages.map((language): CountryLanguage => `${language}-${code}`),
);
const options = {
  supportedLocales,
  defaultLocale: "en-GLOBAL" as const,
  allowMixedLocales: true,
};

function request(
  path: string,
  headers: Record<string, string> = {},
): NextRequest {
  return new NextRequest(new URL(path, "http://localhost:3000"), { headers });
}

function target(path: string, headers: Record<string, string> = {}): string {
  const redirect = detectLocale(request(path, headers), options);
  return redirect ? buildLocaleRedirectPath(path, redirect) : "(none)";
}

describe("locale redirect mapping", () => {
  it("leaves valid locales alone", () => {
    expect(target("/en-US/user/referral")).toBe("(none)");
    expect(target("/en-GLOBAL")).toBe("(none)");
    expect(target("/de-PL/story")).toBe("(none)");
    expect(target("/fr-FR/user/referral")).toBe("(none)");
    expect(target("/fr-GLOBAL/story")).toBe("(none)");
    expect(target("/api/fr-FR/credits")).toBe("(none)");
    expect(target("/api/en-GLOBAL/credits")).toBe("(none)");
  });

  it("serves each configured regional language and negotiates language before location", () => {
    for (const { code, languages } of availableCountries) {
      for (const language of languages) {
        expect(target(`/${language}-${code}/story`)).toBe("(none)");
      }
    }
    expect(target("/story", { "accept-language": "de-AT" })).toBe(
      "/de-AT/story",
    );
    expect(
      target("/story", { "accept-language": "es", "cf-ipcountry": "US" }),
    ).toBe("/es-US/story");
    expect(
      target("/story", { "accept-language": "fr-CA;q=0.2,it-CH;q=0.9" }),
    ).toBe("/it-CH/story");
    expect(target("/story", { "cf-ipcountry": "MX" })).toBe("/es-MX/story");
  });

  it("keeps the British locale and selects it for UK visitors", () => {
    expect(target("/en-GB/pricing")).toBe("(none)");
    expect(target("/pricing", { "cf-ipcountry": "GB" })).toBe("/en-GB/pricing");
    expect(
      target("/pricing", {
        "accept-language": "en-US,en;q=0.9",
        "x-vercel-ip-country": "GB",
      }),
    ).toBe("/en-GB/pricing");
    expect(
      target("/pricing", { "cf-ipcountry": "GB", cookie: "locale=en-US" }),
    ).toBe("/en-US/pricing");
  });

  it("negotiates Slovak from the URL, browser, cookie, or country", () => {
    expect(target("/sk-SK/story")).toBe("(none)");
    expect(target("/sk-sk/story")).toBe("/sk-SK/story");
    expect(target("/sk/story")).toBe("/sk-SK/story");
    expect(target("/story", { "accept-language": "sk-SK" })).toBe(
      "/sk-SK/story",
    );
    expect(target("/story", { "cf-ipcountry": "SK" })).toBe("/sk-SK/story");
    expect(target("/story", { cookie: "locale=sk-SK" })).toBe("/sk-SK/story");
  });

  it("negotiates Portuguese and Indonesian and preserves explicit regions", () => {
    expect(target("/pt/story")).toBe("/pt-BR/story");
    expect(target("/id/story")).toBe("/id-ID/story");
    expect(target("/story", { "accept-language": "pt" })).toBe("/pt-BR/story");
    expect(target("/story", { "accept-language": "id" })).toBe("/id-ID/story");
    expect(target("/pt-PT/story")).toBe("(none)");
    expect(target("/pt-GLOBAL/story")).toBe("(none)");
    expect(target("/story", { "accept-language": "pt-PT" })).toBe(
      "/pt-PT/story",
    );
    expect(target("/story", { "accept-language": "id-ID" })).toBe(
      "/id-ID/story",
    );
    expect(target("/story", { "cf-ipcountry": "BR" })).toBe("/pt-BR/story");
    expect(target("/story", { "cf-ipcountry": "ID" })).toBe("/id-ID/story");
  });

  it("lands Indian visitors on en-IN, Hindi speakers on hi-IN", () => {
    expect(target("/hi-IN/story")).toBe("(none)");
    expect(target("/en-IN/story")).toBe("(none)");
    expect(target("/hi-GLOBAL/story")).toBe("(none)");
    expect(target("/hi-in/story")).toBe("/hi-IN/story");
    expect(target("/hi/story")).toBe("/hi-IN/story");
    expect(target("/story", { "accept-language": "hi" })).toBe("/hi-IN/story");
    expect(target("/story", { "accept-language": "hi-IN,hi;q=0.9" })).toBe(
      "/hi-IN/story",
    );
    expect(target("/story", { "cf-ipcountry": "IN" })).toBe("/en-IN/story");
    expect(
      target("/story", {
        "accept-language": "en-US,en;q=0.9",
        "cf-ipcountry": "IN",
      }),
    ).toBe("/en-IN/story");
    expect(
      target("/story", {
        "accept-language": "hi-IN,hi;q=0.9,en;q=0.8",
        "cf-ipcountry": "IN",
      }),
    ).toBe("/hi-IN/story");
    expect(
      target("/story", {
        "accept-language": "en-IN,en;q=0.9,hi;q=0.8",
        "cf-ipcountry": "IN",
      }),
    ).toBe("/en-IN/story");
    expect(target("/story", { cookie: "locale=hi-IN" })).toBe("/hi-IN/story");
  });

  it("replaces a language-only segment", () => {
    expect(target("/en/user/referral")).toBe("/en-GLOBAL/user/referral");
    expect(target("/de/user/referral")).toBe("/de-DE/user/referral");
    expect(target("/PL")).toBe("/pl-PL");
    expect(target("/fr/story")).toBe("/fr-FR/story");
    expect(target("/api/en/credits")).toBe("/api/en-GLOBAL/credits");
  });

  it("uses the canonical SEO locale for a bare language", () => {
    expect(target("/en/user", { cookie: "locale=en-US" })).toBe(
      "/en-GLOBAL/user",
    );
    expect(target("/en/user", { "accept-language": "en-US,en;q=0.9" })).toBe(
      "/en-GLOBAL/user",
    );
    expect(target("/de/user", { "accept-language": "de-DE" })).toBe(
      "/de-DE/user",
    );
    expect(target("/fr/user", { "accept-language": "fr-FR" })).toBe(
      "/fr-FR/user",
    );
    // Cookie of another language does not override the requested language
    expect(target("/de/user", { cookie: "locale=en-US" })).toBe("/de-DE/user");
  });

  it("replaces an unsupported locale with the same language when supported", () => {
    expect(target("/en-JP/user")).toBe("/en-GLOBAL/user");
    expect(target("/de_jp/user")).toBe("/de-GLOBAL/user");
  });

  it("replaces an unsupported language with the negotiated locale", () => {
    expect(target("/nl-NL/user/referral")).toBe("/en-GLOBAL/user/referral");
    expect(target("/nl-NL/")).toBe("/en-GLOBAL");
    expect(target("/nl-NL/x/")).toBe("/en-GLOBAL/x/");
    expect(target("/ja-JP/user", { cookie: "locale=de-DE" })).toBe(
      "/de-DE/user",
    );
    expect(target("/ja-JP/user", { "accept-language": "pl-PL" })).toBe(
      "/pl-PL/user",
    );
    expect(target("/ja-JP/user", { "accept-language": "fr-FR" })).toBe(
      "/fr-FR/user",
    );
    expect(target("/api/nl-NL/credits")).toBe("/api/en-GLOBAL/credits");
  });

  it("lands French visitors on French, not en-GLOBAL", () => {
    expect(target("/", { "accept-language": "fr-FR,fr;q=0.9,en;q=0.8" })).toBe(
      "/fr-FR",
    );
    expect(target("/story", { "accept-language": "fr" })).toBe(
      "/fr-GLOBAL/story",
    );
    expect(target("/", { "accept-language": "fr-CA,fr;q=0.9" })).toBe("/fr-CA");
    expect(target("/user", { cookie: "locale=fr-FR" })).toBe("/fr-FR/user");
    expect(target("/fr-fr/user")).toBe("/fr-FR/user");
    expect(target("/api/credits", { "accept-language": "fr-FR" })).toBe(
      "/api/fr-FR/credits",
    );
  });

  it("fixes wrong casing by replacing, not prefixing", () => {
    expect(target("/en-us/user")).toBe("/en-US/user");
    expect(target("/EN-global")).toBe("/en-GLOBAL");
  });

  it("prefixes paths without a locale segment", () => {
    expect(target("/")).toBe("/en-GLOBAL");
    expect(target("/user/referral")).toBe("/en-GLOBAL/user/referral");
    expect(target("/track/abc")).toBe("/en-GLOBAL/track/abc");
    // Unsupported bare two-letter segments are not treated as locales
    expect(target("/ai/foo")).toBe("/en-GLOBAL/ai/foo");
    expect(target("/api/credits")).toBe("/api/en-GLOBAL/credits");
    expect(target("/api")).toBe("/api/en-GLOBAL");
  });
});

describe("middleware locale redirect", () => {
  it.each([
    ["/de-AT/install", 308],
    ["/install", 307],
  ])("redirects %s to setup and keeps the query", async (path, status) => {
    const res = await middleware(
      request(`${path}?source=installer`, { "accept-language": "de-AT" }),
      options,
    );
    expect(res.status).toBe(status);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/de-AT/setup?source=installer",
    );
  });

  it("redirects once and keeps the query string", async () => {
    const res = await middleware(
      request("/nl-NL/user/referral?ref=abc&utm_source=x"),
      options,
    );
    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toBe(
      "http://localhost:3000/en-GLOBAL/user/referral?ref=abc&utm_source=x",
    );
  });

  it("resolves bare locales and old routes in one hop", async () => {
    const cases: [string, number, string][] = [
      ["/", 307, "/en-GLOBAL/story"],
      ["/de-US", 308, "/de-DE/story"],
      ["/en-US/", 308, "/en-GLOBAL/story"],
      ["/de-DE", 308, "/de-DE/story"],
      ["/de", 308, "/de-DE/story"],
      ["/en-us", 308, "/en-GLOBAL/story"],
      ["/de-PL/about-us", 308, "/de-DE/story/about-us"],
      ["/de-pl/about-us", 308, "/de-DE/story/about-us"],
      [
        "/en-US/story/compare",
        308,
        "/en-GLOBAL/story/compare/uncensored-ai-platforms",
      ],
      [
        "/de-DE/story/compare/",
        308,
        "/de-DE/story/compare/uncensored-ai-platforms",
      ],
      ["/en-US/pricing", 308, "/en-GLOBAL/subscription/overview"],
      ["/en-GB/pricing", 308, "/en-GB/subscription/overview"],
      ["/de-US/subscription", 308, "/de-DE/subscription/overview"],
      // Without negotiation input a non-indexed locale lands on its
      // canonical locale in the same hop (browsers keep /en-US/, see below).
      ["/en-US/login?next=x", 308, "/en-GLOBAL/user/login?next=x"],
      ["/en-US/story/models?tab=image", 308, "/en-GLOBAL/models?tab=image"],
      ["/en-US/story/login?next=x", 308, "/en-GLOBAL/user/login?next=x"],
      // No cookie, Accept-Language or country: nothing to negotiate.
      ["/login", 308, "/en-GLOBAL/user/login"],
      ["/v1/audio", 308, "/en-GLOBAL/docs/api"],
      ["/de-GLOBAL/contact", 308, "/de-DE/help"],
    ];
    for (const [path, status, location] of cases) {
      const res = await middleware(request(path), options);
      expect(res.status, path).toBe(status);
      expect(res.headers.get("location"), path).toBe(
        `http://localhost:3000${location}`,
      );
      if (
        path === "/" ||
        path === "/de-US" ||
        path === "/en-US/" ||
        path === "/de-DE" ||
        path === "/de" ||
        path === "/en-us" ||
        path === "/en-US/story/compare" ||
        path === "/en-US/pricing"
      ) {
        expect(res.headers.get("link"), path).toContain(
          `${location}>; rel="canonical"`,
        );
      }
    }
    // Root `/` with non-canonical regional Accept-Language consolidates to canonical SEO locale.
    const rootUs = await middleware(
      request("/", { "accept-language": "en-US,en;q=0.9" }),
      options,
    );
    expect(rootUs.status).toBe(307);
    expect(rootUs.headers.get("location")).toBe(
      "http://localhost:3000/en-GLOBAL/story",
    );
    expect(rootUs.headers.get("link")).toContain(
      '/en-GLOBAL/story>; rel="canonical"',
    );
    // Signed-in visitors: the locale page decides (chat), no story redirect.
    const signedIn = await middleware(
      request("/de-DE", { cookie: `${AUTH_TOKEN_COOKIE_NAME}=x` }),
      options,
    );
    expect(signedIn.headers.get("location")).toBeNull();
  });

  it("moves legacy Studio links to the localized page in one permanent hop", async () => {
    const headers = { "accept-language": "de-DE,de;q=0.9" };
    const cases = [
      ["/create?ref=email", "/de-DE/media-studio?ref=email"],
      [
        "/pl-PL/create/video?model=a%2Fb&ref=mail",
        "/pl-PL/media-studio/video?model=a%2Fb&ref=mail",
      ],
      ["/de-de/create/image?mode=edit", "/de-DE/media-studio/image?mode=edit"],
      [
        "/de-DE/media-studio/video/old?ref=mail",
        "/de-DE/media-studio/video?ref=mail",
      ],
    ];
    for (const [source, target] of cases) {
      const result = await middleware(request(source, headers), options);
      expect(result.status, source).toBe(308);
      expect(result.headers.get("location"), source).toBe(
        `http://localhost:3000${target}`,
      );
    }
  });

  it("sends crawlers from non-indexed locales to the canonical locale and leaves browsers alone", async () => {
    const { t } = configScopedTranslation.scopedT("en-GLOBAL");
    const base = t("websiteUrl").replace(/\/+$/, "");
    const crawlerCases = [
      [
        "/en-US/story/blog/nofiltergpt-alternatives?ref=x",
        "/en-GLOBAL/story/blog/nofiltergpt-alternatives",
      ],
      ["/en-US/models/z-image-turbo", "/en-GLOBAL/models/z-image-turbo"],
      [
        "/pl-DE/story/blog/abliterated-vs-uncensored-models",
        "/pl-PL/story/blog/abliterated-vs-uncensored-models",
      ],
      ["/en-PL/user/login", "/en-GLOBAL/user/login"],
      ["/en-US/login?next=x", "/en-GLOBAL/user/login"],
    ] as const;
    for (const [path, canonical] of crawlerCases) {
      const res = await middleware(request(path), options);
      expect(res.status, path).toBe(308);
      const search = path.includes("?") ? path.slice(path.indexOf("?")) : "";
      expect(res.headers.get("location"), path).toBe(
        `http://localhost:3000${canonical}${search}`,
      );
      expect(res.headers.get("link"), path).toBe(
        `<${base}${canonical}>; rel="canonical"`,
      );
    }

    const createLead = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
      "00000000-0000-4000-8000-000000000001",
    );
    try {
      const path = "/en-US/story/blog/nofiltergpt-alternatives";
      const kept: Record<string, string>[] = [
        { "accept-language": "en-US,en;q=0.9" },
        { "cf-ipcountry": "US" },
        { cookie: `${LOCALE_COOKIE_NAME}=en-US` },
        { cookie: `${AUTH_TOKEN_COOKIE_NAME}=session` },
      ];
      for (const headers of kept) {
        const res = await middleware(request(path, headers), options);
        expect(res.status, JSON.stringify(headers)).not.toBe(308);
        expect(res.headers.get("location"), JSON.stringify(headers)).toBeNull();
      }
      for (const path of [
        "/en-GLOBAL/story/blog/nofiltergpt-alternatives",
        "/en-GB/models/z-image-turbo",
        "/pl-PL/story",
      ]) {
        const res = await middleware(request(path), options);
        expect(res.headers.get("location"), path).toBeNull();
      }
      const api = await middleware(request("/api/en-US/credits"), options);
      expect(api.status).not.toBe(308);
      const post = await middleware(
        new NextRequest(new URL("/en-US/user/login", "http://localhost:3000"), {
          method: "POST",
        }),
        options,
      );
      expect(post.headers.get("location")).toBeNull();
    } finally {
      createLead.mockRestore();
    }
  });

  it("redirects locale-less paths permanently only without negotiation input", async () => {
    const path = "/story/blog/venice-ai-alternatives";
    const crawler = await middleware(request(path), options);
    expect(crawler.status).toBe(308);
    expect(crawler.headers.get("location")).toBe(
      `http://localhost:3000/en-GLOBAL${path}`,
    );
    const negotiated: Record<string, string>[] = [
      { "accept-language": "en-US,en;q=0.9" },
      { "accept-language": "es-ES" },
      { "cf-ipcountry": "DE" },
      { cookie: `${LOCALE_COOKIE_NAME}=de-DE` },
    ];
    for (const headers of negotiated) {
      const res = await middleware(request(path, headers), options);
      expect(res.status, JSON.stringify(headers)).toBe(307);
    }
  });

  it("opens a link without a locale in the reader's language and keeps the rest", async () => {
    const german = { "accept-language": "de-DE,de;q=0.9" };
    const signed =
      "/track?url=https%3A%2F%2Fexample.com%2Fa%3Fb%3D1&sig=0aF&leadId=x%2By";
    for (const [path, headers, expected] of [
      // What we hand out, by the browser's language.
      ["/threads?q=a%20b&model=x", german, "/de-DE/threads?q=a%20b&model=x"],
      ["/skill/thea?ref=Ab_1", german, "/de-DE/skill/thea?ref=Ab_1"],
      [signed, german, `/de-DE${signed}`],
      // A mail names its reader's language: it wins over the browser.
      [`${signed}&lang=pl-PL`, german, `/pl-PL${signed}`],
      [
        "/user/verify-email/a%2Bb%3D?lang=pl-PL",
        german,
        "/pl-PL/user/verify-email/a%2Bb%3D",
      ],
      [
        "/story/newsletter/unsubscribe/a%40example.com?lang=fr-FR",
        {},
        "/fr-FR/story/newsletter/unsubscribe/a%40example.com",
      ],
      // The language this device already uses wins over the mail.
      [
        "/story?lang=pl-PL",
        { ...german, cookie: `${LOCALE_COOKIE_NAME}=es-ES` },
        "/es-ES/story",
      ],
      // Not one of our languages: ignored.
      ["/story?lang=xx", german, "/de-DE/story?lang=xx"],
    ] as const) {
      const res = await middleware(request(path, headers), options);
      expect(res.status, path).toBe(307);
      expect(res.headers.get("location"), path).toBe(
        `http://localhost:3000${expected}`,
      );
    }
  });

  it("passes the model changelog feed through to the root handler", async () => {
    const res = await middleware(
      request("/models-changelog.xml?locale=de-DE"),
      options,
    );
    expect(res.headers.get("x-middleware-next")).toBe("1");
    expect(res.headers.get("location")).toBeNull();
  });

  it("locale-redirects paths resembling the feed", async () => {
    for (const path of [
      "/models-changelogXxml",
      "/models-changelog.xml/child",
      "/user/models-changelog.xml",
    ]) {
      const res = await middleware(
        request(path, { "accept-language": "en" }),
        options,
      );
      expect(res.status).toBe(307);
      expect(res.headers.get("location")).toBe(
        `http://localhost:3000/en-GLOBAL${path}`,
      );
    }
  });

  it("never locale-redirects static paths", async () => {
    for (const path of [
      "/llms.txt",
      "/llms-full.txt",
      "/robots.txt",
      "/sitemap.xml",
      INDEXNOW_KEY_PATH,
      "/_next/static/chunk.js",
    ]) {
      const res = await middleware(request(path), options);
      expect(res.headers.get("location")).toBeNull();
    }
  });

  it("redirects reversed compare pairs in one hop and preserves the region and query", async () => {
    const createLead = spyOn(leadOps, "createAnonymousLead").mockResolvedValue(
      "00000000-0000-4000-8000-000000000001",
    );
    const alphabetical = "/models/compare/claude-sonnet-5-5/gpt-6-2-sol";
    const reversed = "/models/compare/gpt-6-2-sol/claude-sonnet-5-5";
    const featured = "/models/compare/uncensored-lm-v1-2/claude-sonnet-5-5";
    const frozen = "/models/compare/gpt-5-mini/claude-haiku-5-5";
    const { t } = configScopedTranslation.scopedT("en-GLOBAL");
    const base = t("websiteUrl").replace(/\/+$/, "");
    try {
      const cases = [
        [
          `/en-GLOBAL${reversed}`,
          301,
          `/en-GLOBAL${alphabetical}`,
          `/en-GLOBAL${alphabetical}`,
        ],
        [
          `/de-CH${reversed}`,
          301,
          `/de-CH${alphabetical}`,
          `/de-DE${alphabetical}`,
        ],
        [
          `/de-ch${reversed}`,
          301,
          `/de-CH${alphabetical}`,
          `/de-DE${alphabetical}`,
        ],
        [
          `/de${reversed}`,
          301,
          `/de-DE${alphabetical}`,
          `/de-DE${alphabetical}`,
        ],
        [reversed, 307, `/de-CH${alphabetical}`, `/de-DE${alphabetical}`],
        [
          "/de-DE/models/compare/claude-sonnet-5-5/uncensored-lm-v1-2",
          301,
          `/de-DE${featured}`,
          `/de-DE${featured}`,
        ],
        [
          "/en-GLOBAL/models/compare/claude-haiku-5-5/gpt-5-mini",
          301,
          `/en-GLOBAL${frozen}`,
          `/en-GLOBAL${frozen}`,
        ],
        [
          "/en-GB/models/compare/claude-code-sonnet/uncensored-lm-v1.2",
          301,
          `/en-GB${featured}`,
          `/en-GB${featured}`,
        ],
      ] as const;
      const query = "?utm_source=gsc&ref=compare%20links";
      for (const [path, status, destination, canonical] of cases) {
        const res = await middleware(
          request(`${path}${query}`, { "accept-language": "de-CH" }),
          options,
        );
        expect(res.status, path).toBe(status);
        expect(res.headers.get("location"), path).toBe(
          `http://localhost:3000${destination}${query}`,
        );
        expect(res.headers.get("link"), path).toBe(
          `<${base}${canonical}>; rel="canonical"`,
        );
      }
      expect(createLead).not.toHaveBeenCalled();

      for (const path of [
        ...cases.map(([, , destination]) => destination),
        "/en-GLOBAL/models/compare/zzz-unknown/aaa-unknown",
        "/en-GLOBAL/models/compare/gpt-5/gpt-5",
        "/en-GLOBAL/models/compare/%E0%A4%A/gpt-5",
      ]) {
        const res = await middleware(
          request(path, { "accept-language": "de-CH" }),
          options,
        );
        expect(res.status, path).toBe(200);
        expect(res.headers.get("location"), path).toBeNull();
      }
    } finally {
      createLead.mockRestore();
    }
  });
});

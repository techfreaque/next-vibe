/**
 * User-facing copy never hard-codes our prices or catalog counts.
 *
 * Max 2026-12-06: "ensure that all pricings and model counts lists etc come
 * from the correct source in code so in future it updates auto". A blog post
 * kept quoting Grok Imagine Video 1.5 Lite at 4.81 credits a second after a
 * cost factor raised the real price to 8.18: the page did its own markup math
 * instead of asking the catalog.
 *
 * Two guards:
 * 1. Copy: no translation file states a credit amount, the value of a credit
 *    or a "N models" count as a literal. Interpolate from the catalog
 *    (getModelPrice, routeRetailCredits, formatModelCountClaim, product
 *    config, formatCreditUnitPrice) instead.
 * 2. Pages: no page re-implements pricing (markup multiplication). They read
 *    getModelPrice / routeRetailCredits / chargeForRouteCredits /
 *    videoClipCredits from the model catalog.
 *
 * The allowlist holds copy whose numbers are not ours to update: third-party
 * facts researched on a stated date (competitor comparisons and alternatives
 * posts) and dated founder stories that quote what happened on a given day.
 *
 * The same scan keeps "filter" out of what we say about ourselves: the word is
 * uncensored. Search terms, other vendors' own filters and list filters stay.
 */

import { readdirSync, readFileSync } from "node:fs";
import { join, relative, sep } from "node:path";

import { describe, expect, it } from "bun:test";

const ROOT = join(import.meta.dir, "../../../../..");
const SRC = join(ROOT, "src");
/** Walking all of src takes a few seconds on a busy machine. */
const SCAN_TIMEOUT_MS = 60_000;

/** Credit word in every site language. */
const CREDIT_WORD = String.raw`(?:cr[ée]dit|kredyt|kredit|क्रेडिट)`;

/** The hundredth of a currency in every site language. */
const CENT_WORD = String.raw`(?<!\p{L})(?:cents?|cent(?:y|ów|ov|ů|om|ami)|c[eé]ntimos?|cêntimos?|centavos?|centimes?|centesim[oi]|sen|सेंट)(?![\p{L}\p{M}])`;

const COPY_RULES: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  {
    // "4.81 credits", "100 Credits", "9+ kredytów". 0 and 1 stay allowed:
    // "1 credit" labels, "0 credits", "at least 1 credit".
    name: "credit amount",
    pattern: new RegExp(
      String.raw`(?<![\w.,{\-])(?!0\b|1\b)\d[\d.,  ]*\+?\s*${CREDIT_WORD}`,
      "iu",
    ),
  },
  {
    // "1 credit = $0.01", "1 credit is worth 1 US cent"
    name: "credit value",
    pattern: new RegExp(
      String.raw`${CREDIT_WORD}\w*\s*(?:=|is worth|ist|vale|vaut|wart)\s*(?:\$|€|\d)`,
      "iu",
    ),
  },
  {
    name: "credit value",
    pattern: /(?:\$|€)\s?0[.,]01\b|0[.,]01\s?(?:\$|€|USD|EUR)/u,
  },
  {
    // "1 credit stands for 1 US cent", "one cent per credit"
    name: "credit value in words",
    pattern: new RegExp(
      String.raw`${CREDIT_WORD}[^.!?।"(,:;]{0,30}${CENT_WORD}|${CENT_WORD} (?:per|pro|par|por|za|a|an) ${CREDIT_WORD}`,
      "iu",
    ),
  },
  {
    // "130+ models", "120 KI-Modelle", "100+ modeli"
    name: "model count",
    pattern:
      /(?<![\w-])\d{2,4}\+?\s*(?:AI |KI-|chat |IA |AI-)?(?:models?|Modelle?n?|modeli|modelos|modèles|modelli|modelov|मॉडल)\b/iu,
  },
];

/** Translation dirs (repo-relative, "/" separated) whose numbers are not ours. */
const COPY_ALLOWLIST: ReadonlyArray<{ path: string; reason: string }> = [
  {
    path: "src/_pages/(unbottled)/story/compare/",
    reason: "competitor plans, credits and catalog sizes, dated per page",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/_alternatives/",
    reason: "competitor facts shared by the alternatives posts, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/_cloud-alternatives/",
    reason: "cloud gateway catalog sizes and fees, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/openrouter-alternatives/",
    reason: "OpenRouter and router catalog sizes, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/freedomgpt-alternatives/",
    reason: "FreedomGPT's own plan credits and model claim, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/janitor-ai-alternatives/",
    reason: "Janitor AI's plan credits, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/character-ai-alternatives/",
    reason: "competitor plan credits, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/uncensored-ai-alternatives/",
    reason: "uncensored.ai's API credit rate, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/venice-vs-nanogpt/",
    reason: "NanoGPT's catalog size, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/uncensored-llm-api/",
    reason: "third-party catalog sizes and prices, dated",
  },
  {
    path: "src/_pages/(unbottled)/story/blog/ai-ops-agent-tudo-sobre-ia/",
    reason:
      "dated founder story: the credits granted, refunded and billed on given days",
  },
];

/** Single keys that stay literal on purpose. */
const LINE_ALLOWLIST: ReadonlyArray<{ pattern: RegExp; reason: string }> = [
  {
    pattern: /^\s*creditPackLarge:/,
    reason:
      "retired 2,500-credit pack (2026-11-13); labels historical revenue rows",
  },
];

const FIRST_PARTY_NUMBER_RULES: ReadonlyArray<{
  name: string;
  pattern: RegExp;
}> = [
  ...COPY_RULES,
  {
    name: "currency amount",
    pattern: /[$€£₹]\s*\d|\d\s*(?:USD|EUR|GBP|PLN|[$€£₹])/u,
  },
  {
    name: "percentage",
    pattern: /\d\s*%/u,
  },
  {
    name: "context window",
    pattern: /\b\d+(?:[.,]\d+)?\s*[KM]\b/iu,
  },
];

const FIRST_PARTY_RATE_FILES =
  /(?:\/story\/(?:careers|blog\/(?:referral-for-[^/]+|skill-sharing-economy))|\/_pages\/\(ai\)\/skills|\/user\/public\/signup)\/i18n\//u;

function firstPartyNumberOffenders(files: readonly string[]): string[] {
  return offenders(files, FIRST_PARTY_NUMBER_RULES, ({ path, line }) => {
    if (path.includes("/uncensored-models-what-each-is-good-at/")) {
      return false;
    }
    if (FIRST_PARTY_RATE_FILES.test(path)) {
      // The comparison table quotes competitors. The engineering example
      // describes readers' AI budgets rather than a price we charge.
      return (
        /^\s*row[12]Earn:/u.test(line) ||
        (path.includes("/skill-sharing-economy/") &&
          /(?:\$|USD|USD\s*\$)?\s*100\s*(?:[-–]|à|až|y)\s*200/u.test(line))
      );
    }
    return true;
  });
}

/** "filter" in every site language, Hindi with and without its nukta. */
const FILTER_WORD = String.raw`(?:\p{L}*filt|saring|penyaring|फ\u093c?िल्टर)`;
const SAME_CLAUSE = String.raw`[^.!?:;।"]*`;

/**
 * The ways a text describes us, in every site language: our tiers as levels of
 * a filter, the reader choosing or owning it, and us adding none.
 */
const OWN_FILTER_RULES: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  {
    name: "our tiers are content levels",
    pattern:
      /filter(?:ing)? (?:level|tier)|filter-?(?:stufe|grad|level)|(?:poziom|nivel|niveau|livell|úrov|tingkat|level|n[íi]ve)\p{L}* (?:de |di )?(?:filt|penyaring)|फ\u093c?िल्टर\p{M}* (?:का )?(?:लेवल|स्तर|टियर)/iu,
  },
  {
    name: "the reader sets the limits",
    pattern: new RegExp(
      String.raw`(?<!\p{L})(?:you (?:choose|set|pick|control)|lets you choose|set your|du (?:bestimmst|setzt|wählst|legst)|(?:filter|filtr|filtre|filtro|filtri) (?:setzen|bestimmst|wybierasz|určuješ|si vyberáš|lo scegli|li scegli)|ty (?:wybierasz|ustawiasz)|ustaw|tú (?:eliges|pones|decides)|vous (?:choisissez|réglez)|réglez|scegli tu|decidi tu|imposta il|você (?:escolhe|define)|defina seu|atur|anda (?:yang )?(?:pilih|atur|mengatur))(?!\p{L})${SAME_CLAUSE}${FILTER_WORD}|(?<!\p{L})(?:filter|filtr|filtre|filtro|filtri) (?:setzen|bestimmst|wybierasz|určuješ|si vyberáš|lo scegli|li scegli)|फ\u093c?िल्टर आप `,
      "iu",
    ),
  },
  {
    name: "your limits",
    pattern:
      /(?:["'.,!?]\s*|^\s*)(?:your|dein|deine|twój|twoje|tu|tus|votre|vos|il tuo|i tuoi|tvoj|tvoje|váš|seu|seus|आपका|आपके) (?:filt\p{L}*|फ\u093c?िल्टर)\s*[.,!"]/iu,
  },
  {
    name: "we add no censorship",
    pattern: new RegExp(
      String.raw`(?<!\p{L})(?:we (?:never )?(?:add|put|apply)|wir (?:legen|setzen|bauen|filtern)|nie (?:dodajemy|dokładamy)|no (?:les )?añadimos|nous n['’]ajoutons|(?:aggiungiamo|applichiamo)|nepridávame|kami tidak (?:menambah|menambahkan|pernah menambahkan)|não (?:adicionamos|colocamos|aplicamos))(?!\p{L})${SAME_CLAUSE}${FILTER_WORD}|हम ${SAME_CLAUSE}फ\u093c?िल्टर ${SAME_CLAUSE}(?:जोड़ते|जोड़ते|लगाते)|\{\{appName\}\} (?:adds|filters)${SAME_CLAUSE}${FILTER_WORD}`,
      "iu",
    ),
  },
  {
    // "lighter filters", "lockerere Filter", "filtres plus légers". Nobody is
    // named as the owner of the filter, so the rules above do not see it.
    name: "an open model has looser content rules",
    pattern: new RegExp(
      [
        String.raw`(?<!\p{L})(?:light(?:er)?|looser?|fewer|less|open)[ -](?:content |safety )?filter`,
        String.raw`(?<!\p{L})(?:leichte|locker|offene|weniger )\p{L}* ?(?:streng )?(?:\p{L}*filter|gefilter)`,
        String.raw`(?<!\p{L})(?:lekk|lżejsz|luźn|łagodn|otwart)\p{L}* filt|mniej filtr|filtry (?:luźn|łagodn|lżejsz)`,
        String.raw`(?<!\p{L})(?:miern|voľn|ľahš)\p{L}* filt|menej filt|filtre sú (?:miern|voľn)|filtrujú menej`,
        String.raw`(?<!\p{L})(?:filtros?|filtres?|filtr[io])(?: d[ei] \p{L}+| sui contenuti)?(?: são| sont| sono)?(?: más| mais| plus| più)? (?:liger|lax|leve|suave|flexib|abiert|lég|soup|ouvert|legger|apert)`,
        String.raw`(?<!\p{L})(?:menos|moins(?: de)?|meno) filt`,
        String.raw`(?:filter|penyaringan)(?:nya)?(?: konten(?:nya)?)?(?: yang)?(?: lebih)? (?:ringan|longgar|sedikit)|lebih sedikit filter`,
        String.raw`(?:हल्क\p{M}*|खुले|ढीले|कम) (?:कंटेंट )?फ\u093c?िल्टर|फ\u093c?िल्टर हल्के`,
      ].join("|"),
      "iu",
    ),
  },
  {
    name: "a weakness says what the model does, not that it is filtered",
    pattern: new RegExp(
      String.raw`^\s*weakness:(?!.*filter the pile).*${FILTER_WORD}`,
      "iu",
    ),
  },
  {
    name: "uncensored, not a filter taken away",
    pattern:
      /without the mainstream filter|filter stripped|ohne den üblichen filter|bez typowego filtra|sin el filtro habitual|sans le filtre habituel|senza il filtro abituale|bez bežného filtra|tanpa filter yang biasa|sem o filtro de sempre/iu,
  },
];

const NOT_ABOUT_US: ReadonlyArray<{ path: RegExp; reason: string }> = [
  {
    path: /^src\/_pages\/\(unbottled\)\/story\/_components\//u,
    reason: "the story home keeps its wording until the owner changes it",
  },
  {
    path: /^src\/(?:users|subscription\/admin|credits\/analytics|leads\/(?:list|export|stats|batch)|vibe\/(?:identity\/lead|tasks|help-tool))\//u,
    reason: "list filters of admin screens and tools",
  },
];

/** The clause names the other company whose filter it is. */
const OTHER_VENDOR = /Bedrock (?:non aggiunge|senza Guardrail)/u;

/** Pages must price through the catalog, never with their own math. */
const PAGE_RULES: ReadonlyArray<{ name: string; pattern: RegExp }> = [
  {
    name: "own markup math (use routeRetailCredits / getModelPrice)",
    pattern: /\(\s*1\s*\+\s*STANDARD_MARKUP_PERCENTAGE\s*\)/,
  },
];

function walk(dir: string, accept: (path: string) => boolean): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name !== "node_modules" && path !== join(SRC, "generated")) {
        files.push(...walk(path, accept));
      }
    } else if (accept(path)) {
      files.push(path);
    }
  }
  return files;
}

function repoPath(path: string): string {
  return relative(ROOT, path).split(sep).join("/");
}

function isTranslationFile(path: string): boolean {
  const rel = repoPath(path);
  return (
    rel.includes("/i18n/") && rel.endsWith(".ts") && !rel.endsWith(".test.ts")
  );
}

function isPageSource(path: string): boolean {
  const rel = repoPath(path);
  return (
    rel.startsWith("src/_pages/") &&
    (rel.endsWith(".ts") || rel.endsWith(".tsx")) &&
    !rel.includes(".test.") &&
    !rel.includes("/i18n/")
  );
}

function offenders(
  files: readonly string[],
  rules: ReadonlyArray<{ name: string; pattern: RegExp }>,
  skip: (location: { path: string; line: string }) => boolean,
): string[] {
  const found: string[] = [];
  for (const file of files) {
    const rel = repoPath(file);
    const lines = readFileSync(file, "utf8").split("\n");
    for (const [index, line] of lines.entries()) {
      if (skip({ path: rel, line })) {
        continue;
      }
      for (const rule of rules) {
        const match = rule.pattern.exec(line);
        if (match !== null) {
          found.push(`${rel}:${index + 1} ${rule.name}: "${match[0]}"`);
        }
      }
    }
  }
  return found;
}

describe("user-facing copy reads prices and counts from the catalog", () => {
  it(
    "translations hold no literal credit amounts, credit values or model counts",
    () => {
      const files = walk(SRC, isTranslationFile);
      expect(files.length).toBeGreaterThan(100);
      const found = offenders(
        files,
        COPY_RULES,
        ({ path, line }) =>
          COPY_ALLOWLIST.some((entry) => path.startsWith(entry.path)) ||
          LINE_ALLOWLIST.some((entry) => entry.pattern.test(line)),
      );
      expect(found).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );

  it("catches the value of a credit written in words, in every language", () => {
    const missed = [
      "1 credit stands for 1 US cent.",
      "One cent per credit.",
      "1 Credit steht für 1 US-Cent.",
      "1 kredyt to 1 cent amerykański.",
      "1 crédito equivale a 1 centavo de dólar.",
      "1 crédit vaut 1 centime de dollar.",
      "1 credito vale 1 centesimo di dollaro.",
      "1 kredit je 1 americký cent.",
      "1 क्रेडिट यानी 1 अमेरिकी सेंट।",
      "1 kredit setara 1 sen dolar AS.",
    ].filter((text) => !COPY_RULES.some(({ pattern }) => pattern.test(text)));
    expect(missed).toEqual([]);
  });

  it(
    "keeps literal product counts and credits out of the first-party comparison blocks",
    () => {
      const files = walk(
        SRC,
        (file) =>
          isTranslationFile(file) &&
          repoPath(file).startsWith("src/_pages/(unbottled)/story/blog/"),
      );
      const found = files.flatMap((file) => {
        const section = /^  us: \{\n([\s\S]*?)^  \},/mu.exec(
          readFileSync(file, "utf8"),
        )?.[1];
        if (section === undefined) {
          return [];
        }
        return COPY_RULES.flatMap(({ name, pattern }) => {
          const match = pattern.exec(section);
          return match === null
            ? []
            : [`${repoPath(file)} ${name}: "${match[0]}"`];
        });
      });
      expect(found).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );

  it(
    "interpolates first-party context and referral rates in every translation",
    () => {
      const files = walk(SRC, isTranslationFile);
      expect(firstPartyNumberOffenders(files)).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );

  it(
    "interpolates the configured provider markup in every translation",
    () => {
      const files = walk(SRC, isTranslationFile);
      const markup =
        /(?:markup|aufschlag|narzut|majora(?:tion|ção)|ricarico|prirážk|मार्कअप|marge[nm]?|margem).{0,16}\b\d{2,}(?:\s*[-–]\s*\d{2,})?\s*%|\b\d{2,}\s*%\s*(?:de (?:marge[nm]?|majoration|margem)|markup|aufschlag|narzut|ricarico|prirážk|मार्कअप)/iu;
      expect(
        offenders(
          files,
          [{ name: "provider markup", pattern: markup }],
          ({ path }) =>
            !path.startsWith("src/_pages/") && !path.startsWith("src/leads/"),
        ),
      ).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );

  it(
    "never calls what we offer a filter, in any language",
    () => {
      const files = walk(SRC, isTranslationFile);
      expect(
        offenders(
          files,
          OWN_FILTER_RULES,
          ({ path, line }) =>
            NOT_ABOUT_US.some((entry) => entry.path.test(path)) ||
            OTHER_VENDOR.test(line),
        ),
      ).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );

  it(
    "pages never re-implement media or token pricing",
    () => {
      const files = walk(SRC, isPageSource);
      expect(files.length).toBeGreaterThan(50);
      const found = offenders(files, PAGE_RULES, ({ line }) =>
        /^\s*(?:\*|\/\/)/.test(line),
      );
      expect(found).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );

  it(
    "every allowlisted path still exists",
    () => {
      const files = walk(SRC, isTranslationFile).map(repoPath);
      const stale = COPY_ALLOWLIST.filter(
        (entry) => !files.some((rel) => rel.startsWith(entry.path)),
      ).map((entry) => entry.path);
      expect(stale).toEqual([]);
    },
    SCAN_TIMEOUT_MS,
  );
});

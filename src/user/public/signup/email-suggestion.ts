const commonTypos: Readonly<Record<string, string>> = {
  "gmial.com": "gmail.com",
  "gmil.com": "gmail.com",
  "gmali.com": "gmail.com",
  "gamil.com": "gmail.com",
  "gmai.com": "gmail.com",
  "gmal.com": "gmail.com",
  "gnail.com": "gmail.com",
  "gmaill.com": "gmail.com",
  "gimail.com": "gmail.com",
  "gmail.co": "gmail.com",
  "gmail.cm": "gmail.com",
  "gmail.om": "gmail.com",
  // 7 letters, under the one-keystroke guess: a parked domain whose mail host
  // never answers, so a signup code sent there is given up after 12 hours.
  "153.com": "163.com",
  "hotmial.com": "hotmail.com",
  "hotmai.com": "hotmail.com",
  "hotmal.com": "hotmail.com",
  "homail.com": "hotmail.com",
  "hotamil.com": "hotmail.com",
  "hotmail.co": "hotmail.com",
  "yahooo.com": "yahoo.com",
  "yaho.com": "yahoo.com",
  "yhoo.com": "yahoo.com",
  "yahho.com": "yahoo.com",
  "yahoo.co": "yahoo.com",
  "outlok.com": "outlook.com",
  "outllook.com": "outlook.com",
  "outloook.com": "outlook.com",
  "otulook.com": "outlook.com",
  "outlook.co": "outlook.com",
  "iclod.com": "icloud.com",
  "iclound.com": "icloud.com",
  "icoud.com": "icloud.com",
  "icloud.co": "icloud.com",
  "protonmial.com": "protonmail.com",
  "protonmal.com": "protonmail.com",
};

/**
 * Major mailbox providers. A domain one keystroke away from one of them
 * (missing, extra, wrong or swapped letter) gets it suggested: the listed
 * typos above miss variants like iclound.com, which held signup codes in the
 * mail queue for days (prod 2026-12-19).
 */
const MAJOR_PROVIDER_DOMAINS: readonly string[] = [
  "gmail.com",
  "googlemail.com",
  "hotmail.com",
  "outlook.com",
  "icloud.com",
  "yahoo.com",
  "protonmail.com",
  "proton.me",
  "aol.com",
  "gmx.de",
  "gmx.net",
  "web.de",
  "t-online.de",
  "wp.pl",
  "onet.pl",
  "interia.pl",
  "o2.pl",
  "seznam.cz",
  "azet.sk",
  "libero.it",
  "orange.fr",
  "laposte.net",
  "yandex.ru",
  "mail.ru",
];
/** Real, separate providers within one keystroke of a major one. */
const REAL_NEAR_PROVIDERS: ReadonlySet<string> = new Set([
  "mail.com",
  "gmx.at",
  "gmx.ch",
  "gmx.com",
  "live.com",
  "hotmail.de",
  "hotmail.fr",
  "hotmail.it",
  "hotmail.es",
  "outlook.de",
  "outlook.fr",
  "outlook.it",
  "outlook.es",
  "yahoo.de",
  "yahoo.fr",
  "yahoo.it",
  "yahoo.es",
  "op.pl",
  "o2.cz",
  "me.com",
  "mac.com",
  "pm.me",
]);
/** Short domains are too close to each other for a one-keystroke guess. */
const MIN_FUZZY_DOMAIN_LENGTH = 8;

/** True when `a` becomes `b` with one insertion, deletion, substitution or swap. */
function isOneEditApart(a: string, b: string): boolean {
  if (a === b || Math.abs(a.length - b.length) > 1) {
    return false;
  }
  if (a.length === b.length) {
    const diffs: number[] = [];
    for (let index = 0; index < a.length; index++) {
      if (a[index] !== b[index]) {
        diffs.push(index);
        if (diffs.length > 2) {
          return false;
        }
      }
    }
    if (diffs.length === 1) {
      return true;
    }
    const [first = 0, second = 0] = diffs;
    return (
      diffs.length === 2 &&
      second === first + 1 &&
      a[first] === b[second] &&
      a[second] === b[first]
    );
  }
  const [shorter, longer] = a.length < b.length ? [a, b] : [b, a];
  let index = 0;
  while (index < shorter.length && shorter[index] === longer[index]) {
    index++;
  }
  return shorter.slice(index) === longer.slice(index + 1);
}

function nearestMajorProvider(domain: string): string | null {
  if (
    domain.length < MIN_FUZZY_DOMAIN_LENGTH ||
    MAJOR_PROVIDER_DOMAINS.includes(domain) ||
    REAL_NEAR_PROVIDERS.has(domain)
  ) {
    return null;
  }
  const matches = MAJOR_PROVIDER_DOMAINS.filter((provider) =>
    isOneEditApart(domain, provider),
  );
  return matches.length === 1 ? (matches[0] ?? null) : null;
}

/** Non-existent .com keyboard transpositions/extras (never real ccTLDs). */
const COM_TLD_TYPO = /\.(con|cmo|comm|cim|vom|xom|ocm|coim)$/;

export function suggestSignupEmail(input: string): string | null {
  const [local, domain, extra] = input.trim().split("@");
  if (!local || !domain || extra !== undefined) {
    return null;
  }
  const normalized = domain.toLowerCase();
  const suffixFixed = normalized.replace(COM_TLD_TYPO, ".com");
  const suggested = Object.hasOwn(commonTypos, suffixFixed)
    ? commonTypos[suffixFixed]
    : (nearestMajorProvider(suffixFixed) ?? suffixFixed);
  return suggested && suggested !== normalized ? `${local}@${suggested}` : null;
}

import "server-only";

import { lookup } from "node:dns/promises";
import { resolve } from "node:path";

import { fetchDirect } from "next-vibe/agent/tools/fetch-url-content/direct-fetch";
import {
  allowsPrivateTargets,
  isPrivateAddress,
  pinHttpRequest,
} from "next-vibe/core/utils/ssrf-guard";

const blockedPage =
  /<title>\s*(?:403|404|access denied|just a moment|page not found|before you continue)/i;
const emailPattern = /[\w.%+\-']+@[\w.-]+/g;
const youtubeAbout =
  /^https:\/\/www\.youtube\.com\/(?:@[\w.-]+|channel\/UC[\w-]+)\/about\/?$/;
const youtubeWatch = /^https:\/\/www\.youtube\.com\/watch\?v=[\w-]{11}$/;

function publishedAddress(page: string, address: string): boolean {
  const decoded = page
    .replace(/%[\da-f]{2}/gi, (token) =>
      String.fromCharCode(Number.parseInt(token.slice(1), 16)),
    )
    .replace(/&amp;/gi, "&")
    .replace(/&(?:commat|#64|#x40);|\\u0040|\\x40/gi, "@")
    .replace(/&#(?:46|x2e);/gi, ".");
  const obfuscated = [
    ...decoded.matchAll(/data-cfemail=["']([\da-f]+)["']/gi),
  ].map(([, token]) => {
    const [key, ...bytes] = Buffer.from(token ?? "", "hex");
    return key === undefined
      ? ""
      : Buffer.from(bytes.map((byte) => byte ^ key)).toString("utf8");
  });
  return [decoded, ...obfuscated].some((text) =>
    [...text.matchAll(emailPattern)].some(
      ([email]) => email.toLowerCase() === address.toLowerCase(),
    ),
  );
}

export async function verifyPublicEvidence(
  emailUrl: string,
  hookUrl: string,
  address: string,
  readPage: (url: string) => Promise<string | null> = readPublicEvidencePage,
  renderYouTube: (
    url: string,
    address: string,
  ) => Promise<boolean> = readYouTubeEvidence,
): Promise<boolean> {
  if (
    ![emailUrl, hookUrl].every((url) => {
      const parsed = URL.parse(url);
      return (
        parsed &&
        ["http:", "https:"].includes(parsed.protocol) &&
        !parsed.username &&
        !parsed.password &&
        !isPrivateAddress(parsed.hostname)
      );
    })
  ) {
    return false;
  }
  const source = await readPage(emailUrl);
  const hasPublishedAddress =
    Boolean(
      source && !blockedPage.test(source) && publishedAddress(source, address),
    ) ||
    (youtubeAbout.test(emailUrl) && (await renderYouTube(emailUrl, address)));
  if (!hasPublishedAddress) {
    return false;
  }
  if (emailUrl === hookUrl) {
    return true;
  }
  const hook = await readPage(hookUrl);
  return (
    Boolean(hook?.trim() && !blockedPage.test(hook)) ||
    (youtubeWatch.test(hookUrl) && (await renderYouTube(hookUrl, "")))
  );
}

async function readPublicEvidencePage(url: string): Promise<string | null> {
  const page = await fetchDirect(
    url,
    allowsPrivateTargets() ? publicEvidenceFetch : globalThis.fetch,
    12_000,
  );
  if (
    !page.ok ||
    URL.parse(page.currentUrl)?.hostname === "consent.youtube.com"
  ) {
    return null;
  }
  return page.html;
}

// Direct fetch permits private targets on dev and preview instances. Outreach
// verifies public evidence on those runners too, including each redirect hop.
const publicEvidenceFetch: typeof globalThis.fetch = Object.assign(
  async (
    input: string | URL | Request,
    init?: RequestInit,
  ): Promise<Response> => {
    const target = URL.parse(input instanceof Request ? input.url : input);
    if (!target || isPrivateAddress(target.hostname)) {
      return Promise.reject(new Error("Non-public outreach evidence target"));
    }
    const addresses = await lookup(target.hostname.replace(/^\[|\]$/g, ""), {
      all: true,
    });
    const first = addresses[0];
    if (!first || addresses.some(({ address }) => isPrivateAddress(address))) {
      return Promise.reject(new Error("Non-public outreach evidence address"));
    }
    const pinned = pinHttpRequest(target.href, first.address, init ?? {});
    // oxlint-disable-next-line restricted/no-raw-fetch -- external API: public evidence through the direct fetch lane
    return globalThis.fetch(pinned.url, pinned.init);
  },
  { preconnect: globalThis.fetch.preconnect },
);

// The private runner already owns this public, logged-out Chromium check.
// An absent private helper holds render-only evidence for review.
async function readYouTubeEvidence(
  url: string,
  address: string,
): Promise<boolean> {
  const script = resolve(
    "scratchpad",
    "ops-scripts",
    "outreach_youtube_proof.mjs",
  );
  try {
    const child = Bun.spawn(["node", script], {
      env: { PATH: process.env.PATH ?? "" },
      stdin: new TextEncoder().encode(`${url}\n${address}`),
      stdout: "ignore",
      stderr: "ignore",
    });
    return (await child.exited) === 0;
  } catch {
    return false;
  }
}

import {
  AI_PLATFORMS_LIST_DARK,
  AI_PLATFORMS_LIST_LIGHT,
} from "./ai-platforms-list-badge-assets";
import {
  POSTMAKE_BADGE_DARK,
  POSTMAKE_BADGE_LIGHT,
} from "./postmake-badge-assets";

/**
 * Directory badges shown in the story footer ("Featured on").
 *
 * Several directories list us for free only while their badge or a crawlable
 * link to them stays on the site. Keep each entry's href, rel and image
 * exactly as the directory's official snippet asks; removing one can get the
 * listing dropped.
 */

interface FeaturedOnBase {
  /** Stable key */
  slug: string;
  /** Directory name, used as link title (and label for text links) */
  name: string;
  /** Exact link target from the directory's snippet */
  href: string;
  /** rel the directory requires; most free tiers want a followed link */
  rel: string;
}

interface FeaturedOnImageBadge extends FeaturedOnBase {
  kind: "image";
  /** Hotlinked badge image (light theme, or the only variant) */
  img: string;
  /** Optional dark-theme variant */
  imgDark?: string;
  /**
   * Self-hosted copies shown when a hotlinked `img`/`imgDark` fails to load.
   * Only for directories whose verifier requires the hotlinked URL in the
   * HTML: the server-rendered src stays theirs, the copy covers their outage.
   */
  fallbackImg?: { light: string; dark?: string; preloadLight?: boolean };
  alt: string;
  /** Skip the dimmed idle opacity (a directory's verifier treats it as hidden) */
  fullOpacity?: boolean;
  /** Small text link under the badge that the directory's snippet requires */
  companion?: { name: string; href: string; rel: string };
  /** Intrinsic size, used for the aspect ratio so the row never shifts */
  width: number;
  height: number;
}

interface FeaturedOnTextLink extends FeaturedOnBase {
  kind: "text";
}

interface TopAiToolsBadge extends FeaturedOnBase {
  kind: "topaitools4u";
  img: string;
  fallbackImg: { light: string };
  accessibleLabel: string;
  caption: string;
}

// Keep the verified hotlink on the initial image. The bundled copy can be
// decoded even if the same outage also interrupts requests to our asset host.
const TOP_AI_TOOLS_FALLBACK = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><rect width="64" height="64" rx="18" fill="#020617"/><path d="M11.5 48L23.1 16H30.3L42 48H34.7L32.5 41.5H21L18.8 48H11.5ZM23 35.5H30.5L26.8 24.3L23 35.5Z" fill="white"/><rect x="42.5" y="20" width="6.5" height="28" rx="3.25" fill="white"/><path d="M45.75 10L52.5 26.25L45.75 22.5L39 26.25L45.75 10Z" fill="#10B981"/></svg>',
)}`;

const ROOZNA_FALLBACK = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="50" viewBox="0 0 200 50">
      <rect width="199" height="49" x="0.5" y="0.5" rx="8" fill="#FFFFFF" stroke="#E2E8F0" stroke-width="1"/>
      <g transform="translate(12, 9) scale(0.32)">
        <g clip-path="url(#roozna-clip-unbottled-ai)">
          <rect x="0.0684525" y="50.2638" width="70.987" height="69.0858" rx="18.3072" transform="rotate(-45 0.0684525 50.2638)" stroke="#FE5B00" stroke-width="14.2389" fill="none"/>
          <rect x="43.9046" y="43.9045" width="11.1877" height="11.1877" rx="5.59387" fill="#FE5B00"/>
          <rect x="69.3312" y="44.9216" width="6.1024" height="6.1024" rx="3.0512" fill="#FE5B00"/>
          <rect x="43.9046" y="78.4849" width="8.13654" height="8.13654" rx="4.06827" fill="#FE5B00"/>
          <rect x="33.7339" y="17.4608" width="8.13654" height="8.13654" rx="4.06827" fill="#FE5B00"/>
          <rect x="47.9728" y="13.3926" width="3.0512" height="33.5632" fill="#FE5B00"/>
          <rect x="20.512" y="34.3421" width="3.0512" height="33.5632" transform="rotate(-60 20.512 34.3421)" fill="#FE5B00"/>
          <rect x="47.9728" y="48.4813" width="3.0512" height="33.5632" transform="rotate(-30 47.9728 48.4813)" fill="#FE5B00"/>
        </g>
        <defs>
          <clipPath id="roozna-clip-unbottled-ai">
            <rect width="100" height="100" fill="white"/>
          </clipPath>
        </defs>
      </g>
      <g font-family="-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" text-anchor="start">
        <text x="50" y="20" font-size="10" font-weight="600" fill="#6B7280" letter-spacing="0.5">FEATURED ON</text>
        <text x="50" y="38" font-size="16" font-weight="700" fill="#1a1a1a">Roozna</text>
      </g>
    </svg>`,
)}`;

const BUILD_FOR_PEOPLE_FALLBACK = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="190" height="36" viewBox="0 0 190 36" role="img" aria-label="Listed on BuildForPeople"><title>Listed on BuildForPeople</title><rect width="190" height="36" rx="8" fill="#191919"/><rect x="0.5" y="0.5" width="189" height="35" rx="7.5" fill="none" stroke="#ffffff" stroke-opacity="0.18"/><text x="14" y="15" fill="#c9c9c9" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="9" letter-spacing="0.6">LISTED ON</text><text x="14" y="28" fill="#ffffff" font-family="system-ui,-apple-system,Segoe UI,Roboto,sans-serif" font-size="13" font-weight="700">BuildForPeople</text><circle cx="170" cy="18" r="7" fill="none" stroke="#ffffff" stroke-width="1.6"/><path d="M166.8 18.2l2.2 2.2 4.2-4.6" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
)}`;

const DEV_TOOLS_DIR_BADGE = `data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="182" height="46" viewBox="0 0 182 46">
    <rect x="1" y="1" width="180" height="44" rx="9" fill="white" stroke="#c4c1ba" stroke-width="1.5"/>
    <rect x="12" y="10" width="26" height="26" rx="7" fill="#7c3aed" fill-opacity="0.08"/>
    <path d="M21 16a1.5 1.5 0 00-1.5 1.5v2a1.5 1.5 0 001.5 1.5h2a1.5 1.5 0 001.5-1.5v-2A1.5 1.5 0 0023 16h-2zm0 6a1.5 1.5 0 00-1.5 1.5v2A1.5 1.5 0 0021 27h2a1.5 1.5 0 001.5-1.5v-2A1.5 1.5 0 0023 22h-2zm6-4.5A1.5 1.5 0 0128.5 16h2a1.5 1.5 0 011.5 1.5v2a1.5 1.5 0 01-1.5 1.5h-2A1.5 1.5 0 0127 19.5v-2zm2.5 5a.75.75 0 01.75.75v.75h.75a.75.75 0 010 1.5h-.75v.75a.75.75 0 01-1.5 0v-.75h-.75a.75.75 0 010-1.5h.75v-.75a.75.75 0 01.75-.75z" fill="#7c3aed"/>
    <text x="102" y="17.5" text-anchor="middle" fill="#94938e" font-family="system-ui,-apple-system,sans-serif" font-size="8" font-weight="500" letter-spacing="0.8">FEATURED ON</text>
    <text x="102" y="33" text-anchor="middle" fill="#1a1a1a" font-family="system-ui,-apple-system,sans-serif" font-size="14" font-weight="700" letter-spacing="-0.3">TheDevToolsDir</text>
    <circle cx="164" cy="23" r="5" fill="#7c3aed" fill-opacity="0.1"/>
    <path d="M161.5 23.2l1.8 1.8 3.2-3.2" stroke="#7c3aed" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  </svg>`,
)}`;

export type FeaturedOnBadge =
  | FeaturedOnImageBadge
  | FeaturedOnTextLink
  | TopAiToolsBadge;

/**
 * Images are self-hosted under /public/badges (copies of each directory's
 * official badge), so visitors never load third-party images from our footer.
 * The directories' checkers look for the link to them, which stays exact.
 * Researched 2026-11-17 and 2026-12-03 (snippets and rules per directory:
 * scratchpad/outreach/badge-directories-1203/REPORT.md). Not added (yet):
 * badges whose href is our listing page, which only exists after submit or
 * approval (TheSaaSDir, EffectHub, neeed, Turbo0,
 * toolfame, SaaS.fyi, microsaas.directory), directories that explicitly
 * reject AI companion or NSFW chatbot products (IndexOf.AI, AI Launch Space,
 * AITrustList, DokeyAI, devpages.io), DokeyAI also links a third party,
 * Startup Fast (wants a 150x44 image on every page), Vantaige (rejects
 * uncensored tools).
 */
export const FEATURED_ON_BADGES: readonly FeaturedOnBadge[] = [
  // Already listed
  {
    kind: "image",
    slug: "buildforpeople",
    name: "BuildForPeople",
    href: "https://buildforpeople.dev/p/next-vibe",
    rel: "noopener",
    img: "https://buildforpeople.dev/badge/next-vibe.svg",
    fallbackImg: { light: BUILD_FOR_PEOPLE_FALLBACK },
    alt: "Listed on BuildForPeople",
    width: 190,
    height: 36,
  },
  {
    kind: "image",
    slug: "aitoolscapital",
    name: "AI Tools Capital",
    href: "https://aitoolscapital.com/tools/unbottled-ai?utm_source=badge&utm_medium=referral&utm_campaign=featured_badge",
    rel: "noopener",
    img: "/images/badges/aitoolscapital-light.svg",
    imgDark: "/images/badges/aitoolscapital-dark.svg",
    alt: "Featured on AI Tools Capital",
    width: 260,
    height: 60,
  },
  {
    kind: "text",
    slug: "kisyndikat",
    name: "KI-Syndikat",
    href: "https://www.ki-syndikat.de/",
    rel: "noopener",
  },
  {
    // Approved 2026-12-16; goes live once their nightly check sees this
    // followed, server-rendered link naming ShapelessAI on the homepage.
    kind: "text",
    slug: "shapelessai",
    name: "ShapelessAI",
    href: "https://shapelessai.com/ai-tools/unbottled-ai?utm_source=unbottled.ai",
    rel: "noopener noreferrer",
  },
  {
    // Launched 2026-12-16; a followed link back earns the dofollow listing link.
    kind: "text",
    slug: "everyai",
    name: "EveryAI",
    href: "https://every-ai.com/tool/unbottled-ai-ye81b2go/",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "alleki",
    name: "alleKI",
    href: "https://alleki.de/ki-tool/unbottled-ai/",
    rel: "noopener",
  },
  // Free listing requires the badge or a followed link
  {
    kind: "text",
    slug: "opensourcealternative-dev",
    name: "Open Source Alternative",
    href: "https://opensourcealternative.dev/",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "thankjohn",
    name: "Thank John",
    href: "https://www.thankjohn.com/",
    rel: "noopener",
  },
  {
    kind: "topaitools4u",
    slug: "topaitools4u",
    name: "TopAITools4U",
    href: "https://www.topaitools4u.site",
    rel: "noopener",
    img: "https://www.topaitools4u.site/logo.svg",
    fallbackImg: { light: TOP_AI_TOOLS_FALLBACK },
    // Text from the publisher's official badge embed.
    accessibleLabel: "Listed on TopAITools4U",
    caption: "Listed on",
  },
  {
    kind: "image",
    slug: "opensourcealternatives",
    name: "Open Source Alternatives",
    href: "https://www.opensourcealternatives.to",
    rel: "noopener",
    img: "/images/badges/opensourcealternatives.svg",
    alt: "As seen on Open Source Alternatives",
    width: 378,
    height: 28,
  },
  {
    kind: "text",
    slug: "pickopensource",
    name: "PickOpenSource",
    href: "https://pickopensource.com",
    rel: "noopener",
  },
  {
    kind: "image",
    slug: "dang",
    name: "DANG!",
    href: "https://dang.ai",
    rel: "noopener",
    img: "/images/badges/dang-light.png",
    imgDark: "/images/badges/dang-dark.png",
    alt: "Verified on DANG!",
    width: 550,
    height: 198,
  },
  {
    kind: "image",
    slug: "postmake",
    name: "Postmake",
    href: "https://postmake.io/submit",
    rel: "noopener",
    img: POSTMAKE_BADGE_LIGHT,
    imgDark: POSTMAKE_BADGE_DARK,
    alt: "Featured on the Postmake directory",
    width: 606,
    height: 192,
  },
  {
    // Text link: their SVG badge depends on a web font, so in an <img> the
    // label overlaps the star. A plain followed link is accepted.
    kind: "text",
    slug: "101aitools",
    name: "101 AI Tools",
    href: "https://101aitools.com",
    rel: "noopener",
  },
  {
    kind: "image",
    slug: "toolpilot",
    name: "ToolPilot",
    href: "https://www.toolpilot.ai",
    rel: "noopener",
    img: "/images/badges/toolpilot-light.png",
    imgDark: "/images/badges/toolpilot-dark.png",
    alt: "Featured on ToolPilot",
    width: 300,
    height: 66,
  },
  {
    kind: "image",
    slug: "whatsthebigdata",
    name: "What's the Big Data",
    href: "https://whatsthebigdata.com/ai-tools/",
    rel: "noopener",
    img: "/images/badges/whatsthebigdata.jpg",
    alt: "Whatsthebigdata AI Tools Directory",
    width: 1024,
    height: 331,
  },
  {
    // Free launch (scheduled week of 2027-03-08) publishes only while this
    // badge link is on the site; their checker fetches https://unbottled.ai.
    kind: "image",
    slug: "scrolllaunch",
    name: "ScrollLaunch",
    href: "https://www.scrolllaunch.com/products/unbottled-ai?ref=badge",
    rel: "noopener",
    img: "/images/badges/scrolllaunch-light.svg",
    imgDark: "/images/badges/scrolllaunch-dark.svg",
    alt: "unbottled.ai - Featured on ScrollLaunch",
    width: 220,
    height: 48,
  },
  {
    // Free listing (submitted 2026-11-26) stays pending until their checker
    // finds this badge link on https://unbottled.ai. Snippet from the AAD
    // dashboard ("Free listing badge").
    kind: "image",
    slug: "aiagentsdirectory",
    name: "AI Agents Directory",
    href: "https://aiagentsdirectory.com",
    rel: "noopener",
    img: "/images/badges/aiagentsdirectory.svg",
    alt: "Featured on AI Agents Directory",
    width: 200,
    height: 50,
  },
  {
    // Free listing (accepted by James 2026-11-27) is verified on
    // https://agenthunter.io/submit by a followed link to agenthunter.io on
    // this site. Href is their official embed link (utm campaign = our name).
    kind: "text",
    slug: "agenthunter",
    name: "AgentHunter",
    href: "https://www.agenthunter.io?utm_source=badge&utm_medium=embed&utm_campaign=unbottled-ai",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "aitooltrek",
    name: "AI Tool Trek",
    href: "https://aitooltrek.com",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "t0ai",
    name: "T0AI",
    href: "https://t0ai.com",
    rel: "noopener",
  },
  {
    // launched.tools free listing: their embed is an inline-styled link; a plain
    // link to the listing page is what the badge verifier looks for.
    kind: "text",
    slug: "launchedtools",
    name: "launched.tools",
    href: "https://launched.tools/tools/unbottled-ai",
    rel: "noopener",
  },
  {
    // DevToolLab free listing (submitted 2026-11-28): their verifier flagged
    // the text link as "hidden" (our badge links are rendered at 75% opacity),
    // so this one is their official image badge at full opacity.
    kind: "image",
    slug: "devtoollab",
    name: "DevToolLab",
    href: "https://devtoollab.com/ai-tools",
    rel: "noopener",
    img: "/images/badges/devtoollab.svg",
    alt: "Featured on DevToolLab",
    width: 180,
    height: 56,
    fullOpacity: true,
  },
  {
    // Companaya independent review (live 2026-11-26): requests a followed
    // "Trusted Review Partner" backlink on our site; no official image badge.
    kind: "text",
    slug: "companaya",
    name: "Companaya",
    href: "https://companaya.com/companion/unbottled-ai-review/",
    rel: "noopener",
  },
  // Free listings that require their badge or a followed link (2026-12-03).
  // Href, rel and image follow each directory's official snippet.
  {
    kind: "image",
    slug: "aiwizard",
    name: "aiwizard AI tools directory",
    href: "https://www.aiwizard.ai/",
    rel: "noopener",
    img: "/images/badges/aiwizard-light.svg",
    imgDark: "/images/badges/aiwizard-dark.svg",
    alt: "Featured on aiwizard, the AI tools directory",
    width: 250,
    height: 54,
  },
  {
    kind: "image",
    slug: "nicklaunches",
    name: "Nick Launches",
    href: "https://nicklaunches.com/",
    rel: "noopener",
    img: "/images/badges/nicklaunches-light.png",
    imgDark: "/images/badges/nicklaunches-dark.png",
    alt: "Featured on Nick Launches",
    width: 480,
    height: 112,
  },
  {
    // Their snippet sets rel="dofollow" (not a real rel value, kept as given
    // in case their scanner matches it). Light variant only.
    kind: "image",
    slug: "sumodir",
    name: "SumoDir",
    href: "https://sumodir.com",
    rel: "dofollow",
    img: "/images/badges/sumodir.png",
    alt: "Featured on SumoDir",
    width: 834,
    height: 226,
  },
  {
    kind: "image",
    slug: "dododirectory",
    name: "DodoDirectory",
    href: "https://dododirectory.com",
    rel: "noopener",
    img: "/images/badges/dododirectory-light.png",
    imgDark: "/images/badges/dododirectory-dark.png",
    alt: "Featured on DodoDirectory",
    width: 834,
    height: 226,
  },
  {
    kind: "image",
    slug: "deeplaunch",
    name: "DeepLaunch.io",
    href: "https://deeplaunch.io",
    rel: "noopener",
    img: "/images/badges/deeplaunch-light.svg",
    imgDark: "/images/badges/deeplaunch-dark.svg",
    alt: "Featured on DeepLaunch.io",
    width: 153,
    height: 44,
  },
  {
    kind: "image",
    slug: "superlaunch",
    name: "Super Launch",
    href: "https://super-launch.app",
    rel: "noopener",
    img: "/images/badges/superlaunch-light.svg",
    imgDark: "/images/badges/superlaunch-dark.svg",
    alt: "Featured on Super Launch",
    width: 153,
    height: 44,
  },
  {
    kind: "image",
    slug: "dofollowtools",
    name: "Dofollow.Tools",
    href: "https://dofollow.tools",
    rel: "noopener",
    img: "/images/badges/dofollowtools-light.svg",
    imgDark: "/images/badges/dofollowtools-dark.svg",
    alt: "Featured on Dofollow.Tools",
    width: 153,
    height: 44,
  },
  {
    kind: "image",
    slug: "bestsky",
    name: "BestskyTools",
    href: "https://bestsky.tools/?utm_source=badge",
    rel: "noopener",
    img: "/images/badges/bestsky-light.svg",
    imgDark: "/images/badges/bestsky-dark.svg",
    alt: "Featured on BestskyTools",
    width: 130,
    height: 42,
  },
  {
    kind: "image",
    slug: "bestai",
    name: "Best-AI.org",
    href: "https://best-ai.org",
    rel: "noopener",
    img: "/images/badges/bestai-light.png",
    imgDark: "/images/badges/bestai-dark.png",
    alt: "Listed on Best-AI.org",
    width: 400,
    height: 96,
  },
  {
    // Fazier builds the href from our hostname (launch page).
    kind: "image",
    slug: "fazier",
    name: "Fazier",
    href: "https://fazier.com/launches/unbottled.ai",
    rel: "noopener",
    img: "/images/badges/fazier-light.svg",
    imgDark: "/images/badges/fazier-dark.svg",
    alt: "Fazier badge",
    width: 182,
    height: 43,
  },
  {
    // tools.cafe: light.svg is the cream chip, dark.svg the dark chip; each
    // matches the page theme of the same name.
    kind: "image",
    slug: "toolscafe",
    name: "tools.cafe",
    href: "https://tools.cafe",
    rel: "noopener noreferrer",
    img: "/images/badges/toolscafe-light.svg",
    imgDark: "/images/badges/toolscafe-dark.svg",
    alt: "Listed on tools.cafe",
    width: 256,
    height: 80,
  },
  {
    // Les IA accepts a nofollow badge; their snippet ships with it.
    kind: "image",
    slug: "lesia",
    name: "Les IA",
    href: "https://www.les-ia.fr",
    rel: "noopener noreferrer nofollow",
    img: "/images/badges/lesia-light.svg",
    imgDark: "/images/badges/lesia-dark.svg",
    alt: "Découvrez Les IA",
    width: 160,
    height: 48,
  },
  {
    // Launch Llama free badge (listing live 2026-12-03, nofollow until the
    // badge is on the site): links our listing, plus the small "Launch MCP"
    // companion link their snippet puts under the image. Image is their
    // "dark" variant (colored, transparent corners), downscaled to 300x80.
    kind: "image",
    slug: "launchllama",
    name: "Launch Llama Tools",
    href: "https://tools.launchllama.co/products/unbottled-ai",
    rel: "noopener noreferrer",
    img: "/images/badges/launchllama.png",
    alt: "Launch Llama Tools",
    width: 300,
    height: 80,
    companion: {
      name: "Launch MCP",
      href: "https://launchmcp.co/?utm_source=badge&utm_medium=referral",
      rel: "noopener noreferrer",
    },
  },
  {
    kind: "text",
    slug: "aixlist",
    name: "AIXList",
    href: "https://aixlist.com/",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "aitoolzdir",
    name: "AI Toolz Dir",
    href: "https://www.aitoolzdir.com",
    rel: "noopener",
  },
  {
    // Twelve Tools allows a plain link instead of their badge.
    kind: "text",
    slug: "twelvetools",
    name: "Twelve Tools",
    href: "https://twelve.tools",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "unodirectory",
    name: "uno directory",
    href: "https://uno.directory",
    rel: "noopener",
  },
  {
    // DevHub free launch needs this badge verified. Their snippet uses
    // target=_blank with noopener noreferrer.
    kind: "image",
    slug: "devhub",
    name: "DevHub",
    href: "https://devhub.best/projects/unbottled-ai?utm_source=badge",
    rel: "noopener noreferrer",
    img: "/images/badges/devhub.svg",
    alt: "Featured on DevHub",
    width: 150,
    height: 44,
  },
  {
    // FeaturedLane "Check badge and publish" fetches https://unbottled.ai.
    kind: "image",
    slug: "featuredlane",
    name: "FeaturedLane",
    href: "https://www.featuredlane.com/tool/unbottled-uncensored-ai-chat-128-models?ref=badge",
    rel: "noopener",
    img: "/images/badges/featuredlane.svg",
    alt: "FeaturedLane",
    width: 220,
    height: 54,
  },
  {
    // IndieLaunch free listing needs the badge verified on the homepage.
    kind: "image",
    slug: "indielaunch",
    name: "IndieLaunch",
    href: "https://indielaunch.dev/?ref=badge",
    rel: "noopener",
    img: "/images/badges/indielaunch.svg",
    alt: "Featured on IndieLaunch",
    width: 200,
    height: 54,
  },
  {
    // Spot Startups priority tier (free, dofollow) verifies this badge link.
    // Their snippet uses target=_blank and a light SVG (167x44 intrinsic).
    kind: "image",
    slug: "spotstartups",
    name: "Spot Startups",
    href: "https://spotstartups.com",
    rel: "noopener",
    img: "/images/badges/spotstartups.svg",
    alt: "Featured on Spot Startups - A Free Product Hunt Alternative",
    width: 167,
    height: 44,
  },
  {
    // Free DodoLaunch listing: the badge link makes it dofollow (12-04).
    kind: "image",
    slug: "dodolaunch",
    name: "DodoLaunch",
    href: "https://dodolaunch.com/p/unbottled-ai?ref=badge",
    rel: "noopener",
    img: "/images/badges/dodolaunch.svg",
    alt: "unbottled.ai on DodoLaunch",
    width: 200,
    height: 54,
  },
  {
    // Free Supaaah listing: homepage badge moves ahead of non-badge queue
    // and adds +2/day ranking score toward weekly top-3 dofollow (12-05).
    kind: "image",
    slug: "supaaah",
    name: "Supaaah",
    href: "https://supaaah.com/products/unbottled-ai",
    rel: "noopener",
    img: "/images/badges/supaaah.svg",
    alt: "unbottled.ai on Supaaah",
    width: 220,
    height: 56,
  },
  {
    kind: "text",
    slug: "toolsify",
    name: "Toolsify AI Tools Directory",
    href: "https://toolsify.ai/",
    rel: "noopener",
  },
  {
    kind: "text",
    slug: "aiguideshub",
    name: "AI Guides Hub",
    href: "https://aiguideshub.com/",
    rel: "noopener",
  },
  // dir1206: free listings that go live once this dofollow badge is on the site
  {
    kind: "image",
    slug: "theaitoolsdir",
    name: "TheAIToolsDir",
    href: "https://theaitoolsdir.com/product/unbottledai?ref=badge",
    rel: "dofollow",
    img: "/images/badges/theaitoolsdir.svg",
    alt: "Featured on TheAIToolsDir",
    width: 182,
    height: 46,
  },
  {
    kind: "image",
    slug: "indielineup",
    name: "IndieLineup",
    href: "https://indielineup.com/product/unbottledai/",
    rel: "dofollow",
    img: "/images/badges/indielineup.svg",
    alt: "Featured on IndieLineup",
    width: 182,
    height: 46,
  },
  {
    kind: "image",
    slug: "saaslineup",
    name: "SaaSLineup",
    href: "https://saaslineup.com/product/unbottledai/",
    rel: "dofollow",
    img: "/images/badges/saaslineup.svg",
    alt: "Featured on SaaSLineup",
    width: 182,
    height: 46,
  },
  {
    kind: "image",
    slug: "thedevtoolsdir",
    name: "TheDevToolsDir",
    href: "https://thedevtoolsdir.com/product/unbottledai/",
    rel: "dofollow",
    img: DEV_TOOLS_DIR_BADGE,
    alt: "Featured on TheDevToolsDir",
    width: 182,
    height: 46,
  },
  {
    kind: "image",
    slug: "thedevtoolsindex",
    name: "TheDevToolsIndex",
    href: "https://thedevtoolsindex.com/product/unbottledai/",
    rel: "dofollow",
    img: "/images/badges/thedevtoolsindex.svg",
    alt: "Featured on TheDevToolsIndex",
    width: 182,
    height: 46,
  },
  {
    kind: "image",
    slug: "thedevtoolslist",
    name: "TheDevToolsList",
    href: "https://thedevtoolslist.com/product/unbottledai/",
    rel: "dofollow",
    img: "/images/badges/thedevtoolslist.svg",
    alt: "Featured on TheDevToolsList",
    width: 182,
    height: 46,
  },
  {
    kind: "image",
    slug: "themicrosaasdir",
    name: "TheMicroSaaSDir",
    href: "https://themicrosaasdir.com/product/unbottledai/",
    rel: "dofollow",
    img: "/images/badges/themicrosaasdir.svg",
    alt: "Featured on TheMicroSaaSDir",
    width: 182,
    height: 46,
  },
  // dir1206: Chatbots.org wants a public link to chatbots.org before it lists us
  {
    kind: "text",
    slug: "chatbotsorg",
    name: "Chatbots.org",
    href: "https://chatbots.org",
    rel: "noopener",
  },
  {
    kind: "image",
    slug: "aitoolsprime",
    name: "AI Tools Prime",
    href: "https://www.aitoolsprime.com?utm_source=badge&utm_medium=referral&utm_campaign=featured_badge",
    rel: "noopener",
    img: "https://www.aitoolsprime.com/badges/aitoolsprime-badge.png",
    fallbackImg: {
      light: "/images/badges/aitoolsprime.png",
      preloadLight: true,
    },
    alt: "Featured on AI Tools Prime",
    width: 175,
    height: 50,
  },
  // Free LaunchNest listing (claimed 2026-12-07): their verifier requires
  // hotlinking launchnest.io's badge URLs (verify at launchnest.io/badges
  // after deploy). Their badge host answers slowly or not at all at times
  // (prod 2026-12-08: no response after 38.6 s, a 500 on HEAD), so a
  // self-hosted copy of the same badge replaces a failed load.
  {
    kind: "image",
    slug: "launchnest",
    name: "LaunchNest",
    href: "https://launchnest.io/p/unbottled-ai",
    rel: "noopener",
    img: "https://launchnest.io/badge/unbottled-ai.svg?variant=featured&theme=light",
    imgDark: "https://launchnest.io/badge/unbottled-ai.svg?variant=featured",
    fallbackImg: {
      light: "/images/badges/launchnest-light.svg",
      dark: "/images/badges/launchnest-dark.svg",
    },
    alt: "unbottled.ai on LaunchNest",
    width: 590,
    height: 150,
  },
  // AI Platforms List listing (https://aiplatformslist.com/tools/unbottled-ai/badge)
  {
    kind: "image",
    slug: "aiplatformslist",
    name: "AI Platforms List",
    href: "https://aiplatformslist.com/tools/unbottled-ai",
    rel: "noopener",
    img: AI_PLATFORMS_LIST_LIGHT,
    imgDark: AI_PLATFORMS_LIST_DARK,
    alt: "unbottled.ai on AI Platforms List",
    width: 214,
    height: 56,
  },
  // Free Roozna listing (submitted 2026-12-11, slug unbottled-ai): published
  // automatically once their crawler finds this exact snippet (dynamic badge
  // image hotlinked, visible). Self-hosted copy covers their image host.
  {
    kind: "image",
    slug: "roozna",
    name: "Roozna",
    href: "https://roozna.com/project/unbottled-ai",
    rel: "noopener",
    img: "https://roozna.com/api/badge/unbottled-ai",
    fallbackImg: { light: ROOZNA_FALLBACK },
    alt: "Featured on Roozna",
    width: 200,
    height: 50,
  },
  // Keep the official light embed in the server HTML for badge verification.
  // Dark mode uses the identical local SVG through theme resolution.
  {
    kind: "image",
    slug: "anotherdirectory",
    name: "Another Directory",
    href: "https://another.directory/tools/unbottled-ai",
    rel: "noopener",
    img: "https://another.directory/badges/listed-light.svg",
    imgDark: "/images/badges/anotherdirectory-dark.svg",
    fallbackImg: {
      light: "/images/badges/anotherdirectory-light.svg",
      dark: "/images/badges/anotherdirectory-dark.svg",
    },
    alt: "Listed on Another Directory",
    width: 214,
    height: 48,
  },
];

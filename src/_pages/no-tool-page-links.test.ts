/** Guard public pages and customer mail against links into the tools workspace. */

import { describe, expect, test } from "bun:test";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";

const SRC_ROOT = join(import.meta.dir, "..");

/** Directories that are the tools framework itself or generated output. */
const SKIPPED_DIRS: readonly string[] = [
  "generated",
  "app", // auto-generated Next.js shells
  join("_pages", "(tools)", "tools"),
  join("vibe", "help-tool"),
  join("vibe", "tooling"),
];

/** Files allowed to point at /tools, each with the reason. */
const ALLOWED_FILES: Record<string, string> = {
  // Admin-only redirect to system settings after the first admin login.
  [join("_pages", "(account)", "user", "(auth)", "login", "_components", "login-form.tsx")]:
    "admin-only",
  // Framework story page: shows the URL scheme of a tool as code, not a link.
  [join("_pages", "(unbottled)", "story", "_shared", "surface-snippets.ts")]:
    "framework code sample",
  // Enable Banking OAuth return: redirects the admin who started the consent
  // back to the admin-only bank-connections tool.
  [join(
    "finance",
    "bank-connections",
    "enable-banking",
    "callback",
    "repository.ts",
  )]: "admin-only",
  // X sign-in return: redirects the admin who started it back to the
  // admin-only X posts tool.
  [join("social", "x", "connect", "callback", "route.ts")]: "admin-only",
  // In-app notice to the owners and admins of a company: opens the payment run
  // that waits for their approval.
  [join(
    "payment",
    "bill",
    "payment-batch",
    "[batchId]",
    "shared",
    "approvers.ts",
  )]: "company admins only",
  // Names the pages of each module, so that they close with it. Not a link.
  [join("vibe", "core", "installation-modules", "catalog.ts")]:
    "list of pages",
  // This guard.
  [join("_pages", "no-tool-page-links.test.ts")]: "this file",
  // AGENTS.md generator: tells coding agents how to test endpoints.
  [join("vibe", "agent", "skills", "default-skills", "vibe-coder", "skill.ts")]:
    "agent instructions",
};

/** These call sites send operator notifications. Check their public links too. */
const ADMIN_MAIL_FILES = new Set([
  join("_pages", "(vibewerk)", "cloud", "shared", "team-mail.tsx"),
  join("analytics", "api-reliability", "provider-cap-alert", "repository.ts"),
  join("api-keys", "unlock", "review-mail.ts"),
  join("api-keys", "unlock", "status.ts"),
  join("contact", "email.tsx"),
  join("credits", "admin-add", "grant-audit.ts"),
  join("credits", "anti-farming", "alerts.ts"),
  join("credits", "limits", "mail.tsx"),
  join("credits", "public-cap", "alert", "repository.ts"),
  join("finance", "alert-mail.ts"),
  join("finance", "margin-guard", "mail.ts"),
  // One mail to the admins about a wave of automated signups.
  join("credits", "anti-farming", "signup-waves", "wave-mail.ts"),
  join("leads", "growth", "conversion-mail", "context.ts"),
  join("leads", "growth", "conversion-mail", "layout.ts"),
  // Every alert case mails the team in this one frame.
  join("messenger", "alert-cases", "report.ts"),
  join("newsletter", "subscribe", "email.tsx"),
  join("newsletter", "unsubscribe", "email.tsx"),
  join("payment", "risk", "hold-review", "sweep", "mail.ts"),
  join("payment", "risk", "review-alert.ts"),
  join("subscription", "churn-mail", "compose.ts"),
  join("subscription", "duplicate-membership.ts"),
  join("user", "public", "signup", "bounces", "provider-block.ts"),
  join("vibe", "agent", "chat", "moderation", "report-alert.ts"),
  join("vibe", "agent", "models", "model-catalog-scan", "report-email.tsx"),
  join("vibe", "logger", "error-monitor", "alert", "repository.ts"),
]);

const ADMIN_TOOL_URL_CALL = /\badminToolUrl\s*\(/;

/**
 * A path into our own /tools pages: `/${locale}/tools/x`, `/en-US/tools/x`,
 * `"/tools/x"`, `unbottled.ai/tools/x`. External sites (another domain's
 * /tools/) don't match.
 */
const TOOL_LINK_PATTERN =
  /(?:\$\{[^}]*\}|\/[a-z]{2}-[A-Z]{2,}|unbottled\.ai(?:\/[a-z]{2}-[A-Z]{2,})?|["'`(])\/tools\/[\w$<{]/;

/** Reading the current route is valid. Check any links on the same line. */
function hasToolLink(line: string): boolean {
  const withoutRouteChecks = line.replaceAll(
    /\bpathname\.endsWith\((["'`])\/tools\/[^"'`)]*\1\)/g,
    "",
  );
  return TOOL_LINK_PATTERN.test(withoutRouteChecks);
}

const SOURCE_EXTENSIONS = [".ts", ".tsx", ".md", ".txt", ".html"];

function isTestFile(path: string): boolean {
  return (
    /\.(e2e\.)?test\.tsx?$/.test(path) &&
    !path.endsWith("no-tool-page-links.test.ts")
  );
}

function collectFiles(dir: string, out: string[]): void {
  for (const name of readdirSync(dir)) {
    const full = join(dir, name);
    const rel = relative(SRC_ROOT, full);
    if (statSync(full).isDirectory()) {
      if (!SKIPPED_DIRS.includes(rel) && name !== "node_modules") {
        collectFiles(full, out);
      }
      continue;
    }
    if (SOURCE_EXTENSIONS.some((ext) => name.endsWith(ext))) {
      out.push(full);
    }
  }
}

/** Import specifiers mention folders named "tools" - not links. */
function isImportLine(line: string): boolean {
  return (
    /^\s*(?:import|export)\b.*from\s+["']/.test(line) ||
    /^\s*}\s*from\s+["']/.test(line) ||
    /(?:import|require)\(\s*["']/.test(line)
  );
}

function isCommentLine(line: string): boolean {
  return /^\s*(?:\/\/|\*|\/\*)/.test(line);
}

describe("no user-facing links to /tools/*", () => {
  test("src has no link into the tools console", () => {
    const files: string[] = [];
    collectFiles(SRC_ROOT, files);
    expect(files.length).toBeGreaterThan(100);

    const offenders: string[] = [];
    for (const file of files) {
      const rel = relative(SRC_ROOT, file);
      if (ALLOWED_FILES[rel] !== undefined || isTestFile(rel)) {
        continue;
      }
      const lines = readFileSync(file, "utf8").split("\n");
      lines.forEach((line, index) => {
        if (isImportLine(line) || isCommentLine(line)) {
          return;
        }
        if (
          hasToolLink(line) ||
          (!ADMIN_MAIL_FILES.has(rel) && ADMIN_TOOL_URL_CALL.test(line))
        ) {
          offenders.push(`src${sep}${rel}:${index + 1}: ${line.trim()}`);
        }
      });
    }
    expect(offenders).toEqual([]);
  });

  test("pattern catches the shapes that slipped through before", () => {
    const bad = [
      "href={`/${locale}/tools/api-keys`}",
      "href={`/${locale}/tools/${IMAGE_GEN_ALIAS}`}",
      'link: "/tools/notifications"',
      "see https://unbottled.ai/en-US/tools/models",
      "see https://unbottled.ai/en-GLOBAL/tools/users-view",
      "web: /en-US/tools/desktop-get-focused-window",
      'if (pathname.endsWith("/tools/a")) go("/tools/b")',
    ];
    const good = [
      'href: "https://aitoolscapital.com/tools/unbottled-ai"',
      "href={`/${locale}/user/api-keys`}",
      "Visitor pagination on /tools was broken.",
      "Plus a web page at /tools/<alias>",
      "if (!pathname.endsWith(`/tools/${alias}`)) {",
    ];
    for (const line of bad) {
      expect(hasToolLink(line)).toBe(true);
    }
    for (const line of good) {
      expect(hasToolLink(line)).toBe(false);
    }
  });
});

/* eslint-disable i18next/no-literal-string */
import "server-only";

import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import { VibeMode } from "next-vibe/env/env-util";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { promptToolFilter } from "../../ai-stream/system-prompt/tool-availability";
import type { SystemPromptFragment } from "../../ai-stream/system-prompt/types";
import { chatHasCortex } from "../../chat/config";
import { DESCRIBE_IMAGE_ALIAS } from "../../media/describe-image/constants";
import { BROWSER_NEW_PAGE_ALIAS } from "../browser/new-page/constants";
import {
  FETCH_FILE_LIMIT_MB,
  FETCH_URL_SHORT_ALIAS,
} from "../fetch-url-content/constants";
import { RUN_CODE_ALIAS } from "../run-code/constants";
import { WEB_SEARCH_ALIAS } from "./constants";

// ─── Fragment ──────────────────────────────────────────────────────────────────

export const webFragment: SystemPromptFragment = {
  id: "web",
  placement: "leading",
  priority: 120, // After core identity (10-90), before user-specific (250+)
  build: async (params) => {
    if (params.toolsDisabled) {
      return null;
    }
    const isAdmin =
      !params.user.isPublic &&
      params.user.roles.includes(UserPermissionRole.ADMIN);
    const vibeMode = envClient.NEXT_PUBLIC_VIBE_MODE;

    let hasBrowser = false;
    if (isAdmin) {
      try {
        const { browserEnv } =
          await import("next-vibe/agent/tools/browser/env");
        hasBrowser =
          vibeMode !== VibeMode.CLOUD ||
          browserEnv.CHROME_EXECUTABLE_PATH !== undefined;
      } catch {
        // Browser module not available
      }
    }

    // Name only tools this skill/favorite/folder may call: a skill without
    // describe_image followed this line and was refused (see tool-availability).
    const mayCall = await promptToolFilter(params);
    // A Cortex path named in a chat without one got cortex-write called in
    // incognito (prod 6at8xL0r).
    const hasCortex =
      !params.user.isPublic &&
      chatHasCortex({
        rootFolderId: params.rootFolderId,
        memoryDisabled: params.toolExecutionContext.memoryDisabled,
      });
    const cortexData = mayCall(FETCH_URL_SHORT_ALIAS)
      ? ` Get data files with \`${FETCH_URL_SHORT_ALIAS}\` and \`saveTo\` (e.g. \`{"url":"...csv","saveTo":"/documents/data/"}\`) first, then process them with \`${RUN_CODE_ALIAS}\` and link the download.`
      : "";
    const toolLines = [
      mayCall(WEB_SEARCH_ALIAS)
        ? `- \`${WEB_SEARCH_ALIAS}\` takes \`{"query":"search terms"}\`: a few search words for one question, so send one call per question and never a list or a briefing as the query. Put site, location, or topic in the query. Use \`includeNews\` for news and \`freshness\` for recency. There is no \`scope\` field.`
        : null,
      mayCall(FETCH_URL_SHORT_ALIAS)
        ? `- \`${FETCH_URL_SHORT_ALIAS}\` takes a public HTTP or HTTPS URL, such as \`{"url":"https://example.com/article"}\`. GET only: it reads public web pages or files and does not accept \`method\`, \`headers\`, or \`body\`. For a file stored in this chat, pass its /api/ link exactly as shown, without adding a domain. It cannot reach private or local addresses (localhost, 192.168.x.x, 10.x.x.x): when asked for one, say so without calling it. The optional \`query\` filters that page after fetching. ${params.user.isPublic ? "Saving a file to the Cortex (`saveTo`) needs a free account: leave it out, and say so when a guest asks for it." : `\`saveTo\` downloads up to ${FETCH_FILE_LIMIT_MB} MB. For larger files, look for a smaller extract or a filtered download.`}${mayCall(WEB_SEARCH_ALIAS) ? ` Never call \`${FETCH_URL_SHORT_ALIAS}\` without a \`url\`: to search the web, use \`${WEB_SEARCH_ALIAS}\` instead. Copy the URL from the user or a tool result. Do not compose a website or download address from memory: search for it first.` : ""} On a confirmed 401, 403, 404, or robots.txt refusal, use another public source that allows access. If the task requires that exact source, ask for a copy the user is allowed to share.`
        : null,
      mayCall(RUN_CODE_ALIAS)
        ? `- \`${RUN_CODE_ALIAS}\` runs Python (pandas, openpyxl, python-docx, pypdf, reportlab, matplotlib)${hasCortex ? " on Cortex files" : ""}: use it whenever the user wants a file made or converted (xlsx, docx, pdf, csv, chart) or data processed.${hasCortex ? cortexData : ""}`
        : params.user.isPublic
          ? "- Making files (xlsx, docx, pdf, csv, charts) or running code needs a free account. When a guest asks for that, say so plainly and invite them to sign up; do not try other tools for it."
          : null,
      `- For a chat attachment, use the attachment in the conversation.${
        mayCall(DESCRIBE_IMAGE_ALIAS)
          ? ` To inspect an attached image, pass its file reference to \`${DESCRIBE_IMAGE_ALIAS}\`.`
          : ""
      }`,
    ].filter((line): line is string => line !== null);

    const lines: string[] = [];

    lines.push(`## Web

Use these target arguments inside \`input\` when calling \`execute-tool\`:
${toolLines.join("\n")}`);

    if (hasBrowser && mayCall(BROWSER_NEW_PAGE_ALIAS)) {
      lines.push(`

Use \`${BROWSER_NEW_PAGE_ALIAS}\` for JavaScript-heavy or interactive pages. \`tool-help query=browser\` lists the browser tools.`);
    } else if (vibeMode === VibeMode.CLOUD) {
      lines.push(`
For JS-heavy sites or interactive pages, the local version of unbottled includes full browser automation.`);
    }

    return lines.join("");
  },
};

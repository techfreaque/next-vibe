import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { HEALTH_ALIAS } from "next-vibe/platforms/web/health/constants";

import { ChatModelId } from "../../../ai-stream/models";
import {
  CODING_AGENT_ALIAS,
  CODING_AGENT_INTERRUPT_ALIAS,
  CODING_AGENT_LIST_ALIAS,
  CODING_AGENT_SAY_ALIAS,
} from "../../../coding-agent/constants";
import { CORTEX_DELETE_ALIAS } from "../../../cortex/constants";
import { FETCH_URL_SHORT_ALIAS } from "../../../fetch-url-content/constants";
import { WEB_SEARCH_ALIAS } from "../../../web-search/constants";
import type { Skill } from "../../config";
import { tool } from "../../constants";
import {
  ContentLevel,
  IntelligenceLevel,
  ModelSelectionType,
  ModelSortDirection,
  ModelSortField,
  SkillCategory,
  SkillOwnershipType,
} from "../../enum";
import {
  AUDIO_VISION,
  IMAGE_GEN,
  MUSIC_GEN,
  STT,
  VIDEO_GEN,
  VOICE,
} from "../_shared/media-presets";
import { workspaceTools } from "../_shared/workspace-tools";

/**
 * The rules for everyone who works with this code, and the only source of
 * them: `vibe gen` writes AGENTS.md from this text, and it is the system prompt
 * of the vibe-coder skill. Every next-vibe user gets it, so nothing about one
 * installation belongs here. That goes to the gitignored AGENTS.local.md
 * (coding-agent/project-rules.ts).
 */
export const PROJECT_INSTRUCTIONS = `# Project Overview

**next-vibe** is an open-source SaaS framework (the spiritual successor to WordPress). One endpoint definition becomes a web page, a CLI command, an MCP tool, an AI-callable tool, a native screen and a cron job. The repository also contains **unbottled.ai**, an AI chat platform built on it: keep it, change it or replace it with your own app.

These are the rules for every coding agent. \`AGENTS.local.md\` next to this file holds what is true for one installation only: servers, accounts, schedules, the owner's decisions. It is optional and gitignored, and where the two disagree it wins, so read it now if it exists and you do not have it yet.

## Structure

A change that works and leaves the code messier is not done.

**Before you write**

- Name the module that owns the behaviour. Read how it already solves this. Extend that.
- One mechanism per job. Never add a second one beside an existing one: replace it, or use it.
- No special case for one caller, one user, one model or one incident. Fix the shared layer.
- No copies of logic, and no list by hand of what code can derive (models, prices, routes, locales).
- If the clean solution is bigger than your task, do not build a workaround. Say so and propose it.

**While you are there**

- Clean up what you touch: dead code, doubled logic, wrong place, misleading names, leftovers of older fixes. Prefer deleting to adding.
- Do not change what the task does not name in the look or behaviour of a screen. Propose it.
- A comment gives the reason in one sentence. The story belongs in the commit message.

**Where does this go?** Take the first line that fits.

| What you have                                             | Where it goes                                                                                               |
| --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| Something that already exists in a similar form           | Into that code, extended                                                                                    |
| An action or query for people, AI, CLI or cron            | An endpoint in the domain that owns the data. Any app could use it: \`src/vibe/<area>/\`. Only this app: \`src/<domain>/\` |
| The screen of an endpoint                                 | Its \`widget.tsx\`. \`/tools\` is built from the definitions: never write a page around a tool                    |
| A page with its own public address                        | \`src/_pages/<route>/\`: a thin shell with the route files and what only this page shows. It renders the widget of the feature |
| Code a page shares with a widget, a mail or another page  | The module of the feature. Nothing outside a page folder imports from it                                      |
| A component or hook without a subject                     | \`src/vibe/ui/\`                                                                                              |
| A public document such as \`/sitemap.xml\`                  | A normal endpoint mounted at the site root (\`docs/patterns/definition.md\`)                                  |
| A static file that needs a fixed public address           | \`public/\`                                                                                                   |
| A command, maintenance job or build step                  | A vibe tool in the owning module, not a file in \`scripts/\`                                                    |
| Output that can be made again, and anything that runs once | \`.tmp/\`. Never committed                                                                                     |
| Local data that must survive (databases, chats, sessions) | \`chat-data/\`                                                                                                |
| Server setup that must work while the app is down         | \`ha/\`                                                                                                       |
| None of these                                             | Propose a place. No new folder or file at the root, in \`src/\` or in \`src/vibe/\` on your own                   |

The framework (\`src/vibe/\`) never imports app code. Check with \`vibe deps --mode=boundaries\`.

## Definition of done

1. You have seen the result the way the person who asked sees it: browser, CLI output, the sent mail, the row. HTTP 200, an empty console or "should work" prove nothing.
2. \`vibe check <touched files>\` reports 0 errors, also old ones. The related tests are green. \`vibe gen\` has 0 warnings.
3. Server and client can differ (layouts, server components, context providers, lazy imports, build-time env, CSS). There the dev server is no proof: test a production build, or report "needs production proof" with the URL and what must be visible.
4. Every new text exists in every supported locale. Every number, price, model name and count comes from code.
5. Your browsers, servers, waiters and temporary files are gone.
6. The report says what changed, how you proved it, what is open and what is still ugly.

## Root causes

Every fix answers these five points in its report:

1. **Mechanism:** one sentence on what happens, with the row, log or line that proves it. "Probably" is not a cause.
2. **Cause of the cause:** why could it happen, and why did nothing catch it? Fix it there. A retry, a time window or an exception for this case is a patch.
3. **Siblings:** search the same pattern in every other path and fix the shared layer once.
4. **No hiding:** no lower log level, suppression window, raised alert threshold or automatic resolve, unless you prove that the event is no failure. Then change the shared layer for every caller.
5. **Intent:** when code, config and docs disagree, find out from the history which side is meant before you change either.

## Code rules

- **Runtime:** Bun. \`bun install\`, and commit \`bun.lock\` with \`package.json\`.
- **Web:** TanStack Start + Vite in dev, Next.js App Router in the production build.
- **Data:** Drizzle on PostgreSQL (or embedded PGlite with a \`file:\` URL), Zod schemas everywhere.
- **Patterns:** read the matching \`docs/patterns/*.md\` before you write a file of that type, and match the closest existing code.
- **Types:** no \`any\`, \`unknown\`, \`object\` or \`as X\`. Fix the schema, not the annotation.
- **Errors:** no \`throw\`. Return \`ResponseType<T>\` with \`success(data)\` or \`fail({ message, errorType })\` (\`src/vibe/core/route/response.schema.ts\`).
- **Enums:** \`createEnumOptions\` with i18n keys. DB columns are \`text()\` with an enum constraint, never \`pgEnum\`.
- **Definitions:** every \`createEndpoint()\` declares tags, successTypes, all 9 \`EndpointErrorTypes\` and examples. Labels and descriptions read well on every surface.
- **Widgets:** every endpoint a person can open has one \`widget.tsx\` for all platforms (\`docs/patterns/widget.md\`). Shared UI lives in its owner's widget. Embed foreign UI with \`EndpointsPage\` or \`navigation.push()\`.
- **Platform imports** go through \`next-vibe/ui/*\`. App code never imports \`next/*\`, \`expo-router\`, \`react-native\` or \`@tanstack/react-router\` (\`docs/patterns/next-vibe-ui.md\`).
- **No raw \`fetch()\`.** \`useEndpoint\` hooks in components, \`RouteExecuteRepository.runInProcessTyped(...)\` on the server, \`sendTestRequest\` in tests. Before login only \`RemoteTransport\` (\`src/vibe/remote-connection/transport.ts\`). For other companies' APIs add \`// oxlint-disable-next-line restricted/no-raw-fetch -- external API\`.
- **Text:** store ids or translation keys, translate when shown, in the viewer's locale. Whoever adds a key writes it in every locale, from the meaning and not word by word.
- **Links to \`/tools\`:** only in admin screens and mails to admins, with the record or filter filled in. Everything public links to a proper page.
- **Private data:** no server addresses, host names, account ids or customer data in the repository, and no personal data in requests to others. Read them from env or config. Examples use placeholders (\`203.0.113.x\`, \`example.com\`).

## Where Is What

| Path                        | What lives there                                                                                               |
| --------------------------- | -------------------------------------------------------------------------------------------------------------- |
| \`src/vibe/\`                 | The framework, imported as \`next-vibe/<area>/...\`                                                              |
| \`src/vibe/core/\`            | Endpoint definitions, route handling, i18n, permissions, generators                                            |
| \`src/vibe/agent/\`           | AI: \`ai-stream\` (the loop), \`chat\`, \`skills\`, \`cortex\` (memory and files), \`models\`, \`coding-agent\`, media generation |
| \`src/vibe/platforms/\`       | Surfaces: \`web\`, \`cli\`, \`mcp\`, \`react-native\`, \`electron\`, \`ai\`, \`vibe-frame\`                                    |
| \`src/vibe/ui/\`              | Cross-platform components and hooks                                                                            |
| \`src/vibe/unified-ui/\`      | Renders definitions as UI on every surface                                                                     |
| \`src/vibe/realtime/\`        | WebSocket channels, emitters, pubsub server                                                                    |
| \`src/vibe/remote-connection/\` | Connections between instances                                                                                 |
| \`src/vibe/database/\`        | DB setup, migrations, seeds, \`sql\`                                                                             |
| \`src/vibe/logger/\`          | Logger and error log                                                                                           |
| \`src/vibe/tasks/\`           | Cron tasks and task runner                                                                                     |
| \`src/vibe/tooling/\`         | \`check\`, dev server and builder, \`image-push\`, \`release\`, testing, \`vibe-deps\`                                 |
| \`src/<domain>/\`             | App domains, flat: \`user\`, \`leads\`, \`credits\`, \`payment\`, \`subscription\`, \`finance\`, \`inventory\`, \`v1\`, ...      |
| \`src/_pages/\`               | Pages. \`src/app/\` holds generated Next.js shims (\`"use custom"\` keeps a hand edit)                               |
| \`src/generated/\`            | Output of \`vibe gen\`. Never edit, except the files under Gotchas                                               |
| \`drizzle/\`                  | Migrations from \`vibe dgen\`                                                                                    |
| \`docs/patterns/\`, \`docs/guides/\` | One doc per file type, and how-tos                                                                        |
| \`ha/\`                       | Optional multi-server setup: routing, failover, monitoring (\`ha/README.md\`)                                      |

\`\`\`
src/<domain>/<feature>/
  definition.ts   createEndpoint(): schemas, field widgets, error types, examples
  repository.ts   DB and business logic, returns ResponseType<T>
  route.ts        endpointsHandler() connects definition and repository
  widget.tsx      UI for all platforms
  i18n/           index.ts + one folder per locale
  hooks.ts        useEndpoint wrapper, only if other modules use it
\`\`\`

## Instances

One checkout can run two local instances and reach any number of connected ones.

| Instance                       | CLI flag                                 | Role                                                                             |
| ------------------------------ | ---------------------------------------- | -------------------------------------------------------------------------------- |
| **Atlas**                      | _(none)_                                 | Development. Coding agents work here                                             |
| **Hermes**                     | \`--hermes\`                               | A second local instance with its own database (\`docker-compose.preview.yml\`), for daily use or preview |
| A connected one, by its label  | \`--remote=<id>\` (\`--thea\` = \`--remote=thea\`) | Any other installation, such as your production                              |

\`--hermes --remote=<id>\` uses the connection of Hermes and needs its database and a reachable peer.

| Server      | Command                          | PID file               | Log file               |
| ----------- | -------------------------------- | ---------------------- | ---------------------- |
| Atlas dev   | \`vibe dev\`                       | \`.tmp/.atlas.pid\`      | \`.tmp/.atlas.log\`      |
| Hermes dev  | \`vibe --hermes dev --watch=false\` | \`.tmp/.hermes-dev.pid\` | \`.tmp/.hermes-dev.log\` |
| Hermes prod | \`vibe rebuild\`                   | \`.tmp/.hermes.pid\`     | \`.tmp/.hermes.log\`     |

- Port: \`grep "^PORT:" <pid file>\`. A last log line \`--- server offline ---\` means stopped.
- Each role has one server per project. Starting it again replaces the running one, so check first and never replace one that others use.
- Dev servers hot-reload. The exceptions are under Gotchas.
- Hermes prod and connected instances: only for a task that names them. Production is read-only unless the task says otherwise, and never a place for tests. Raw \`sql\` over \`--remote\` is blocked on purpose.

## Commands

| Task                              | Command                                                                                                 |
| --------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Check, lint and format            | \`vibe check <touched files>\`. Never start \`tsgo\`, \`tsc\` or \`eslint\` directly                                   |
| Codegen                           | \`vibe gen\` (\`--force\` ignores the cache, \`--commit\` commits generated output that HEAD lacks)                |
| Migration                         | \`vibe dgen\`, review the SQL, then \`vibe migrate\` (Hermes only migrates: \`vibe --hermes migrate\`)                          |
| Seeds, SQL                        | \`vibe seed\`, \`vibe sql "SELECT ..."\` or \`--queryFile=<path>\`                                                |
| Tests                             | \`bun test --bail --isolate <file>\`                                                                        |
| Imports, dead code, wrong places  | \`vibe deps --mode=<unused\\|unused-symbols\\|unused-i18n\\|needs-move\\|cross-domain\\|boundaries\\|page-violations>\` |
| Find a tool, see its fields       | \`vibe tool-help <query>\`                                                                                  |
| Run any endpoint                  | \`vibe <alias> --field=value\` (\`-i\` interactive, \`-o json\`)                                                  |
| Launch and steer agents           | \`vibe coding-agent\`, \`coding-agent-list\`, \`coding-agent-say\`, \`coding-agent-interrupt\`, \`coding-agent-usage\`  |
| Build and roll out an image       | \`vibe image-push\` (\`ha/README.md\`)                                                                          |

## Workflow

- Check first that the problem still exists. Then explore, implement, prove, report.
- Go on until only a person can decide. Ask in text, never in a blocking dialog, and work on what is not blocked.
- A manual lookup, a repeated recipe or a confusing screen is a missing tool: improve the tool that owns it, or propose it.
- **New endpoint:** write the files, \`vibe gen\`, dev restart, prove it on CLI and in the browser.
- **Schema change:** \`vibe dgen\`, improve the SQL, migrate every local instance. Commit \`drizzle/<tag>.sql\` with \`drizzle/meta/_journal.json\` and the snapshot.
- **Git:** commit only when asked, and only your own finished paths, never \`git add -A\`. After committing source that feeds a generator, run \`vibe gen --commit\`. Never \`stash\`, \`checkout\`, \`reset\` or \`revert\` work you did not make.
- **Other agents may work in the same folder.** Look at \`git status\` before you edit a file and leave their open edits alone. A half edit stops everyone: write the new module first, then import and use it in one edit.
- **Sub-agents** need the goal, what is known, the files they own and what counts as proof. Tell them to read \`AGENTS.md\` and \`AGENTS.local.md\`.
- Never kill a process you did not start. Wait on a PID (\`kill -0 $PID\`): \`while pgrep -f "foo"\` matches itself.
- RAM is the limit for parallel agents, checks and builds. Start none of them while a production build runs.
- With a TASK_ID, end with \`complete-task\` (\`taskId\`, \`status\` = \`status.completed\` | \`status.failed\` | \`status.cancelled\`, a \`summary\` of 2-3 sentences, \`output\` as key-value pairs).
- An agent that runs an installation around the clock follows \`docs/guides/autonomous-operations.md\`.

## Testing

1. **Check** only the files you touched, once, at the end, and commit its formatting. The full check (\`vibe check --full\`) and the full test suite belong to the release.
2. **Tests:** name the test files of your change, never a folder (it can start browser suites).
3. **Browser**, for every UI or endpoint change: your own Chromium with a temporary profile, two pages at most, closed in a \`finally\`. Click through like a user. Open a reported bug at its exact URL.
4. **Look at it:** open your own pictures of every state you touched (closed, open, focused, typed into, empty, loading, error, long text), dark and light, desktop and phone, enlarged to the changed spot and its neighbours. Is anything cut off? Do border and shadow fit? Same height, radius and colour weight as the elements beside it? Green tests do not prove looks.
5. **CLI:** fields render, the layout is intentional, the data is right.
6. **Redesign:** list every function of the old screen first. Each one must exist afterwards.
7. **Numbers** in reports and admin screens are compared with real data, read-only.
8. **Paid calls:** tests replay recordings. \`VIBE_TEST_ALLOW_PAID=1\` lets one named test file call a provider.
9. **Interactive CLI**, only when asked: run \`vibe <alias> -i --agent-control\` in the background and use \`interactive-capture\` and \`interactive-send-keys\`.

## Gotchas

### Dev server

- **Restart needed** after changes in: \`src/vibe/tooling/builder/repository/vite-compiler.ts\`, \`src/vibe/realtime/server/**\`, \`src/vibe/agent/ai-stream/testing/*\`, \`src/generated/**\` (only route, category and endpoint data is watched, so a new prompt fragment needs it too), non-English translations, new API routes, and when HMR hangs with \`__vite_ssr_import_N__ before initialization\`.
- Dev replaces every \`seeds.ts\` and \`generator.ts\` with \`export default {}\`. Runtime code never imports from them.
- Hand-maintained in \`src/generated/app-tanstack/\`: \`routes/__root.tsx\`, \`nextjs-compat-wrapper.tsx\`, \`router.tsx\`, \`start.ts\`. All routes 500 with empty logs on a fresh boot: look there for a stale relative import (use \`@/\`).
- Every tab reloads: read the log line \`full-reload likely, unaccepted chain:\` and add an accept boundary or a context on \`globalThis\` (\`src/vibe/ui/web/hooks/logger-provider.tsx\`).
- An endpoint's "Tool Not Found" can hide a broken import: \`bun build <entry> --target=bun --outdir=.tmp/x\`.

### Codegen and check

- \`*.embedding.ts\` need a key: \`VIBE_REGENERATE_EMBEDDINGS=true vibe gen --force\`, and commit them with their source.
- \`vibe gen\` skips unchanged inputs (\`src/vibe/core/generators/shared/gen-cache.ts\`). Moved sources: update \`findInputs\`. Changed template: \`--force\`. Changed \`env.ts\`: \`--force\` twice.
- After changing a generator, check at least one file it generates.
- An error that contradicts the source: move \`.tmp/typecheck-cache/\` aside and run again. Files under \`.tmp/\` are never linted.
- MCP servers cache schemas at start. The CLI always loads fresh.
- \`vibe deps\` hints are hints: search the whole project before you delete.

### Types and forms

- Every endpoint stays assignable to \`CreateApiEndpointAny\` (its \`formSchema\` is \`z.ZodObject<z.ZodRawShape>\`). Forms use \`zodResolver(endpoint.formSchema)\` and \`splitFormValues\`.
- Request parsing never walks inherited properties (\`Object.hasOwn\`, \`Object.create(null)\`).
- Type fixes at database and provider boundaries change runtime behaviour: test them.

### Realtime

- Channels come from \`buildWsChannel\` or \`buildUserWsChannel\` (\`src/vibe/realtime/core/channel.ts\`), never from a bundled channel. "Emitted but nothing updates": compare the channel strings of both sides.
- Client events declare \`channel: { scope: "user" | "resource" | "resolved" }\`. Resource and resolved routes need a thin \`resolveChannel\`.
- \`createEndpointEmitter(def, logger, user, binding?)\` binds the channel once. Emits carry only the payload, and the payload is complete.
- \`merge\` patches known ids. Only creation events \`upsert\`.
- One subscription per cache key: a parent with \`useEndpoint\` stops the embedded \`EndpointsPage\` from subscribing.
- A stricter frame schema must fit all senders, also the connector and tests.
- Relayed events arrive once and in any order: create stub rows, merge jsonb with \`jsonb_strip_nulls\`, treat idle as final, use the checked \`requestData\`.

### AI loop and instances

- Callback modes (WAIT, DETACH, WAKE_UP, END_LOOP, APPROVE) behave the same locally and remotely. DETACH never fills in its dispatch message.
- No arbitrary timeouts on turns or streams. Never judge a model's text (loops, repetition, gibberish) to cut, flag, retry or bill it: fix what feeds the model.
- An answer keeps running when the person leaves. It ends on Stop, retry, edit or a dead connection. Incognito is the exception.
- Thread ownership is column data (\`origin_instance_id\`, \`loop_instance_id\`, \`sync_eligible\`), never a folder name. Only the owner of \`streaming_run_id\` clears streaming state.
- \`transportMode\` and \`remoteTransportMode\` in \`remote_connections\` must agree on both sides.
- Each instance meters the inference it runs. An owner's local runs are metered, not charged. Inference through a connected instance is charged there. Prove charge and payer on ledger rows.
- A tool never replaces the requested model with another one. Reject unsupported input before any charge and name the models that can do it.
- Every failed tool call is an error in the log. Fix wrong model input at the tool: schema, description, examples or lenient parsing.
- Incognito media belongs to \`leadId\`. Tool results never contain \`data:\` URIs.
- Message history parses through \`src/vibe/agent/chat/message-schema.ts\`. Wrap new metadata in \`tolerant()\`.
- Task ids derive from \`toolCallId\` (\`src/vibe/execute-tool/repository/task-id.ts\`).

### Fixtures and PGlite

- Replay is by position per test file (\`src/generated/ai-fixtures/http-cache/<prefix>/<NNNN>-...\`), counted in the \`fixtures\` table per thread.
- Never clear or move a fixture folder. To record one turn again, delete its request and response pair. To reset a counter, delete its row.
- Persistence tests use their own prefix and a disposable user, with cleanup registered first.
- PGlite allows one process. Others use its TCP proxy (\`src/vibe/database/pglite-server.ts\`).

### Release and servers

- \`vibe image-push\` ships a commit, never the working tree, node by node (\`ha/README.md\`). Never change a running production container.
- A killed build leaves a \`flock\` in the buildkit container ("Image build lock unavailable"): kill it there.
- Quote server \`.env\` values with special characters and validate with \`docker compose -f <file> config\`.
- Single-file bind mounts: write in place (\`cat > file\`), never replace the file.
- Large deletes: batches with pauses, never one transaction with \`VACUUM FULL\`.

## UI text

- Direct and short. Benefit first, then how it works. Plain words, no filler adjectives, no passive.
- Every sentence says something a reader can check or act on. If it still fits after swapping in another product's name, delete it.
- Decide what a line must make the reader feel or do, then write it in each locale as a native copywriter would. Read headlines and buttons aloud: if a native speaker hears a translation, rewrite.

## Keeping these rules clean

- \`AGENTS.md\` is generated. Edit \`PROJECT_INSTRUCTIONS\` in \`src/vibe/agent/skills/default-skills/vibe-coder/skill.ts\` and run \`vibe gen\`. The same text is the system prompt of the \`vibe-coder\` skill.
- Only what helps everyone who works with this code belongs here. The rest goes to \`AGENTS.local.md\`, which \`vibe coding-agent\` and the \`vibe-coder\` skill add to the prompt of local admins.
- One rule stands in one place. A new lesson changes or replaces an existing rule. What a check can enforce becomes a check, and the rule goes.
- At most 320 lines and 30 KB: Codex stops reading at 32 KB.
`;

export const vibeCoderSkill: Skill = {
  id: "vibe-coder",
  name: "skills.vibeCoder.name" as const,
  tagline: "skills.vibeCoder.tagline" as const,
  description: "skills.vibeCoder.description" as const,
  icon: "terminal",
  category: SkillCategory.CODING,
  ownershipType: SkillOwnershipType.SYSTEM,
  userRole: [UserPermissionRole.ADMIN],
  availableTools: [
    tool(CODING_AGENT_ALIAS),
    tool(CODING_AGENT_SAY_ALIAS),
    tool(CODING_AGENT_INTERRUPT_ALIAS),
    tool(CODING_AGENT_LIST_ALIAS),
    tool(EXECUTE_TOOL_ALIAS),
    tool(TOOL_HELP_ALIAS),
    tool(HEALTH_ALIAS),
    ...workspaceTools("edit"),
    tool(CORTEX_DELETE_ALIAS, true),
    tool(WEB_SEARCH_ALIAS),
    tool(FETCH_URL_SHORT_ALIAS),
  ],
  systemPrompt: PROJECT_INSTRUCTIONS,
  suggestedPrompts: [
    "skills.vibeCoder.suggestedPrompts.0" as const,
    "skills.vibeCoder.suggestedPrompts.1" as const,
    "skills.vibeCoder.suggestedPrompts.2" as const,
    "skills.vibeCoder.suggestedPrompts.3" as const,
  ],
  variants: [
    {
      id: "budget",
      variantName: "skills.vibeCoder.variants.budget" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.KIMI_K3,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      isDefault: true,
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "open",
      variantName: "skills.vibeCoder.variants.open" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.DEEPSEEK_V4_PRO,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.OPEN,
          max: ContentLevel.OPEN,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "fast",
      variantName: "skills.vibeCoder.variants.fast" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_SONNET_5_5,
        intelligenceRange: {
          min: IntelligenceLevel.SMART,
          max: IntelligenceLevel.SMART,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.MAINSTREAM,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "max",
      variantName: "skills.vibeCoder.variants.max" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.CLAUDE_OPUS_5_5,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.MAINSTREAM,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
    {
      id: "broad",
      variantName: "skills.vibeCoder.variants.broad" as const,
      modelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: ChatModelId.GPT_6_1_TERRA,
        intelligenceRange: {
          min: IntelligenceLevel.BRILLIANT,
          max: IntelligenceLevel.BRILLIANT,
        },
        contentRange: {
          min: ContentLevel.MAINSTREAM,
          max: ContentLevel.MAINSTREAM,
        },
        sortBy: ModelSortField.INTELLIGENCE,
        sortDirection: ModelSortDirection.DESC,
      },
      imageGenModelSelection: IMAGE_GEN.mainstreamCheap,
      musicGenModelSelection: MUSIC_GEN.mainstreamCheap,
      videoGenModelSelection: VIDEO_GEN.cheap,
      voiceModelSelection: VOICE.maleDeep,
      sttModelSelection: STT.cheap,
      audioVisionModelSelection: AUDIO_VISION.cheap,
    },
  ],
};

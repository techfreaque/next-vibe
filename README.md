# next-vibe

next-vibe is an open-source SaaS framework that turns one TypeScript endpoint definition into a web page, CLI command, MCP tool, AI tool, native screen, and cron job. Its flagship app, [unbottled.ai](https://unbottled.ai), lets users choose their filtering level by switching between mainstream, open, and uncensored chat models.

## Why next-vibe

- **One endpoint contract.** `definition.ts` declares fields, validation, permissions, and UI hints. `route.ts` connects the handler. The web and native renderers, CLI, MCP server, and AI tool registry read that contract. The task runner can schedule the same endpoint. See the [endpoint definition pattern](docs/patterns/definition.md).
- **Agents that can delegate.** The built-in `ai-stream` loop calls tools and can start sub-agents in Background folders. `WAIT` returns the result in the current turn, `DETACH` returns a task ID for later retrieval, and `WAKE_UP` resumes the thread when the result arrives.
- **Use the AI subscriptions you already pay for.** On a self-hosted instance, run chats and sub-agents with ChatGPT through Codex CLI, Claude through Claude Code, or Gemini through Antigravity. Sign in to the matching CLI as the user running the app, then pick its model in an admin chat. The owner's answer footer shows the source, $0 cash cost for the subscription run, and the change in weekly quota when measurable. See [self-hosting](https://unbottled.ai/en-GLOBAL/story/self-host).

  ![Recorded Codex chat answer with its subscription source and $0.00 run cost](public/images/self-host/subscription-usage.png)

- **Connect instances.** Run tools on a connected instance and choose which data to sync, including memories, documents, and chat threads.
- **Accounting and ERP.** The same codebase ships double-entry accounting, invoicing, inventory, and point of sale.
- **10 language locales.** English, German, Polish, French, Italian, Spanish, Slovak, Hindi, Portuguese, and Indonesian.

## Quickstart

Install Git, Node.js, and [Bun](https://bun.sh/). Start from the `dev` branch for the features described here.

```bash
git clone --branch dev https://github.com/techfreaque/next-vibe.git
cd next-vibe
bun install --frozen-lockfile
vibe dev
```

The dev server uses embedded PostgreSQL (PGlite) by default and applies migrations and dev seeds on startup.

1. Open [http://localhost:3000](http://localhost:3000) and click **Start setup**.
2. Create your admin login with your own email and password.
3. Connect an AI provider or choose **Skip for now** if you plan to use a signed-in CLI. Finish setup and click **Start chatting**. Use your new admin credentials the next time you sign in.

The dev server restarts when setup saves settings. If the page times out, reload it after the server is ready. If prompted, sign in with your new admin credentials to resume setup.

If port 3000 is busy, run `vibe dev --port=4000` and open [http://localhost:4000](http://localhost:4000). For Docker and an external database, follow the [managed PostgreSQL guide](docs/guides/pikapods.md#install-a-release).

## Architecture

| Path                                                                                                                                         | What lives there                                                                           |
| -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| [`src/vibe/core/`](src/vibe/core/)                                                                                                           | Endpoint definitions, routing, i18n, and code generation                                   |
| [`src/vibe/platforms/`](src/vibe/platforms/) and [`src/vibe/unified-ui/`](src/vibe/unified-ui/)                                              | Platform adapters and schema-driven forms and widgets                                      |
| [`src/vibe/agent/`](src/vibe/agent/), [`src/vibe/tasks/`](src/vibe/tasks/), and [`src/vibe/remote-connection/`](src/vibe/remote-connection/) | Chat and tool execution, scheduling, and instance connections                              |
| `src/<domain>/`                                                                                                                              | App features such as [`src/finance/`](src/finance/) and [`src/inventory/`](src/inventory/) |
| [`docs/patterns/`](docs/patterns/)                                                                                                           | File conventions for endpoints, handlers, widgets, and more                                |

See the [documentation](docs/) and the [repo guide for coding agents](AGENTS.md).

## CLI and MCP

From the repo, run `vibe <alias>` to call an endpoint or `vibe -i` to browse interactively. Find commands and their arguments with `vibe tool-help`.

`bun install` writes project MCP configs for Claude Code, Cursor, VS Code, OpenCode, and Codex. Open the repo in your client and enable its project server. For manual setup, run `vibe mcp` over stdio with the repo as the working directory. Use `tool-help` to find endpoints and `execute-tool` to call them.

## License, contributing, and credits

next-vibe is open source (MIT + GPL-3.0 for the framework core). See the [license scope](LICENSE), [MIT license](LICENSE-MIT), and [GPL-3.0-only framework license](src/vibe/LICENSE). Copyright Marcus Brandstätter.

Read the [contribution guide](CONTRIBUTING.md), run `vibe check` on the files you changed, and open a pull request. File bugs in [GitHub Issues](https://github.com/techfreaque/next-vibe/issues).

**Creator:** Marcus Brandstatter ([max@a42.ch](mailto:max@a42.ch)) · **AI Contributors:** Claude Code, Augment, Cursor

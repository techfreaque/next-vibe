# Coding agents

Use `vibe coding-agent` to run a task with Claude Code, Codex or Antigravity. Give the agent a name to save and resume the conversation. OpenCode opens in a terminal only (`--interactiveMode`). Run long turns as background jobs in your harness.

```bash
vibe coding-agent "Fix the failing login test"
vibe coding-agent fix-login --promptFile=.tmp/briefs/fix-login.md
vibe coding-agent review-login --provider=antigravity --prompt="Review the login flow"
vibe coding-agent check-auth --provider=claude-code --prompt="Check the auth tests"
vibe coding-agent check-auth --prompt="Now cover the timeout path"
vibe coding-agent-list
vibe coding-agent-list --name=check-auth --lines=20
vibe coding-agent-list --name=check-auth --lines=0 --output=json
vibe coding-agent-interrupt check-auth
```

With a name, `coding-agent-list` returns the agent’s status, most recent stored reply and error if present. Set `--lines=0` to retrieve `lastMessage` without reading the transcript. A running turn may still show the preceding reply. Wait for the launch command or an event for the current turn before reading the final reply.

Reusing a name carries over its provider, working directory, model, effort and sandbox. Pass `--fresh` to start another conversation or switch providers. New named conversations receive the [shared preamble](preamble.md).

Every run inside a repository follows its `AGENTS.md`. Rules for one installation go into `AGENTS.local.md` next to it: the file is optional, gitignored and wins over `AGENTS.md`. [project-rules.ts](project-rules.ts) adds what a CLI does not load itself. The `vibe-coder` skill gets the local file too, for admins and outside of public and shared folders.

## Every run is an ai-stream session

Every headless run goes through ai-stream, whoever starts it: the terminal, an MCP client, another agent, a scheduled task or a connected instance. It has a chat thread, a usage record and follows the usage policy. A run from a connected instance belongs to this instance; only the result goes back. The model must be in the native catalog. Omit the provider to use Codex for a name or Claude Code for a one-shot prompt. Codex and Antigravity generate an agent name for an unnamed request. Omit the model to use Codex Sol, Gemini Neon or Claude Sonnet. `CODEX_MODEL` and `ANTHROPIC_MODEL` select another catalog model. Codex uses `CODEX_EFFORT` when set and otherwise starts at high effort.

Each native name belongs to the local account. Rerunning the name keeps the thread and saved options. `--fresh` opens a new thread and keeps the previous conversation accessible by UUID. Named native responses return a chat thread UUID. `coding-agent-list --lines=0` returns the last saved reply and skips the transcript. A positive `--lines` reads saved prompts, replies, tool names and errors from the named chat's history. Streaming deltas also appear in the chat thread.

Native launches validate `--cwd`, `--effort` and `--sandbox` against the provider and model. Antigravity's default `workspace-write` enables the CLI's terminal restrictions. The runner can grant an identified local file read inside the workspace or a request for the run's registered MCP gateway. Explicit `danger-full-access` uses agy's process-level `--dangerously-skip-permissions` mode for all tool kinds. Vibe endpoints called through the MCP gateway still enforce their own permissions. Antigravity ACP has no enforceable network-off or read-only mode. Codex and Claude Code also accept `read-only` and explicit `danger-full-access`. Claude Code requires an available OS sandbox for `workspace-write` in a repository. Native sessions are subject to subscription admission and pacing.

`--interactiveMode` opens the provider's own terminal. That session belongs to the person using it: ai-stream records nothing about it, and a tracked one reports its result through `complete-task`. Names saved before agents became chats stay readable in `coding-agent-list` and need `--fresh` to start again.

## Steering

```bash
vibe coding-agent-say fix-login --message="Also cover logout"
vibe coding-agent-say check-auth --messageFile=.tmp/briefs/extra-check.md
```

Every provider reads the message during its turn, after the tool call in progress (`delivered: true`). One that arrives as the turn ends still gets an answer in the same run. `coding-agent-say` never starts a run: without a running turn the message is saved in order and added to the next `vibe coding-agent <name> --prompt=...` call (`queued: true`, `delivered: false`). A message sent while an agent starts also answers `queued`, and joins the turn at its first step. Sending the same message again does not add a second copy.

A Claude Code run ends when its background commands have ended too, because Claude continues when they finish. It takes messages and an interrupt until then.

`coding-agent-interrupt` answers after the turn, the provider's process and every command below it have ended. Commands that detached themselves earlier and no longer belong to the agent keep running. A saved message stays for the next run.

## Monitor an agent or every agent

```bash
vibe coding-agent-follow --all
vibe coding-agent-follow --name=check-auth --since=42
vibe coding-agent-follow --all --poll --since=0 --output=json
```

A live local CLI follow prints JSON lines. The first is a checkpoint such as `{"cursor":42}`. Then it prints events with `cursor`, `name`, `provider`, `turnId`, `at`, `type` and `text`. Events record `start`, `message`, `tool`, `completed`, `failed` and `interrupted`. A filtered stream can also emit a checkpoint with just `cursor` when other agents advance the journal. Save a cursor after handling each line. Reconnect with the saved `--since` value to receive all later matches in order. With no cursor a live stream starts at the current end. Use `--since=0` to replay the journal from the beginning. Press Ctrl+C to stop the follower.

Web, MCP, AI tools and CLI `--poll` return up to 100 events per call with `nextCursor` and `hasMore`. Omit `since` to start from 0. Call again with `since=nextCursor`, even when `events` is empty. If `hasMore` is true, fetch another page immediately. Keep a separate cursor per filter, or restart at 0 when expanding a filter.

The journal is shared by processes on the same host and writes each event durably before returning. A reader records a failed turn if its owner died before it could record an outcome. Every headless run writes its start, each tool it uses, each message and its outcome. A failed tool gets a second line. Arguments and tool output stay in the agent's chat. Terminal windows opened with `--interactiveMode=true` use the provider’s own UI and task callbacks.

## Quotas and routing

```bash
vibe coding-agent-usage --output=json
vibe coding-agent-usage --refresh --output=json
```

Check `weekly` and `fiveHour` for `claude-code`, `codex`, `antigravity-google` and `antigravity-claude`. Each reported window has `usedPercent`, an ISO `resetsAt`, and `targetPercent` for pacing usage evenly through the window. An unavailable window, reset time or target is `null`. `capturedAt` shows when the provider snapshot was taken. `recommend` uses the most remaining weekly quota among reported windows that have not expired. It is independent of the even-pace target and the five-hour usage. Use `--provider=antigravity` with a Gemini model for `antigravity-google` or a Claude model for `antigravity-claude`.

Claude Code reads its statusline snapshot at `~/.claude/usage-limits.json`. Codex reads rollouts in `${CODEX_HOME:-~/.codex}/sessions` and the saved quota. Antigravity reads its saved quota and queries the signed-in CLI if none is available. Older Codex and Antigravity quota files under `~/.claude` are also accepted.

With `--refresh`, snapshots that are missing or at least an hour old trigger provider checks. Codex and Claude Code use a one-line turn on the signed-in subscription. Antigravity uses `/usage` for both quota pools. If a check returns no current quota, the last reading and its time stay in the row and count until its window resets. Only a reading or the provider itself refuses a run: without any reading the run starts. An old reading of 100% does not refuse either, because providers sometimes reset early.

The usage rules and overrides of these subscriptions live in the shared `events.sqlite`, so every instance on the machine uses the same ones. User grants stay in each instance's database.

## AI providers

`vibe ai-providers` shows every provider in one place: the Claude, Codex and Antigravity sign-ins with their quotas, and every API key with its state and balance. What needs attention comes first.

- Sign in to Codex or Antigravity with `vibe coding-agent-account-sign-in --provider=codex` (or `antigravity`). Codex shows a code to type on its website, then takes `--finish`. Antigravity takes the code from the browser with `--code`.
- `vibe ai-provider-key --envKey=OPENROUTER_API_KEY --apiKey=<key>` checks a key with a free request and saves it to `.env`. A rejected key is not saved.

A key counts as working only when its provider confirmed it. Providers without a free check show "Saved".

## Several Claude accounts

Add as many Claude subscriptions as you have. In the app, open "AI providers" in the AI usage settings under `/tools`, choose "Add account", open the link, sign in and paste the code. From a terminal:

```bash
vibe coding-agent-account-sign-in                 # returns the account number and a link
vibe coding-agent-account-sign-in --code='<code>' # finishes the sign-in
vibe coding-agent-account-remove --account=2
```

Claude Code keeps and refreshes each login itself. The main account uses the CLI's own directory. Added accounts live in `~/.claude-accounts/<number>` (`PCV_CLAUDE_ACCOUNTS_DIR` moves that folder). The app stores no tokens.

All accounts form one source, `claude-code`, with one policy, one set of grants and one override. Each account keeps its own quota measurement, and every run updates the one it used.

A run takes the account that needs the most percent per hour to reach 100% at its own weekly reset. Accounts that unattended work may use come first, with current readings before old or missing ones. Then come those only the owner may use, then blocked ones. The policy reserve still applies: with the default of 1%, unattended work leaves the last percent of the main account to the owner. Added accounts are used up to 100%.

A conversation used within the last hour stays on its account while that account is eligible, so its prompt cache is not paid for twice. On another account the history is sent again. A named agent resumes on the account it started with. `--interactiveMode` always uses the main account.

A five-hour window is never paced: it only stops a run when it is used up. In the last five hours of its week an account is not paced either. An override applies to all Claude accounts together.

## Providers and local state

- **Claude Code** uses the Claude CLI’s structured output. An unnamed invocation returns the one-shot reply. Named turns resume the saved conversation.
- **Codex** uses a per-turn `codex app-server`. Defaults are `gpt-6.2-sol`, high effort and `workspace-write`. Override with `--model`, `--effort`, `--sandbox`, `CODEX_MODEL` or `CODEX_EFFORT`. Set `PCV_CODEX_BIN` to an absolute executable to override discovery.
- **Antigravity** uses a per-turn `agy acp` process. The default is `gemini-4-neon-high`. Use `agy models` for model IDs and `agy acp --login` to sign in. Set `PCV_AGY_BIN` to an absolute executable to override discovery.
- **MCP** configuration from `vibe setup` covers the providers’ user or project settings. Both `coding-agent-follow` and `coding-agent-usage` are available as MCP and AI tools.

State lives in `~/.cache/pcv-subagents`. Use `PCV_SUBAGENTS_HOME` to choose another local directory. Each named agent has `native/<account>/agents/<name>/meta.json` and `transcript.md`. The control channel lives in `running/<name>.json` during its turn. The shared `events.sqlite` stores events, waiting messages, quota snapshots and usage rules. Use the same state directory for launchers and monitors. Each turn starts and cleans up its own provider process.

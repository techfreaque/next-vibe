# Coding agents

Use `vibe coding-agent` to run a task with Claude Code, OpenCode, Codex or Antigravity. Give Claude Code, Codex or Antigravity a name to save and resume the conversation. Run long turns as background jobs in your harness.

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

## Steering

```bash
vibe coding-agent-say fix-login --message="Also cover logout"
vibe coding-agent-say check-auth --messageFile=.tmp/briefs/extra-check.md
```

Codex and Antigravity accept messages during a turn. On an idle saved Codex or Antigravity session, `coding-agent-say` resumes the session and waits for that turn. Claude Code saves each message in order and includes it with the next `vibe coding-agent <name> --prompt=...` invocation. A queued reply reports `queued: true`, `delivered: false`. Interrupting the current turn does not clear the queue. The next accepted Claude Code session acknowledges the queued messages.

## Monitor an agent or every agent

```bash
vibe coding-agent-follow --all
vibe coding-agent-follow --name=check-auth --since=42
vibe coding-agent-follow --all --poll --since=0 --output=json
```

A live local CLI follow prints JSON lines. The first is a checkpoint such as `{"cursor":42}`. Then it prints events with `cursor`, `name`, `provider`, `turnId`, `at`, `type` and `text`. Events record `start`, `message`, `tool`, `completed`, `failed` and `interrupted`. Antigravity agent text can arrive in multiple message events. A filtered stream can also emit a checkpoint with just `cursor` when other agents advance the journal. Save a cursor after handling each line. Reconnect with the saved `--since` value to receive all later matches in order. With no cursor a live stream starts at the current end. Use `--since=0` to replay the journal from the beginning. Press Ctrl+C to stop the follower.

Web, MCP, AI tools and CLI `--poll` return up to 100 events per call with `nextCursor` and `hasMore`. Omit `since` to start from 0. Call again with `since=nextCursor`, even when `events` is empty. If `hasMore` is true, fetch another page immediately. Keep a separate cursor per filter, or restart at 0 when expanding a filter.

The journal is shared by processes on the same host and writes each event durably before returning. A reader records a failed turn if its owner died before it could record an outcome. Headless runs of all four providers write to the journal. Native terminal windows opened with `--interactiveMode=true` use the provider’s own UI and task callbacks.

## Quotas and routing

```bash
vibe coding-agent-usage --output=json
vibe coding-agent-usage --refresh --output=json
```

Check `weekly` and `fiveHour` for `claude-code`, `codex`, `antigravity-google` and `antigravity-claude`. Each reported window has `usedPercent`, an ISO `resetsAt`, and `targetPercent` for pacing usage evenly through the window. An unavailable window, reset time or target is `null`. `capturedAt` shows when the provider snapshot was taken. `recommend` uses the most remaining weekly quota among reported windows that have not expired. It is independent of the even-pace target and the five-hour usage. Use `--provider=antigravity` with a Gemini model for `antigravity-google` or a Claude model for `antigravity-claude`.

Claude Code reads its statusline snapshot at `~/.claude/usage-limits.json`. Codex reads rollouts in `${CODEX_HOME:-~/.codex}/sessions` and the saved quota. Antigravity reads its saved quota and queries the signed-in CLI if none is available. Older Codex and Antigravity quota files under `~/.claude` are also accepted.

With `--refresh`, snapshots that are missing or at least an hour old trigger provider checks. Codex and Claude Code use a one-line turn on the signed-in subscription. Antigravity uses `/usage` for both quota pools. If a check returns no current quota, the row shows the last snapshot time and an unknown quota. Recommendations use current measurements.

## Providers and local state

- **Claude Code** uses the Claude CLI’s structured output. An unnamed invocation returns the one-shot reply. Named turns resume with Claude’s saved session ID.
- **OpenCode** uses the OpenCode CLI’s JSON events in batch mode.
- **Codex** uses a per-turn `codex app-server`. Defaults are `gpt-6.2-sol`, high effort and `workspace-write`. Override with `--model`, `--effort`, `--sandbox`, `CODEX_MODEL` or `CODEX_EFFORT`. Set `PCV_CODEX_BIN` to an absolute executable to override discovery.
- **Antigravity** uses a per-turn `agy acp` process. The default is `gemini-4-neon-high`. Use `agy models` for model IDs and `agy acp --login` to sign in. Set `PCV_AGY_BIN` to an absolute executable to override discovery.
- **MCP** configuration from `vibe setup` covers the providers’ user or project settings. Both `coding-agent-follow` and `coding-agent-usage` are available as MCP and AI tools.

State lives in `~/.cache/pcv-subagents`. Use `PCV_SUBAGENTS_HOME` to choose another local directory. Each named agent has `agents/<name>/meta.json` and `transcript.md`. The control channel lives in `running/<name>.json` during its turn. The shared `events.sqlite` stores events, pending Claude messages and quota snapshots. Use the same state directory for launchers and monitors. Each turn starts and cleans up its own provider process.

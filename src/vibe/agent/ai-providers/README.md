# AI providers

Sign-ins, API keys, quotas and usage rules of everything that answers a model call.

See the [agent code map](../README.md) for coding agent setup and runs. A subscription sign-in here makes its models available to those runs.

## Quotas and routing

```bash
vibe agent-usage --output=json
vibe agent-usage --refresh --output=json
```

Check `weekly` and `fiveHour` for `claude-code`, `codex`, `antigravity-google` and `antigravity-claude`. Each reported window has `usedPercent`, an ISO `resetsAt`, and `targetPercent` for pacing usage evenly through the window. An unavailable window, reset time or target is `null`. `capturedAt` shows when the provider snapshot was taken. `recommend` ranks eligible providers for unattended runs by remaining weekly quota. `recommendOwnerInteractive` uses the same ranking with the owner's interactive eligibility. Both omit exhausted or expired weekly windows. Use `--provider=antigravity` with a Gemini model for `antigravity-google` or a Claude model for `antigravity-claude`.

Claude Code reads its statusline snapshot at `~/.claude/usage-limits.json`. Codex reads rollouts in `${CODEX_HOME:-~/.codex}/sessions` and the saved quota. Antigravity reads its saved quota and queries the signed-in CLI if none is available. Older Codex and Antigravity quota files under `~/.claude` are also accepted.

With `--refresh`, Codex and Claude Code check missing or stale snapshots with a one-line turn on the signed-in subscription. Antigravity remeasures both quota pools with `/usage` on every explicit refresh. If a check produces no current measurement, the report keeps the previous reading and its timestamp.

The usage rules and overrides of these subscriptions live in the shared `events.sqlite`, so every instance on the machine uses the same ones. User grants stay in each instance's database.

## AI providers

`vibe ai-providers` shows every provider in one place: the Claude, Codex and Antigravity sign-ins with their quotas, and every API key with its state and balance. What needs attention comes first.

- Sign in to Codex or Antigravity with `vibe agent-account-sign-in --provider=codex` (or `antigravity`). Codex shows a code to type on its website, then takes `--finish`. Antigravity takes the code from the browser with `--code`.
- `vibe ai-provider-key --envKey=OPENROUTER_API_KEY --apiKey=<key>` checks a key with a free request and saves it to `.env`. A rejected key is not saved.

A key counts as working only when its provider confirmed it. Providers without a free check show "Saved".

## Several Claude accounts

Add as many Claude subscriptions as you have. In the app, open "AI providers" in the AI usage settings under `/tools`, choose "Add account", open the link, sign in and paste the code. From a terminal:

```bash
vibe agent-account-sign-in                 # returns the account number and a link
vibe agent-account-sign-in --code='<code>' # finishes the sign-in
vibe agent-account-remove --account=2
```

Claude Code keeps and refreshes each login itself. The main account uses the CLI's own directory. Added accounts live in `~/.claude-accounts/<number>` (`PCV_CLAUDE_ACCOUNTS_DIR` moves that folder). The app stores no tokens.

All accounts form one source, `claude-code`, with one policy, one set of grants and one override. Each account keeps its own quota measurement, and every run updates the one it used.

A run takes the account that needs the most percent per hour to reach 100% at its own weekly reset. Accounts that unattended work may use come first, with current readings before old or missing ones. Then come those only the owner may use, then blocked ones. The policy reserve still applies: with the default of 1%, unattended work leaves the last percent of the main account to the owner. Added accounts are used up to 100%.

A conversation used within the last hour stays on its account while that account is eligible, so its prompt cache is not paid for twice. On another account the history is sent again. A named agent resumes on the account it started with. `--interactiveMode` always uses the main account.

A five-hour window is never paced: it only stops a run when it is used up. In the last five hours of its week an account is not paced either. An override applies to all Claude accounts together.

## Local state

`~/.cache/pcv-subagents` holds what every instance on this computer shares: sign-ins, the last quota readings and the usage rules (`events.sqlite`). `PCV_SUBAGENTS_HOME` moves it. Chats, names and options of agents live in the database of their instance.

- **Codex** runs one `codex app-server` per turn. `PCV_CODEX_BIN` names another executable.
- **Antigravity** runs one `agy acp` per turn. `agy models` lists its models. `PCV_AGY_BIN` names another executable.

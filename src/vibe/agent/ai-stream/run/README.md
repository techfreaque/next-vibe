# AI runs and sub-agents

`ai-run` starts every run that has no person typing: a sub-agent of a chat, a scheduled task, a coding agent, a call from the terminal or over MCP. Each one is a normal chat with its history, usage and limits. There is no second system for coding agents: they are runs with a skill or on an own subscription.

```bash
vibe ai-run --skill=researcher --prompt="Compare the three offers"
vibe ai-run --name=fix-login --provider=codex --promptFile=.tmp/briefs/fix-login.md
vibe ai-run --name=fix-login --prompt="Now cover the timeout path"
vibe agent-list --name=fix-login --lines=20
vibe agent-list --name=fix-login --lines=0 --output=json
vibe agent-say --name=fix-login --message="Also cover logout"
vibe agent-stop fix-login
vibe agent-follow --name=fix-login
```

The names from before (`coding-agent`, `coding-agent-say`, `coding-agent-interrupt`, `coding-agent-list`, `coding-agent-follow`) are aliases of these tools.

## Where is what

| Path                                | What it does                                                           |
| ----------------------------------- | ---------------------------------------------------------------------- |
| `definition.ts`, `repository.ts`    | The start: who may run what, on which subscription and in which folder |
| `subscription.ts`                   | The subscriptions a run can use and the names of their models          |
| `terminal.ts`                       | `interactiveMode`: opens the CLI in a terminal window                  |
| `names/`                            | A name for a chat, one per account                                     |
| `owner.ts`, `session.ts`            | Whose agents a call means, and what is read from their chats           |
| `say/`, `stop/`, `list/`, `follow/` | Message, stop, list and watch any named run                            |
| `scheduling/`                       | Which background run of a person works now and which one waits         |

The loop itself is in `../repository/`, the CLIs in `../providers/native-agent/`, sign-ins and quotas in `../../ai-providers/`.

## Names

Rerunning a name continues its chat with the saved subscription, model, folder, access and effort. `--fresh` starts a new chat and leaves the old one readable by its ID. If you omit the model, skill, favorite and provider, the new chat uses the saved model. A name that is running refuses a second start. Use `agent-say` to send it a message.

The four controls accept a name or chat ID. If both match, the chat ID takes precedence. Without a target, list and follow show named chats, chats that another chat started in any folder, and chats in the Subagents folder. An unnamed run that you start yourself in another folder is an ordinary chat: use its chat ID.

## Own subscriptions

`provider` (`claude-code`, `codex`, `antigravity`, `open-code`) runs on a subscription this computer is signed in to instead of credits. Only admins can use it, and never from a public or incognito chat. It stays an explicit field because some model names exist twice: `gpt-6.2-sol` alone is the paid model.

An agent of an admin may also name a subscription model in `model`, by its catalog id (`native-codex-sol`). It never sees or gets a model that costs credits: skill and favorite decide what a person pays for. Customers' agents do not have the field.

- `cwd` is the project folder, for every model of an admin: a CLI gets it as its working folder, a credit model through `cortex-exec` in a sandbox and the file tools. The terminal and MCP use the folder of the command for a subscription; a credit model has none until one is named. Credential and system folders are refused.
- An agent that keeps to a folder passes it on: its child gets the same folder and access, or less.
- It sees and steers only the agents it started itself, and of those only the ones with its folder and access or less. For any other, message, stop, list, follow and `appendThreadId` are refused.
- `sandbox` is `read-only`, `workspace-write` or `danger-full-access`. `effort` is checked against the model.
- A run follows the `AGENTS.md` and `AGENTS.local.md` of its folder. `project-rules.ts` in `native-agent` adds what a CLI does not read itself.
- Managed OpenCode runs provide inference only. An interactive terminal session belongs to the person. A tracked terminal session reports its result through `complete-task`.

## Message and stop

A running agent reads a message after its current tool call. An idle one finds it in its chat at the next run. `agent-stop` answers when the turn has ended, with the CLI and the commands it started.

## Follow

In the terminal `agent-follow` prints JSON lines: first a checkpoint `{"cursor":"..."}`, then `start`, `message`, `tool`, `completed`, `failed` and `interrupted`. Pass the last cursor as `--since` to continue. A live follow stays with the chat it opened. If `--fresh` gives the name a new chat, start a new follow. The app, MCP and `--poll` return up to 100 events with `nextCursor` and `hasMore`.

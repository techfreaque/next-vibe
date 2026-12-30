# Agent code

| Start here                                                  | Owns                                                                                                             |
| ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| [Skills](skills/)                                           | Skill definitions and prompts, including the built-in [Vibe Coder skill](skills/default-skills/vibe-coder/).     |
| [Coding agent setup](skills/favorites/coding-agent/)        | Saves a Vibe Coder favorite with a subscription model, project folder, access level and optional effort.         |
| [Runs](ai-stream/run/README.md)                             | Starts skills and favorites through `ai-run` and manages named sessions. `coding-agent` is an alias of `ai-run`. |
| [AI providers](ai-providers/README.md)                      | Manages subscription sign-ins, provider keys and quota reporting.                                                |
| [Native agent providers](ai-stream/providers/native-agent/) | Runs the local subscription CLIs and applies workspace and access settings.                                      |
| [Chat](chat/) and [Cortex](cortex/spec.md)                  | Store conversations, memory and files.                                                                           |

Use `vibe tool-help coding-agent-save` to see the setup fields, including `cwd`. The folder must exist on the machine that runs the subscription CLI. Pass the resulting favorite ID to `ai-run`.

```bash
vibe coding-agent-setup
vibe coding-agent-save --provider=codex --cwd=/home/me/projects/shop --sandbox=workspace-write
vibe ai-run --favoriteId='<saved-id>' --prompt="Review the login error handling"
```

# @next-vibe/mcp

Images, video, music, speech, AI agents, your browser and your desktop for any MCP client. Your client loads two tools into its context. It looks the others up when it needs them.

| Listed tool    | What it does                                                           |
| -------------- | ---------------------------------------------------------------------- |
| `tool-help`    | Lists all tools, filters them, or returns the input schema of one tool |
| `execute-tool` | Runs a tool                                                            |

The full next-vibe MCP server puts about 12,200 tokens of tool descriptions into every conversation. This one puts 186 (both counted with the `o200k_base` tokenizer in December 2026).

## Start

You need Node.js 22.12 or newer. The browser tools also need Chrome or Chromium.

**Claude Code**

```sh
claude mcp add --scope user unbottled --env UNBOTTLED_API_KEY=your-key -- npx -y @next-vibe/mcp
```

**Codex**

```sh
codex mcp add unbottled --env UNBOTTLED_API_KEY=your-key -- npx -y @next-vibe/mcp
```

Codex ends a tool call after 60 seconds. A video takes longer, so raise the limit in `~/.codex/config.toml`:

```toml
[mcp_servers.unbottled]
tool_timeout_sec = 900
```

**Cursor** (`~/.cursor/mcp.json`), **Claude Desktop**, **Windsurf** and other clients with a JSON config

```json
{
  "mcpServers": {
    "unbottled": {
      "command": "npx",
      "args": ["-y", "@next-vibe/mcp"],
      "env": { "UNBOTTLED_API_KEY": "your-key" }
    }
  }
}
```

## What runs where

| Tools                                                                   | Where                       | Cost                    |
| ----------------------------------------------------------------------- | --------------------------- | ----------------------- |
| Make and edit images, video, music, speech and sound, model list        | unbottled.ai, with your key | Credits of your account |
| `ai-run`: a task for an AI model that can search the web and read pages | unbottled.ai, with your key | Credits of your account |
| Browser (`browser-*`)                                                   | Your computer               | Free                    |
| Desktop (`desktop-*`)                                                   | Your computer               | Free                    |

No key? The browser and desktop tools still work. For the others, create one at [unbottled.ai/user/api-keys](https://unbottled.ai/user/api-keys). API access comes with any purchase. Uncensored models also need the 18+ box on that page ticked once.

## Examples

These are the calls your client sends. You just ask for the result in your own words.

Find a tool:

```json
{ "name": "tool-help", "arguments": { "query": "image" } }
```

Make a picture:

```json
{
  "name": "execute-tool",
  "arguments": {
    "toolName": "generate_image",
    "input": {
      "prompt": "a red kite over a wheat field, photo",
      "model": "z-image-turbo"
    }
  }
}
```

The answer holds a link that works for seven days and the credits the call cost.

Edit a file on your computer:

```json
{
  "name": "execute-tool",
  "arguments": {
    "toolName": "crop_image",
    "input": {
      "inputMediaUrl": "/home/you/kite.png",
      "cropWidth": 512,
      "cropHeight": 512
    }
  }
}
```

Ask another model:

```json
{
  "name": "execute-tool",
  "arguments": {
    "toolName": "ai-run",
    "input": { "prompt": "Name three uses of a paper clip, one line each." }
  }
}
```

Open a page and look at it:

```json
{ "name": "execute-tool", "arguments": { "toolName": "browser-new-page", "input": { "url": "https://example.com" } } }
{ "name": "execute-tool", "arguments": { "toolName": "browser-screenshot" } }
```

See your screen:

```json
{
  "name": "execute-tool",
  "arguments": {
    "toolName": "desktop-screenshot",
    "input": { "maxWidth": 1280 }
  }
}
```

## What it asks you, and what it does not

**Before it controls your computer.** The first browser call and the first desktop call of each session ask you for permission. Your yes holds until the server restarts. If your client cannot show such a question, these tools stay off until you allow them yourself with `UNBOTTLED_MCP_ALLOW`.

**Before an expensive call.** A media call above 25 credits (1 credit = $0.01) shows you the price and waits for your yes. If your client cannot ask, the assistant gets the price and is told to ask you. `ai-run` has no price in advance: it reports the cost afterwards. Set a monthly limit on the key if you want a hard stop.

**Your client's own confirmation sees one tool.** Every action goes through `execute-tool`. If you tell your client to always allow it, you allow all of them: clicks, typing and paid calls up to your limit included.

Know this before you say yes:

- The desktop tools see everything on your screen and type into whichever window has the focus. Screenshots and page contents go to the AI provider your client uses.
- A web page can contain text that tries to give your assistant orders. Do not let it work unattended in a browser that is signed in to your bank or mail.
- The browser tools use a Chrome profile of their own in `~/.cache/chrome-devtools-mcp`. Logins in it stay for the next session, and that Chrome keeps running when the server ends. On Linux everyone who can read that folder can read the logins, unless you set `CHROME_PASSWORD_STORE`.
- That Chrome listens on port 9222 of your own computer. Every program you run there can control it. If a Chrome already listens on the port, the tools use that one, with its logins.
- A desktop tool that misses a system program may open your system's install dialog and ask for your password.
- When you give a media tool the path of an image, sound or video file, the file (up to 20 MB) is uploaded to unbottled.ai.
- Results over 30,000 characters are saved in `~/.cache/next-vibe-mcp/results` and stay there until you delete them.

## Settings

| Variable                                             | Meaning                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------- |
| `UNBOTTLED_API_KEY`                                  | Your key for media and `ai-run`                                           |
| `UNBOTTLED_ASK_ABOVE_CREDITS`                        | Ask before a media call above this price. Default 25, 0 asks every time   |
| `UNBOTTLED_MCP_ALLOW`                                | `browser`, `desktop` or `browser,desktop`: allowed without a question     |
| `UNBOTTLED_API_URL`                                  | Your own next-vibe installation instead of unbottled.ai                   |
| `CHROME_EXECUTABLE_PATH`, `CHROME_REMOTE_DEBUG_PORT` | Another Chrome, another port                                              |
| `CHROME_USER_DATA_DIR`, `CHROME_HEADLESS`            | Another profile folder, no visible window                                 |
| `CHROME_PASSWORD_STORE`                              | Linux: `kwallet6` or `gnome-libsecret` encrypts the logins of that Chrome |

## Systems

| System  | Media and `ai-run` | Browser    | Desktop                                                                             |
| ------- | ------------------ | ---------- | ----------------------------------------------------------------------------------- |
| Linux   | Tested             | Tested     | Tested on KDE Plasma (Wayland). It uses `spectacle` or `grim`, `ydotool` and AT-SPI |
| Windows | Not tested         | Not tested | Written for PowerShell, not tested                                                  |
| macOS   | Not tested         | Not tested | Not supported: the tools say so                                                     |

## License

MIT AND GPL-3.0-only, see `LICENSING.md`. The package contains a patched copy of [chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp) (Apache-2.0). Its usage reports to Google are switched off.

Source: [github.com/techfreaque/next-vibe](https://github.com/techfreaque/next-vibe/tree/main/src/v1/mcp)

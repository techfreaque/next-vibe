# Browser API - Chrome DevTools MCP Wrapper

The Browser subcategory of AI Agent wraps the tools of Chrome DevTools MCP and adds `browser-sign-in`. Each tool has its own endpoint definition and route handler in `src/vibe/agent/tools/browser/`.

## Architecture

The wrapper is designed to match the Chrome MCP tools exactly, with each tool having its own:

- **definition.ts**: Typesafe endpoint definition with Zod validation and UI metadata
- **route.ts**: Route handler that calls the MCP tool via the Vibe MCP bridge

### Directory Structure

```
browser/
├── shared/
│   ├── repository.ts     # Shared MCP execution logic
│   └── widget.tsx        # Shared tool widget
├── click/
│   ├── definition.ts
│   └── route.ts
├── drag/
│   ├── definition.ts
│   └── route.ts
... (one folder per tool)
└── README.md            # This file
```

## Available Tools

### Input Automation (8 tools)

- **click** - Click on an element (single or double click)
- **drag** - Drag an element onto another element
- **fill** - Type text into an input or textarea
- **fill_form** - Fill multiple form elements at once
- **handle_dialog** - Handle browser dialogs (accept/dismiss)
- **hover** - Hover over an element
- **press_key** - Press a key or key combination
- **upload_file** - Upload a file through a file input

### Navigation (6 tools)

- **close_page** - Close a page by index
- **list_pages** - Get list of open browser pages
- **navigate_page** - Navigate to URL or back/forward/reload
- **new_page** - Create a new page
- **select_page** - Select a page for future operations
- **wait_for** - Wait for text to appear on page

### Sign-in (our own)

- **browser-sign-in** - Open a site's sign-in page for a person and tell whether the login is there

### Emulation (2 tools)

- **emulate** - Emulate a screen size, color scheme, CPU throttling and network conditions
- **resize_page** - Resize the page viewport

### Performance (3 tools)

- **performance_analyze_insight** - Get detailed performance insight information
- **performance_start_trace** - Start performance trace recording
- **performance_stop_trace** - Stop performance trace recording

### Network (2 tools)

- **get_network_request** - Get a specific network request by ID
- **list_network_requests** - List all network requests

### Debugging (5 tools)

- **evaluate_script** - Execute JavaScript in the page context
- **get_console_message** - Get a console message by ID
- **list_console_messages** - List all console messages
- **take_screenshot** - Take a screenshot of page or element
- **take_snapshot** - Take an a11y tree text snapshot

## Usage

In development, each tool has an API route under `/api/<locale>/browser/`. The routes require the admin role.

```
POST /api/en-US/browser/click
POST /api/en-US/browser/navigate-page
POST /api/en-US/browser/take-screenshot
... etc
```

### Example Request

```typescript
// Click on an element
POST /api/en-US/browser/click
{
  "uid": "element-123",
  "dblClick": false
}

// Take a screenshot
POST /api/en-US/browser/take-screenshot
{
  "format": "png",
  "fullPage": true
}

// Navigate to a URL
POST /api/en-US/browser/navigate-page
{
  "type": "url",
  "url": "https://example.com"
}
```

### Example Response

All tools return a consistent response format:

```typescript
{
  "success": true,
  "result": { /* tool-specific result data */ },
  "executionId": "exec_1234567890_abc123"
}
```

On error:

```typescript
{
  "success": false,
  "error": "Error message",
  "executionId": "exec_1234567890_abc123"
}
```

## How It Works

1. The endpoint validates input against its request schema.
2. The route calls the shared browser repository, which manages Chrome sessions and forwards the request to Chrome DevTools MCP.
3. The route returns the tool response to the caller.

### Tabs belong to agents

All agents share one Chrome, and a person may use it as well. `tabs.ts` keeps one record per tab an agent opened, named by the tab's Chrome target id, in `~/.cache/chrome-devtools-mcp/tabs`:

- An agent lists, selects and closes only its own tabs. Page numbers are its own and stay the same between CLI calls. Another agent's page number is refused.
- A window that an agent's page opens belongs to the same agent.
- When the agent ends, its tabs close. The next browser call closes what a killed agent left.
- An empty tab that its agent has not used for ten minutes closes as well.
- A tab without a record belongs to a person and is never touched.

### Two windows, never more

The browser has one regular window and one incognito window. Agents only add tabs to them, always in the background.

- Both are normal, visible windows. They open once, without taking the focus, and stay where a person puts them. When the last agent leaves a window, an empty tab keeps it open.
- `openTab` in `tabs.ts` is the one place that opens a window. It asks Chrome what is open, one process at a time.
- A popup that a page opens with a size becomes a tab. Two gaps are left: a popup from a frame of another site still gets a window, and a tab that a page opens itself can bring its window to the front.

### One browser, whoever starts it

`chrome.ts` starts Chrome with the first call and leaves it running. An agent, the dev server, a timer and a terminal all get the same one:

- **Same profile:** `~/.cache/chrome-devtools-mcp/chrome-profile`, or `CHROME_USER_DATA_DIR`.
- **Same key store (Linux):** always `--password-store=basic`. Without it Chrome picks the store from the variables of its caller, and a start that cannot reach the desktop's key store deletes every login saved with it. With `basic`, everyone who can read the profile folder can read its cookies, so keep the folder private (mode 700) and out of backups that others can open. `CHROME_PASSWORD_STORE=kwallet6` or `gnome-libsecret` encrypts them with the desktop's key store. Chrome then starts only where that store can be reached.
- **Same window:** the desktop is looked up in the user's systemd session, because agents and timers do not inherit it. Without a desktop Chrome runs headless. Once somebody is signed in to the desktop, it restarts with a window at the next call that finds no open tab. `CHROME_HEADLESS=true` keeps it headless.
- **Protection:** if the profile holds logins this start cannot read, Chrome is not started and the tool says what to do.

### Signing in

Only a person signs in. `browser-sign-in --url=https://github.com/login` opens that page. When it leads on to a page that a guest does not get at the same address, the answer is `signedIn: true`. Otherwise the page stays open in a raised window as the person's own tab, and the same call tells later whether the login is there. A headless Chrome restarts for the window only while no tab is open.

### Guests, phones and pictures

- `browser-new-page` with `incognito` opens a tab in the one incognito window. All agents share its cookies and storage, and every other tool works in it.
- `fresh` clears that session first: cookies, storage, service workers and cache. Use it only if the test needs a visitor nobody has seen. It is refused while another agent used the window in the last ten minutes, or a person has a page open there. Idle agents keep an empty guest tab.
- `browser-emulate` sets a phone size (`viewport`) and dark mode, and turns JavaScript off (`javaScript: false`). The settings stay with the tab, also between CLI calls. `browser-resize-page` changes the emulated size, never the shared window.
- Tabs open in the background, and `browser-take-screenshot` works there. Only `bringToFront` and `background: false` raise the window.

The target ids come from our patch of `chrome-devtools-mcp` (`patches/`).

## Development

Add the definition, route, and translations alongside the existing tools, then run `vibe gen` to register the endpoint.

## Type Safety

All endpoints are fully typesafe with:

- Zod validation for request/response
- TypeScript types exported from definitions
- UI metadata for automatic form generation
- Translation keys for i18n support

## Testing

To test a tool endpoint via CLI:

```bash
vibe browser-click --uid "element-123"
vibe browser-navigate-page --type=url --url="https://example.com"
vibe browser-take-screenshot --format=png --full-page
```

Run the integration suite with a seeded development database and Chrome remote debugging enabled.

```bash
bun test --bail --isolate src/vibe/agent/tools/browser/browser-tools.test.ts
```

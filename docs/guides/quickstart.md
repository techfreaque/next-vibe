# Quick Start

Get up and running with NextVibe in 5 minutes.

---

## Prerequisites

Before you begin, ensure you have:

- **Bun** 1.3.0+ (recommended) or **Node.js** 20+
- **Docker** (optional, for auto-managed database)
- **Git** for version control

### Installing Bun

```bash
# macOS/Linux
curl -fsSL https://bun.sh/install | bash

# Windows
powershell -c "irm bun.sh/install.ps1 | iex"
```

### Docker (Optional but Recommended)

NextVibe can automatically manage PostgreSQL via Docker. If you prefer manual database setup, skip this step.

```bash
# macOS
brew install --cask docker

# Linux
sudo apt-get install docker.io docker-compose

# Windows
# Download from https://www.docker.com/products/docker-desktop
```

---

## Installation Steps

### 1. Fork and Clone

```bash
# Fork this repository on GitHub, then clone your fork:
git clone https://github.com/YOUR_USERNAME/next-vibe
cd next-vibe
```

### 2. Install Dependencies

```bash
# Using Bun (recommended)
bun install

# Or using npm
npm install
```

#### Bring upstream changes into your fork

Own the code and adopt changes on your schedule. next-vibe ships framework updates as Git commits, with no semantic-versioned upgrade track. Desktop installer releases have their own version numbers.

From your fork, add the upstream remote once. Then fetch it and review the incoming commits. Replace `<commit>` below with the hash of a change you want to bring over.

```bash
git remote add upstream https://github.com/techfreaque/next-vibe.git
git fetch upstream main
git log --oneline HEAD..upstream/main
git cherry-pick <commit>
```

Apply prerequisite commits in order, resolve conflicts in your fork, and run your checks before deploying. Review lockfile and database migration changes as part of the update.

### 3. First-Run Setup

**Option A - Web UI (recommended for new users):**

```bash
vibe dev
```

Start the dev server. The terminal prints a link to the setup page with a one-time code: open it and create your administrator account with your own email and password. The code changes at every start and ends once the account exists. Until then nobody can sign in, and there is no default password. The setup page then walks you through the rest step by step.

**Option B - CLI wizard:**

```bash
vibe dev                        # prints the one-time code, keep it running
vibe create-first-admin --code=<code> --email=<email> --password=<password>
vibe init
```

The first command line creates your administrator account, `vibe init` runs the interactive terminal wizard:

1. **Admin Account** - change email + password
2. **Database** - PostgreSQL connection URL
3. **Security Keys** - JWT secret + cron secret (auto-generated, confirm or replace)
4. **AI Provider** - OpenRouter API key (get free at openrouter.ai/keys) and/or Claude Code (auto-detects if `claude` CLI is installed)

Sensitive values are encrypted at rest. After the wizard, `.env` is written and you're ready to go.

You can also edit `.env` directly - `.env.example` documents every variable. Use `vibe system-settings` to view the current config with health indicators.

### Claude agents on Linux: install bwrap and socat

Skip this if you do not run Claude on your own subscription, or if the app runs on macOS (it uses the built-in Seatbelt).

Claude Code locks its shell commands in with two programs: `bwrap` limits which files a command can touch, `socat` limits the network. Install both on the machine that runs the app:

```bash
sudo apt-get install bubblewrap socat     # Debian, Ubuntu
sudo pacman -S bubblewrap socat           # Arch, Manjaro
```

`command -v bwrap socat` must print two paths. The Docker images of this repository contain neither program.

What happens when one of them is missing depends on the access level you picked for the agent:

| Access level      | What you see                                                                                                                                                                                                       |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Read only         | The agent reads and searches your files and answers, but it has no shell. No error appears.                                                                                                                        |
| Edit this project | Setup saves the agent. Its first message is refused: `Claude Code repo "workspace-write" requires an OS sandbox (bubblewrap bwrap and socat on Linux or Seatbelt on macOS) and will not silently run unsandboxed.` |
| Full access       | The agent runs. This level has no lock at all, with or without the two programs.                                                                                                                                   |

The app looks for both programs on every run: after the install, send the message again.

### 4. Start Development Server

```bash
vibe dev                        # TanStack/Vite (default)
vibe dev --framework=next       # Next.js dev server
```

This single command will:

- ✅ Start PostgreSQL in Docker (if not running)
- ✅ Create database if missing
- ✅ Run migrations
- ✅ Seed development data
- ✅ Start dev server on http://localhost:3000
- ✅ Start cron task runner

### No Docker? Use embedded PGlite

Don't want to run Docker? Point the database at a file instead of a Postgres server:

```bash
# In .env - relative or absolute path both work
DATABASE_URL="file:./chat-data/data.db"
```

With a `file:` URL, `vibe dev` runs on embedded PGlite and stores the database in a directory under `chat-data/`. Stop all processes using the database before upgrading a checkout with the old root-level `data.db`. The first upgraded process moves the directory on the same filesystem and verifies that it opens. If both paths contain data or the old database still has a PostgreSQL lock file, startup asks you to resolve the conflict before retrying.

Local builds and caches go under `.tmp/`. Preserve `chat-data/` when cleaning or replacing a checkout.

---

## Common Commands

### Development

```bash
vibe dev                        # Start dev server - TanStack/Vite (default)
vibe dev --framework=next       # Start dev server - Next.js
vibe check                      # Run lint + typecheck (AI's best friend)
vibe check src/path             # Check specific folder
bun run dev                     # Runs the default vibe dev command
```

### Database

```bash
vibe migrate --generate     # Generate migration from schema changes
vibe migrate                # Run pending migrations
vibe seed                   # Seed database with dev data
vibe reset                  # Drop DB + migrate + seed (fresh start)
vibe ping                   # Check database connection
vibe studio                 # Open Drizzle Studio (DB GUI)
```

### Code Quality

```bash
vibe check                  # Run lint + typecheck together
vibe lint                   # Linting only
vibe lint --fix             # Fix auto-fixable issues
vibe typecheck              # Type checking only
vibe test                   # Run tests
vibe test --watch           # Watch mode
```

### Configuration & Setup

```bash
vibe init                   # Run interactive setup wizard (wizard auto-starts if no .env)
vibe system-settings        # View all settings with health indicators (read-only)
```

### Production

Develop locally with TanStack Start and build the same pages and endpoint definitions for production with Next.js. The [web platform reference](../README.md#1-web-api-rest--nextjs-or-tanstackvite) lists the available targets.

```bash
vibe build                          # Build Next.js for production
vibe build --framework=tanstack     # Build TanStack/Vite (→ .dist-tanstack/)
vibe start                          # Start Next.js production server
vibe start --framework=tanstack     # Start TanStack production server
vibe rebuild                        # Rebuild & hot-restart (zero-downtime, Next.js only)
```

`vibe rebuild` regenerates code, builds Next.js, runs migrations, and hot-restarts the running `vibe start` process - zero downtime.

### React Native (beta)

```bash
bun native                  # Start Expo dev server
bun native:android          # Run on Android
bun native:ios              # Run on iOS (macOS only)
bun native:reset            # Clear cache and start
```

---

## Your First Endpoint

Let's create a simple endpoint to understand the pattern.

### 1. Create Folder Structure

```bash
mkdir -p src/hello/world
cd src/hello/world
```

### 2. Create `definition.ts`

```typescript
// src/hello/world/definition.ts
import { z } from "zod";
import { createEndpoint } from "@/system/unified-interface/shared/endpoints/definition/create";
import {
  objectField,
  requestField,
  responseField,
} from "@/system/unified-interface/shared/field/utils-new";
import {
  Methods,
  WidgetType,
  FieldDataType,
} from "@/system/unified-interface/shared/types/enums";

import { scopedTranslation } from "./i18n";

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["hello", "world"],
  title: "post.title",
  description: "post.description",

  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    usage: { request: "data", response: true },
    children: {
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "post.name.label",
        schema: z.string().min(1),
        columns: 12,
      }),
      message: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        content: "post.message.content",
        schema: z.string(),
      }),
    },
  }),
});

export default { POST };
```

### 3. Create `repository.ts`

```typescript
// src/hello/world/repository.ts
import "server-only";

import type { ResponseType } from "next-vibe/shared/types/response.schema";
import { success } from "next-vibe/shared/types/response.schema";
import type { EndpointLogger } from "@/system/unified-interface/shared/logger/endpoint";
import type { JwtPayloadType } from "@/user/auth/types";
import type { CountryLanguage } from "@/i18n/core/config";

export class HelloRepository {
  static async sayHello(
    data: { name: string },
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<{ message: string }>> {
    logger.info("Processing hello world request", {
      name: data.name,
      userId: user.id,
    });

    return success({
      message: `Hello, ${data.name}! Welcome to NextVibe.`,
    });
  }
}
```

### 4. Create `route.ts`

```typescript
// src/hello/world/route.ts
import { endpointsHandler } from "@/system/unified-interface/shared/endpoints/route/multi";
import { Methods } from "@/system/unified-interface/shared/types/enums";

import definitions from "./definition";
import { HelloRepository } from "./repository";

export const { POST, tools } = endpointsHandler({
  endpoint: definitions,
  [Methods.POST]: {
    handler: async ({ data, user, locale, logger }) =>
      await HelloRepository.sayHello(data, user, locale, logger),
  },
});
```

### 5. Add Translations

Create `i18n/en/index.ts` in the same folder:

```typescript
// src/hello/world/i18n/en/index.ts
export const translations = {
  post: {
    title: "Say Hello",
    description: "A simple hello endpoint",
    name: {
      label: "Your Name",
    },
    message: {
      content: "Response message",
    },
  },
};
```

### 6. Test Your Endpoint

```bash
# Via CLI
vibe hello_world --name="John"

# Output:
# Hello, John! Welcome to NextVibe.
```

**That's it!** You now have:

- 🌐 API endpoint: `POST /api/en-GLOBAL/hello/world`
- 💻 CLI command: `vibe hello:world --name="John"`
- 🔌 tRPC procedure: `trpc.hello.world.mutate({ name: "John" })` _(opt-in - run the tRPC generator to enable)_
- ⚛️ React hook: `useEndpoint(definitions)`

---

## Next Steps

### Learn the Patterns

- **[Endpoint Definitions](../patterns/definition.md)** - Master the definition pattern
- **[Database Patterns](../patterns/database.md)** - Work with Drizzle ORM
- **[i18n Patterns](../patterns/i18n.md)** - Type-safe translations
- **[Logger Patterns](../patterns/logger.md)** - Proper logging

### Explore the Example

- **[Unbottled.ai](https://unbottled.ai)** - Full commercial AI platform (<!-- model-count -->170+<!-- /model-count --> chat models) built with NextVibe

### Build Your Feature

1. Create folder structure for your domain
2. Define API contract in `definition.ts`
3. Implement business logic in `repository.ts`
4. Wire up handler in `route.ts`
5. Add translations
6. Run `vibe check`
7. Test via CLI
8. Use in React

---

## Troubleshooting

### Database Connection Issues

```bash
# Check if database is running
vibe dev

# reset dev db with
vibe dev -r
```

### TypeScript Errors

```bash
vibe check
```

---

## Additional Resources

- **[Main README](../../README.md)** - Framework overview
- **[Documentation Index](../README.md)** - All documentation
- **[Debugging Guide](./debugging.md)** - Debug techniques
- **[Contributing](../../CONTRIBUTING.md)** - Contribution guidelines

---

**Ready to build?** Start creating your first feature!

To check a build or startup for misplaced output, run it from a clean checkout with `bun scripts/check-working-tree.ts <command> [args...]`. Set up dependencies and local configuration first. The check reports any new top-level file or directory outside the two working folders.

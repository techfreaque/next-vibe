# next-vibe/ui Pattern

`next-vibe/ui/*` is the platform abstraction layer for all UI and framework utilities. It wraps Next.js, TanStack/Vite, and React Native behind identical import paths so the same component or hook works across all runtimes without conditionals.

**Rule: Never import directly from `next/*`, `expo-router`, `react-native`, or `@tanstack/react-router` in application code.** Always go through `next-vibe/ui/*`. The correct implementation resolves automatically based on the build target.

---

## What It Abstracts

### UI Components

Import from `next-vibe/ui/components/*` - never from `next/image`, `next/link`, or framework-specific component libraries.

| Import                                   | Web                      | Native               | TanStack                      |
| ---------------------------------------- | ------------------------ | -------------------- | ----------------------------- |
| `next-vibe/ui/components/link`           | `next/link`              | `expo-router` Link   | `@tanstack/react-router` Link |
| `next-vibe/ui/components/image`          | `next/image` (optimized) | React Native `Image` | plain `<img>`                 |
| `next-vibe/ui/components/button`         | shadcn/ui Button         | rn-primitives Button | shadcn/ui Button              |
| `next-vibe/ui/components/head`           | Next.js `<Head>`         | N/A                  | TanStack head()               |
| `next-vibe/ui/components/body`           | `<body>`                 | N/A                  | `<body>`                      |
| `next-vibe/ui/components/outlet`         | renders children         | N/A                  | TanStack `<Outlet>`           |
| `next-vibe/ui/components/theme-provider` | next-themes              | `Appearance` API     | next-themes                   |
| `next-vibe/ui/components/div`            | `<div>`                  | `<View>`             | `<div>`                       |
| `next-vibe/ui/components/span`           | `<span>`                 | `<Text>`             | `<span>`                      |
| All other `components/*`                 | shadcn/ui                | rn-primitives        | shadcn/ui                     |

### Navigation & Routing

Import from `next-vibe/ui/hooks/*` - never from `next/navigation` directly.

| Import                              | Web                             | Native            | TanStack                 |
| ----------------------------------- | ------------------------------- | ----------------- | ------------------------ |
| `next-vibe/ui/hooks/use-navigation` | `useRouter` (next/navigation)   | `useExpoRouter`   | `useNavigate`            |
| `next-vibe/ui/hooks/use-pathname`   | `usePathname` (next/navigation) | `useExpoPathname` | `useLocation().pathname` |

### Server & Platform Utilities

Import from `next-vibe/ui/lib/*` - never from `next/headers`, `next/navigation` (server), or `next/server` directly.

| Import                              | Web                                             | TanStack                          | Native              |
| ----------------------------------- | ----------------------------------------------- | --------------------------------- | ------------------- |
| `next-vibe/ui/lib/headers`          | `next/headers` cookies/headers                  | TanStack SSR shim                 | N/A                 |
| `next-vibe/ui/lib/redirect`         | `next/navigation` redirect                      | `@tanstack/react-router` redirect | expo-router replace |
| `next-vibe/ui/lib/not-found`        | `next/navigation` notFound                      | TanStack notFound                 | throws Error        |
| `next-vibe/ui/lib/request`          | `NextRequest`/`NextResponse` from `next/server` | Custom compatible classes         | N/A                 |
| `next-vibe/ui/lib/storage`          | `localStorage` (async wrapper)                  | `localStorage` (async wrapper)    | `AsyncStorage`      |
| `next-vibe/ui/lib/cookies` (client) | `document.cookie` wrapper                       | `document.cookie` wrapper         | `AsyncStorage`      |

---

## Usage Examples

```typescript
// ✅ Always - platform-agnostic
import { Button } from "next-vibe/ui/components/button";
import { Link } from "next-vibe/ui/components/link";
import { usePathname } from "next-vibe/ui/hooks/use-pathname";
import { cookies, headers } from "next-vibe/ui/lib/headers";
import { redirect } from "next-vibe/ui/lib/redirect";
import { storage } from "next-vibe/ui/lib/storage";

// ❌ Never - framework-specific
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Link } from "expo-router";
import { Link } from "@tanstack/react-router";
```

---

## `server-only` Guard

Use `"server-only"` (not the bare string) to prevent server modules from leaking into client bundles. On TanStack, this is shimmed to check `import.meta.env.SSR`.

```typescript
import "server-only"; // ✅ - works on Next.js and TanStack
```

Never use:

```typescript
if (typeof window === "undefined") { ... } // ❌ - fragile, not tree-shakeable
```

---

## Theme

Use `next-vibe/ui/components/theme-provider` for theme wrapping and `useThemeToggle()` for dark/light switching. On native it maps to `Appearance.setColorScheme()`. Never import `next-themes` directly.

---

## Tailwind & Styles

- Global CSS lives in `src/vibe/ui/globals.css` (Tailwind v4 + custom theme tokens)
- Use `className` props for all styling - no inline `style` unless doing dynamic values
- `next-vibe/ui/components/div` and `next-vibe/ui/components/span` resolve to `<View>`/`<Text>` on native and accept `className` via NativeWind
- Never use `style={{ ... }}` for static styles - always Tailwind classes

---

## React Native Specifics

When writing `widget.tsx` components that render on native:

- Use `next-vibe/ui/components/*` components - they resolve to the correct native primitives

**There is no runtime native check, and no `Platform.NATIVE`.** The `Platform` enum describes who _called_ the endpoint (`CLI`, `AI`, `MCP`, `NEXT_PAGE`, …), not what the UI is rendering on. Native is a **build target**: `next-vibe/ui/*` resolves to one of `src/vibe/ui/{web,native,tanstack,cli}` per bundle, so the swap happens before your code runs. Push the difference down into the `next-vibe/ui` component rather than branching in shared code.

- Never import from `react-native` directly in shared widget code
- Touch targets: minimum 44×44pt, stacked layouts, no hover-only interactions

---

## Anti-Patterns

```typescript
// ❌ Direct Next.js imports in shared code
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cookies } from "next/headers";

// ❌ Direct framework imports
import { Link } from "expo-router";
import { useNavigate } from "@tanstack/react-router";
import { Image } from "react-native";

// ❌ Inline styles for static values
<div style={{ display: "flex", gap: 16 }}>

// ❌ Direct next-themes
import { useTheme } from "next-themes";

// ✅ Correct
import { Div } from "next-vibe/ui/components/div";
import { Image } from "next-vibe/ui/components/image";
import { usePathname } from "next-vibe/ui/hooks/use-pathname";
import { cookies } from "next-vibe/ui/lib/headers";
<Div className="flex gap-4">
```

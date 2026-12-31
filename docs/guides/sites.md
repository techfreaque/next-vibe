# Sites

One checkout can hold several websites. Each is a group in `src/_pages/` that has a `site.ts`: `src/_pages/(<id>)/`. `VIBE_SITE=<id>` names the active one, `unbottled` without it. Addresses never show the group.

- **A route is a file.** `src/_pages/(<id>)/pricing/page.tsx` is `/pricing` of that site. It holds an own page or passes a shared one on. There is no list of pages anywhere else.
- **Nothing appears by itself.** All other pages in `src/_pages/` are shared. Groups without a `site.ts`, such as `(tools)`, only sort them. A new one has an address on a site only when that site passes it on.
- **An image holds one site.** Codegen, type check, lint, tests and builds read the active site and what it imports, not the others.

## Create a site

1. Make `src/_pages/(<id>)/` with `site.ts` (name and domain, nothing secret), `layout.tsx`, `page.tsx`, `not-found.tsx` and `error.tsx`. The id has lower case letters, digits and hyphens.
2. Pass on the shared pages it should have, in the same folder structure:

   ```tsx
   // src/_pages/(<id>)/tools/page.tsx
   export { default } from "@/_pages/tools/page";
   export * from "@/_pages/tools/page";
   ```

3. Put own pages, their parts (`_components/`) and texts (`i18n/`, every supported locale) into the folder. A site never imports another site, and shared code never imports a site.
4. Set `VIBE_SITE=<id>` and `NEXT_PUBLIC_APP_URL` in `.env`. Shared pages take the app name from `src/env/i18n/`.
5. Run `vibe gen`, then `vibe check 'src/_pages/(<id>)'` (shells need the quotes). Open every page.

## Work on two sites at once

`--site=<id>` runs a command for another site than the one in `.env`: `vibe dev --site=<id>`, `vibe gen --site=<id>`, `vibe check --site=<id> <files>`. `vibe image-push --site=<id> --push=false` builds its image. `vibe rebuild` and `vibe start` run the site in `.env` only.

- Each folder has one Atlas and one Hermes server per site. A new start replaces the running one of the same role and site, also with another `--port`. Where it cannot end that one, for example from a container, it refuses and names its PID.
- Every site starts on port 3000 (Atlas) or 3002 (Hermes). If another site, folder or program uses it, the server takes 10 more: 3010, then 3020. The first line of its log names the address and what holds the default port.
- PID file, log, caches and generated pages of the second site lie in `.tmp/sites/<id>/`.
- All sites of a role use the same database. The server of the site in `.env` does migrations, seeds and scheduled tasks. A server beside it skips them, and takes over tasks that stay overdue when the first one stops.

## Links to pages a site may not have

Menus, buttons, mails and sitemaps in shared code ask first:

```ts
import { hasPage } from "next-vibe/core/site/has-page";

hasPage("/skills"); // false on a site without that page
```

## After an update

Compare the shared pages in `src/_pages/` with the ones the site passes on, tell the owner which are new and what they do, and add only the ones they want.

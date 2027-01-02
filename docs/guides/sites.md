# Sites

One checkout can hold several websites. Each has a config, `src/env/sites/<id>.ts`, and a folder for its own pages, `src/_pages/(<id>)/`. `VIBE_SITE=<id>` names the active one, `unbottled` without it.

- **The config lists what the site is made of.** `pages` names folders in `src/_pages/`, `api` names modules from `src/vibe/core/installation-modules/catalog.ts`. The core is always in. What is not listed has no address, endpoint, tool or task.
- **A route is a file.** `src/_pages/(<id>)/pricing/page.tsx` is `/pricing`. Addresses never show the folder in brackets. The site's own folder wins over a module folder with the same address. Two module folders with one address are an error.
- **What lies in no brackets is the shell of every site:** root layout, error and not-found page. A site replaces one with a file of the same name in its own folder. A page there would open on every site.
- **Only the generators read the config.** Everything else reads their output. `vibe check`, `vibe deps` and the tests read the whole repository, whatever site is active.
- **An image holds one site.** All sites have the same database tables.

## Create a site

1. Write `src/env/sites/<id>.ts`. The id has lower case letters, digits and hyphens. Nothing secret goes in there.

   ```ts
   import { defineSite } from "next-vibe/core/site/define-site";

   export const site = defineSite({
     name: "Example",
     domain: "example.com",
     // Shown to visitors. Without a real one `vibe gen` stops.
     mail: "hello@your-domain.com",
     // Optional, small files in public/. Without them only the name shows.
     logo: { light: "/images/logo.webp", dark: "/images/logo-dark.webp" },
     // Files in public/, all required: see `SiteImages` in define-site.ts.
     images: { share: "/images/share.jpg", mark: "/images/mark.png" /* ... */ },
     color: "#0b4350",
     // Optional. Search engines hear only of these languages.
     languages: ["en"],
     pages: ["(example)", "(account)", "(tools)"],
     api: ["website", "support"],
   });
   ```

2. Make `src/_pages/(<id>)/` with `page.tsx`, the start page. Own pages, their parts (`_components/`) and texts (`i18n/`, every supported locale) go there too. A site never imports another site, and shared code never imports a site.
3. A layout in a listed folder comes with its pages. For your own header and footer around the account pages, add `src/_pages/(<id>)/user/(account)/layout.tsx`.

4. Set `VIBE_SITE=<id>` and `NEXT_PUBLIC_APP_URL` in `.env`. Shared pages, mails and the sender take name and address from the config.
5. Run `vibe gen`. It names every module or page folder the config still needs. Then run `vibe check 'src/_pages/(<id>)'` (shells need the quotes) and open every page.

In a fork, add what you do not use to the ignore list in `check.config.ts`, for example `src/_pages/(vibewerk)/**`. Lint and types follow that list. A file that a checked file imports is still read for its types.

## Build only a few doors

A public site for a product people run elsewhere needs its pages, a contact form and one administrator. Two more fields cut it down:

- `only` lists what is built out of `pages` and `api`. An entry with a leading slash is a page (`/prices`), any other one the address of an endpoint, with the tasks and seeds in its folder. `contact` is this folder only, `contact/*` also everything below it. What is not listed has no address and no job. An entry that names nothing stops `vibe gen`.
- `shows` lists the modules whose apps the public pages present although this site does not run them (`companyOwnerApps`). Without it the pages present what is built.

`src/env/sites/vibewerk.ts` is an example.

## Serve own files from the root

`robots.txt` and `favicon.ico` have a fixed address. What lies in `src/env/sites/<id>/public/` takes the place of the file of the same name in `public/` when the image is built. The dev server still shows the shared ones. Every site needs a `robots.txt`: the servers ask for it to see whether the app is ready.

## Run a second site in production

It gets an own image, container, database and accounts on Server 2, and ships with the normal release: `ha/README.md`, "A website of its own beside the home site".

## Tell search engines about the pages

The sitemap lists the shared pages the site has. A site with other pages writes `src/_pages/(<id>)/sitemap-pages.ts` with `sitemapPages`, a function that returns their paths. Its list takes the place of the shared one. `src/_pages/(vibewerk)/sitemap-pages.ts` is an example.

For assistants, a site writes `src/_pages/(<id>)/llms.ts` with `llmsDocument`, the text of `/llms.txt` and `/llms-full.txt`. Without it both answer 404. `src/_pages/(vibewerk)/llms.ts` is an example.

## Say shared texts in the words of a site

Sign-in, account pages and mails are shared. A site that speaks differently, for example "Sie", writes only the texts that differ:

- `src/_pages/(<id>)/shared-texts/i18n/index.ts` exports `siteTexts` with `en` and `<language>: () => require("./<language>").translations`. Each language is an object: scope name, then the texts. `satisfies OwnScopeTexts<...>` checks them against the shared ones.
- The name of a scope is the second argument of `createScopedTranslation`: the folder of its `i18n` folder without `src/`. Add it where it is missing.
- A language the site has no file for shows the site's English texts. What is not replaced stays shared.
- `"en-US"` beside `en` holds what Americans say differently. `internationalEnglish: "en-GB"` in the config writes dates the British way outside the United States.
- `vibe gen` hands the texts to every translation, in the browser, on the server and in scheduled tasks. The code that shows them does not change.
- `mail` is the sender of automatic mails and the default support address. Two sites can share one mailbox: give one a `ticketTag`, for example `Shop`. Its subjects then carry `Shop #T-12:` and the other site files no answer to them on its own ticket 12.
- `logo.email` in the config is the logo in mails. Without it a mail shows the name only.

`src/_pages/(vibewerk)/shared-texts/` is an example.

## Work on two sites at once

`--site=<id>` runs a command for another site than the one in `.env`: `vibe dev --site=<id>`, `vibe gen --site=<id>`. `vibe check` needs no site. `vibe image-push --site=<id>` builds its image. `vibe rebuild`, `vibe start` and `vibe ops-deploy` work for the site in `.env` only: set `VIBE_SITE=<id>` there.

- Each folder has one Atlas and one Hermes server per site. A new start replaces the running one of the same role and site, also with another `--port`. Where it cannot end that one, for example from a container, it refuses and names its PID.
- Every site starts on port 3000 (Atlas) or 3002 (Hermes). If another site, folder or program uses it, the server takes 10 more: 3010, then 3020. The first line of its log names the address and what holds the default port.
- Everything generated for the second site lies in `src/generated/sites/<id>/`, which Git ignores. Its PID file, log and caches lie in `.tmp/sites/<id>/`. Starting or generating it changes no file of the first site.
- All sites of a role use the same database. The server of the site in `.env` does migrations, seeds and scheduled tasks. A server beside it skips them, and takes over tasks that stay overdue when the first one stops.

## Links to pages a site may not have

Menus, buttons, mails and sitemaps in shared code ask first:

```ts
import { hasPage } from "next-vibe/core/site/has-page";

hasPage("/skills"); // false on a site without that page
```

## After an update

New pages and endpoints in the listed folders and modules appear by themselves. Compare the module list in the catalogue with the config, tell the owner what is new, and add only what they want.

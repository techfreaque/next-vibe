// AUTO-GENERATED from src/_pages/(invoices)/invoice/[invoiceId]/page.tsx. Add "use custom" to this file to preserve customizations.
import { createFileRoute } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { resolvePageHead } from "next-vibe/platforms/web/frameworks/tanstack-start/page-head";
import type { JSX } from "react";

import { TanstackPage as Page } from "@/_pages/(invoices)/invoice/[invoiceId]/page";

import { runPageLoader, toNextParams } from "../nextjs-compat-wrapper";

const loadData = createServerFn({ method: "GET" })
  .validator(
    (data: {
      params: Record<string, string>;
      search: Record<string, string>;
    }) => data,
  )
  .handler(async ({ data }) =>
    runPageLoader(async () => {
      const page = await import("@/_pages/(invoices)/invoice/[invoiceId]/page");
      const layout0 = await import("@/_pages/layout");
      const [pageData, head] = await Promise.all([
        page.tanstackLoader({
          params: Promise.resolve(toNextParams(data.params)),
          searchParams: Promise.resolve(data.search),
        }),
        resolvePageHead([
          () =>
            layout0.generateMetadata({
              params: Promise.resolve(toNextParams(data.params)),
            }),
          () =>
            page.generateMetadata({
              params: Promise.resolve(toNextParams(data.params)),
              searchParams: Promise.resolve(data.search),
            }),
        ]),
      ]);
      return { page: pageData, head };
    }),
  );

function PageComponent(): JSX.Element {
  return <Page {...Route.useLoaderData().page} />;
}

export const Route = createFileRoute("/$locale/invoice/$invoiceId/")({
  staleTime: 0,
  validateSearch: (search: Record<string, string>) => search,
  loaderDeps: ({ search }) => ({ search }),
  loader: ({ params, deps: { search } }) =>
    loadData({ data: { params: params as Record<string, string>, search } }),
  head: ({ loaderData }) => loaderData?.head ?? {},
  component: PageComponent,
});

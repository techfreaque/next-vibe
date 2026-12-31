# Sense read and view foundations

## Dashboards are lists of blocks

A dashboard never draws a number itself. One **block** is a figure of a source, optional steps, a display and a width. Everyone can add, remove, move and resize blocks. The stored layout is looked up in this order: own, company, shipped default.

| Part      | Where it lives                                                                                                        |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| Source    | `<area>/figures/`: a normal read endpoint. Each response field is one figure made with `senseFigureField`             |
| Dashboard | `<area>/dashboard/`: `layout.ts` holds the shipped blocks, `repository.ts` the access, the buttons and the links      |
| Shapes    | `next-vibe/dataflow/views/contracts/schema`: scalar, series, groups, records, funnel, cohort, status, goal            |
| Displays  | `next-vibe/dataflow/dashboard/schema` says which display accepts which shape, `dashboard/widget/results.tsx` draws it |

Blocks run as the person who looks at them, with the roles of the source endpoint. A block nobody may read shows that, never a number.

## Move a dashboard onto blocks

Examples: `src/sales/{figures,dashboard}` and `src/payment/{figures,dashboard}`.

1. Save the old response as JSON for a company with real data, and take pictures (1440 and 390, light and dark). List every number, link and button of the old page.
2. Create `<area>/figures/`: `constants.ts` (the alias), `definition.ts` with `senseSourceRequestFields` plus the scope such as `companyId`, `repository.ts` and `i18n/`. Move the queries there. Compute only what `figures` asks for: a dashboard asks for one or two.
3. Choose the shape by the meaning. An amount "as of now" is a scalar with a snapshot basis, an amount "in this period" has a flow basis and follows the range. Never add up different currencies: the company currency leads, the others follow in the same figure.
4. Give scalars and rows a `link` or `actions` where the old page had them.
5. Rebuild `<area>/dashboard/`: the definition uses `SenseDashboardWidgetLazy` and `dashboardFields`, `layout.ts` lists the blocks, the repository checks access and calls `SenseDashboardRepository.open`. Delete the old widget with its translations.
6. Move or write the test of the numbers in `figures/repository.test.ts`: access, currencies, empty company.
7. A new folder of an optional module goes into `src/vibe/core/installation-modules/catalog.ts`. Changes to the data refresh the dashboard with `apiClient.refetchEndpointVariants`.
8. Run `vibe gen`, restart the dev server (new route), compare the new figures with the saved JSON and look at the pictures side by side.

A display that is missing belongs in the framework, never in the area. A legal report with a fixed form stays a report and offers its key figures as a source.

## Offer a figure on every dashboard

Every dashboard's "Add a block" list offers the figures of all apps the viewer may read. Nothing is registered by hand:

- `vibe gen` finds each definition with `senseFigureField` or `collectionSummaryFields` and writes `src/generated/dataflow/figure-sources.ts`. The endpoint needs an alias and GET without required fields other than `companyId`, `range` and `figures`.
- A source with a `companyId` field serves the dashboards of a company, one without it the dashboards of the installation. Roles and switched-off modules of the source endpoint decide what a viewer finds.
- The label stands alone on a foreign dashboard, followed by the name of the app. "Total" or "Customer" says nothing there: name the figure ("Open receivables by customer").
- `onlyOn: "ownScreen"` keeps a figure on its own page: the total of one page of a list, or a number that needs a filter of that page. `onlyOn: "platform"` marks the figures of a company source that exist only for the whole installation.
- Filters of a page reach only its own sources (`sources` in the layout). `sourceParams` fills a nested request field with a dotted key: `"searchFilters.status"`.

## Settings of a dashboard

- `canShare` says who may set the layout for everyone. A company page asks the company role, a page of the installation the admin role. Without it nobody can.
- `defaultRange` is the period of blocks without their own. The period of a block wins over it, a period chosen for the page wins over both. Exact dates in `range` win over all of them.
- `visibleBlock` folds away shipped blocks behind a button. It never applies to a layout somebody changed.
- A block whose link would open the page it stands on shows no link.
- Steps of a block: `compare` (period before, same time last year), `limit` (warns, or marks the rows of a column), `sort`, `top` (picks after sorting), `columns`, `indicator` with a window size, `running` (total up to each point) and `divide` (by another number or line of the same shape). The engine divides, orders and adds up what the sources return, so a figure needs nothing for it. Give a line its own `total` when its buckets cannot be added: that also keeps running totals away from it.
- A block can carry `dates` instead of a named `period`. A block with the display `note` and the source `NOTE_SOURCE` reads nothing and shows its `text`.

## Totals above a list

A list gets one arrangeable block with its totals: spread `collectionSummaryFields` into the definition, wrap the read in `openCollectionSummary` and render `<SenseDashboardWidget inline filters={<></>} />` when `dashboardView` is set. Pass the filters of the list as `sourceParams` and apply `collectionSummaryPeriod(data)` in the read, or a block with its own period ignores them. Example: `src/subscription/admin/purchases`.

## Metric adapters

Use the schemas in `next-vibe/dataflow/views/contracts/schema` for stable metric IDs, versions, grain, time basis, units, allowed dimensions and typed filters. A query has an inclusive start, exclusive end, IANA timezone, granularity and comparison. A comparison can identify a second period or a second set of filters. A source should advertise and enforce only the combinations it supports.

Keep metric formulas in the domain repository. Bind the typed input, result schema and a pure adapter to `readSenseMetric` in `next-vibe/dataflow/views/query/metric`. Pass the current authenticated viewer, platform and any applicable company or instance. Authorize the current grant in `canRead` before reading source data, including for evidence and CSV. Resolve the adapter statically from trusted code. Use the existing endpoint definition and generated entry points to expose it.

`senseResultSchema` covers scalars with optional baselines, timestamped series, bounded groups and paged evidence records. Preserve null measurements and their coverage state. Use decimal strings for exact major-unit money or integer minor units with currency and precision. Hold an as-of snapshot apart from period flows. For prior periods with zero baselines, `senseDelta` returns the absolute difference and a null relative change. `senseBucketInterval` clips a selected bucket to the report range.

## Table reads

`next-vibe/dataflow/views/table/schema` defines a typed query and result. The source maps column IDs to an allowlist, filters and sorts before paging, and breaks ties with a stable unique key. Count the filtered result independently of page size. Pages start at 1 and default to 25 rows. Array order in `columns` is the export order.

The reusable `SenseTable` component in `next-vibe/dataflow/views/table/widget` takes the current query, response, translated columns and callbacks. Keep the query in the endpoint form. Provide an `onRowClick` callback when the source has an authorized drill. The CSV action requests a full filtered export from the source. It presents the download or clipboard action once the payload is available. If a source export exceeds its configured limit, return `exportState: "limit"`.

Use `senseTableCsv` with the full filtered and sorted rows, allowed column IDs and metadata such as scope, timezone, time bounds, currency and precision. The first CSV record contains a metadata JSON map, the second is the header, and the remaining records contain the data. The serializer escapes spreadsheet formula prefixes in strings.

## Personal view storage

Call `useSenseView(stableId, { instanceId, companyId })` inside an authenticated endpoint widget to access `saved`, `loaded`, `save(view)` and `reset()`. The versioned payload persists bounded range, dimension, comparison, layout ID, sort and column selection on the current client, under the authenticated account and view ID. Use a distinct stable ID per dashboard. Pass the applicable instance and company scope for views that can switch between them. The hook strips page, free-text search and export requests before storage. Apply the source's schema and authorization when restoring a saved view. The hook provides device-local preferences. A server-backed store can reuse the versioned payload for synchronization.

## Acquisition example

The generated `acquisition-report` GET retains its report response. The extra `sense` field describes the source and resolved query. Each metric’s `key` binds it to the report KPI and any matching series. `compare: "none"` disables the equal-length prior UTC range. Pass `table: { page: 1 }` to request source rows or supply table controls in that field. Pass `evidence: { page: 1 }` for the signup account cohort. Supply a returned bucket start in `evidence.bucket` to see one bucket, `evidence.sourceKey` for a selected source, or both. Preserve the report's range, dimension and segment filters when requesting the evidence. Pass `evidence.sourceMissing: true` for the unlabelled source. Leaving both source selectors unset selects all sources. Use an explicit page for option objects sent over GET.

Source-table signups count each eligible account once by its first qualifying lead. The signup evidence uses the same account assignment. The signup binding uses the existing all-accounts population. A strategy report with staff, banned and fixture exclusions has a different population. An unfiltered report also counts accounts without an effective lead before the range end. Evidence rows retain a null lead ID for those accounts. Legacy breakdowns remain available and grouped payer and revenue values may overlap across sources when an account has multiple leads.

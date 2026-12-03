# Sense read and view foundations

## Metric adapters

Use the schemas in `next-vibe/dataflow/views/contracts/schema` for stable metric IDs, versions, grain, time basis, units, allowed dimensions and typed filters. A query has an inclusive start, exclusive end, IANA timezone, granularity and comparison. A comparison can identify a second period or a second set of filters. A source should advertise and enforce only the combinations it supports.

Keep metric formulas in the domain repository. Bind the typed input, result schema and a pure adapter to `readSenseMetric` in `next-vibe/dataflow/views/query/metric`. Pass the current authenticated viewer, platform and any applicable company or instance. Authorize the current grant in `canRead` before reading source data, including for evidence and CSV. Resolve the adapter statically from trusted code. Use the existing endpoint definition and generated entry points to expose it.

`senseResultSchema` covers scalars with optional baselines, timestamped series, bounded groups and paged evidence records. Preserve null measurements and their coverage state. Use decimal strings for exact major-unit money or integer minor units with currency and precision. Hold an as-of snapshot apart from period flows. For prior periods with zero baselines, `senseDelta` returns the absolute difference and a null relative change. `senseBucketInterval` clips a selected bucket to the report range. `senseSeriesFromLegacyPoints` projects already-authorized graph points and leaves gaps empty.

## Table reads

`next-vibe/dataflow/views/table/schema` defines a typed query and result. The source maps column IDs to an allowlist, filters and sorts before paging, and breaks ties with a stable unique key. Count the filtered result independently of page size. Pages start at 1 and default to 25 rows. Array order in `columns` is the export order.

The reusable `SenseTable` component in `next-vibe/dataflow/views/table/widget` takes the current query, response, translated columns and callbacks. Keep the query in the endpoint form. Provide an `onRowClick` callback when the source has an authorized drill. The CSV action requests a full filtered export from the source. It presents the download or clipboard action once the payload is available. If a source export exceeds its configured limit, return `exportState: "limit"`.

Use `senseTableCsv` with the full filtered and sorted rows, allowed column IDs and metadata such as scope, timezone, time bounds, currency and precision. The first CSV record contains a metadata JSON map, the second is the header, and the remaining records contain the data. The serializer escapes spreadsheet formula prefixes in strings.

## Personal view storage

Call `useSenseView(stableId, { instanceId, companyId })` inside an authenticated endpoint widget to access `saved`, `loaded`, `save(view)` and `reset()`. The versioned payload persists bounded range, dimension, comparison, layout ID, sort and column selection on the current client, under the authenticated account and view ID. Use a distinct stable ID per dashboard. Pass the applicable instance and company scope for views that can switch between them. The hook strips page, free-text search and export requests before storage. Apply the source's schema and authorization when restoring a saved view. The hook provides device-local preferences. A server-backed store can reuse the versioned payload for synchronization.

## Acquisition example

The generated `acquisition-report` GET retains its report response. The extra `sense` field describes the source and resolved query. Each metric’s `key` binds it to the report KPI and any matching series. `compare: "none"` disables the equal-length prior UTC range. Pass `table: { page: 1 }` to request source rows or supply table controls in that field. Pass `evidence: { page: 1 }` for the signup account cohort. Supply a returned bucket start in `evidence.bucket` to see one bucket, `evidence.sourceKey` for a selected source, or both. Preserve the report's range, dimension and segment filters when requesting the evidence. Pass `evidence.sourceMissing: true` for the unlabelled source. Leaving both source selectors unset selects all sources. Use an explicit page for option objects sent over GET.

Source-table signups count each eligible account once by its first qualifying lead. The signup evidence uses the same account assignment. The signup binding uses the existing all-accounts population. A strategy report with staff, banned and fixture exclusions has a different population. An unfiltered report also counts accounts without an effective lead before the range end. Evidence rows retain a null lead ID for those accounts. Legacy breakdowns remain available and grouped payer and revenue values may overlap across sources when an account has multiple leads.

# Definition-driven collection views

Use `ui.kind: "collection"` and `ui.view` on an existing GET definition. The web Tools workspace reads the declaration and displays the authorized endpoint result through the shared collection canvas. Keep the existing request, response, URL-param and permission contracts. The normal route remains the authority for each read and action.

## Declare the collection

Extract the existing field tree to a `fields` variable when the view declares a reference. Use that same field tree in `createEndpoint` and `resourceViewRef`. Each column names a visible, labeled scalar child of the selected response array. The field widget supplies its display label and formatting. Set `columns` to control the order or omit it to use the supported children in declaration order. Pick a stable, required identifier and a user-facing title. A nullable title may use a domain display fallback through the `rowTitle` slot.

The customer invoice list uses its existing request and response keys in this declaration.

```ts
ui: {
  kind: "collection",
  recordOf: "invoice",
  scope: "company",
  view: {
    rows: "invoices",
    identity: "id",
    title: "invoiceNumber",
    columns: ["invoiceNumber", "customerName", "createdAt", "dueDate", "displayStatus", "amount", "amountDue"],
    filters: ["search", "status", "customerId"],
    paging: {
      kind: "page",
      page: "page",
      pageSize: "pageSize",
      total: "total",
      appliedPage: "currentPage",
      appliedPageSize: "pageSizeApplied",
    },
    company: { request: "companyId", response: "selectedCompanyId" },
    group: { field: "displayStatus" },
    totals: "collectionTotals",
    calendar: { field: "dueDate", basis: "date" },
    savable: ["status"],
    presets: [
      { id: "overdue", title: "widget.overdue", request: { status: OVERDUE_INVOICE_FILTER } },
    ],
    open: resourceViewRef(fields, "invoices", invoiceDetail.GET, {
      urlPathParams: { invoiceId: "id" },
    }),
    related: [
      resourceViewRef(fields, "invoices", customerDetail.GET, {
        urlPathParams: { id: { row: "customerId" } },
      }),
    ],
  },
},
```

Import `resourceViewRef` from `next-vibe/core/definition/resource-view`. Supply every required destination argument. Use a string to bind a row field or `{ request: "companyId" }` to bind a request field. `{ row: "customerId" }` guards a nullable source. When it is absent or invalid, the action is unavailable for that row. `related` and `activity` target existing GET definitions. `actions` can open a normal mutation form whose existing validation and submit controls still apply. The selected invoice opens its current detail, related customer account and authorized delivery history through registered routes.

Place scope and paging outside `filters` and `sort`. With a server-clamped page, declare the response keys the server actually applied. `group` arranges the current page when the endpoint is paged. Use `calendar.basis: "date"` for a stored date-only day, or `basis: "instant"` with an IANA `timezone` for instants. Allow only reusable enum, boolean, date or non-sensitive ID values in `savable`. Keep free text, company scope and paging outside favorites. Preset titles use the endpoint's scoped translations.

## Choose aggregate evidence

A complete collection returns every authorized row in a finite population. Declare `paging: { kind: "complete", max }` and document what bounds the source. The Refusal Index leaderboard returns one ranked row per configured benchmark model, bounded by `Object.keys(ChatModelId).length`. Its `group: { field: "tier" }` and `measures: [{ kind: "count" }, { kind: "sum", field: "judged", unit: "count" }]` expose model and judged-answer counts in pivot and graph views. The judged-answer sums reconcile to `overall.judged` in the same response. The repository reads stored benchmark results. `resourceViewRef(fields, "models", modelDetail.GET, { urlPathParams: { modelId: "modelId" } })` opens the benchmark evidence and approved samples for an individual model.

For paged data, declare `totals` only if a real response field contains full-filter decimal amounts partitioned by currency. Use [Sense read and view foundations](sense-views.md) for scoped server evidence. Invoices return the signed invoice amount across all matching rows in `collectionTotals`, even when the response contains one page. The count, currency totals and page query reuse the authorized invoice selection. The invoice status badge and group use the derived `displayStatus` field. The `status` request retains its existing server filter semantics.

### List footer totals

`sums` adds a footer row to the list view, like Odoo's list sums. Each entry names a number or decimal-string column, the row field with that row's currency, and optionally a response field with full-filter amounts:

```typescript
sums: [
  { field: "amount", currency: "currency", total: "collectionTotals" },
  { field: "amountDue", currency: "currency" },
],
```

Rules:

- Sums never mix currencies. Each currency gets its own amount.
- A declared `total` wins over the sum of the loaded page.
- The footer says whether it shows the full total, the page total or the selected rows' total.
- When a column covers only the loaded page, the footer marks it.
- Columns declared as `{ kind: "sum" }` in `measures` are totalled too.
- When a `total` duplicates `totals`, the list view shows only the footer, not the separate total line.

### Bulk actions

Selecting rows shows an Actions menu in the control panel and a "Select all N" link for the current page.

- "Export to CSV" downloads the selected rows with their visible columns.
- Every row action that needs no form is listed. It shows "3 of 5" when it applies to only some of the selection.
- A run asks for confirmation, then calls the normal mutation path record by record and announces progress.
- It ends with a done/failed summary that gives each failure's reason, then reloads the list. Failed rows stay selected for a retry.
- With one row selected, the regular action buttons still open their forms.
- Selection never spans pages: paged sources can't fetch every matching record cheaply.

## Keep specialized controls in slots

A local `view.controls` component wraps its `children` in `CollectionSlots` from `next-vibe/unified-ui/templates/collection/slots`. It runs in the standard widget context. Share the existing helpers with the fallback widget. Override domain-specific cells, request field controls, heading actions and footer facts through the slots. Call `useWidgetOnSubmit()` after updating a custom picker or page-size field when it should apply immediately. Normal endpoint rendering remains available for picker, remote, embedded responses and specialized request modes.

| Endpoint                  | Shared canvas                                                                            | Retained domain work                                                                                                                                                                                                       |
| ------------------------- | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `payment/invoice/list`    | List, cards, status groups, due-date calendar, filters, favorites and typed record links | Company and customer pickers, page size, guarded draft creation, invoice reference, overdue or credit badges and currency/date display. Retain the established credit picker canvas.                                       |
| Refusal Index leaderboard | List, cards, tier groups, full-population pivot and graph, typed per-model evidence link | Run metadata and overall rates from the current response. Category breakdown and approved samples are on the existing model detail.                                                                                        |
| `users/list`              | Existing Users collection workspace                                                      | Its audience toggles, combined support filters, row details, recovery, account creation and scoped full export share one controller. Retain that workspace until the shared canvas can preserve those operations together. |

## Verify the adoption

Run `vibe gen` and the scoped `vibe check` with the lead. Exercise the normal endpoint on desktop and phone with a populated response and an empty filter. Compare row IDs and order, labels, permissions, scope, Back navigation, currency and dates. Verify the existing picker or write form when applicable. Change a declared column and verify that the resolved workspace uses the corresponding response field widget. Run the two-pilot contract regression with `bun test --bail --isolate src/payment/invoice/list/resource-view.test.ts`.

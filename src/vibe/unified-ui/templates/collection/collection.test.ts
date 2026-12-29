import { resourceActionApplies } from "next-vibe/core/definition/resource-view";
import {
  bindResourceViewRef,
  resolveResourceView,
} from "next-vibe/core/definition/resource-view-resolver";
import type {
  UiActionEvaluation,
  UiActionRequest,
} from "next-vibe/core/definition/ui-action-result";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";
import type { CacheKeyRequestData } from "next-vibe/unified-ui/hooks/query-key-builder";
import { describe, expect, it } from "vitest";

import { OpportunityStatus } from "@/crm/enum";
import opportunityGet from "@/crm/opportunity/[opportunityId]/get/definition";
import opportunityLost from "@/crm/opportunity/[opportunityId]/lost/definition";
import opportunityMove from "@/crm/opportunity/[opportunityId]/move/definition";
import opportunityReopen from "@/crm/opportunity/[opportunityId]/reopen/definition";
import opportunityWon from "@/crm/opportunity/[opportunityId]/won/definition";
import opportunityList from "@/crm/opportunity/list/definition";
import billRecord from "@/payment/bill/[billId]/get/definition";
import { billCollectionDestination } from "@/payment/bill/list/collection";
import billList from "@/payment/bill/list/definition";
import { CheckoutMode, PaymentProvider, PaymentStatus } from "@/payment/enum";
import invoiceList from "@/payment/invoice/list/definition";
import {
  paymentCollectionDestination,
  paymentCollectionScope,
} from "@/payment/processor/collection-model";
import processor from "@/payment/processor/definition";
import { canStartStripeRefund } from "@/payment/refund/eligibility";
import { userCollectionDestination } from "@/users/list/collection";
import users from "@/users/list/definition";
import { UsersAudience } from "@/users/list/enum";
import { GET as userRecord } from "@/users/view/definition";

import { formatCollectionAmount } from "./format-collection-amount";
import {
  collectionAmounts,
  collectionExport,
  collectionRecordKey,
  collectionSelectionScope,
  currentCollectionExport,
  eligibleCollectionBulkAction,
  toggleCollectionSelection,
} from "./model";
import {
  collectionSearchParams,
  expandResourcePreset,
} from "./resource-request";
import { resourceActionMode } from "./row-actions";

const personA = "22cca261-5789-4d02-aa9c-26d1b6b986af";
const personB = "9dcfcdaa-6f32-4ea7-8180-4d662aaef27f";
const transactionId = "456e7890-e89b-42d3-a456-426614174000";
const customer: JwtPrivatePayloadType = {
  isPublic: false,
  id: personA,
  leadId: "5484c849-b20e-4dde-8971-ef0da51059b6",
  roles: [UserRole.CUSTOMER],
};
const admin: JwtPrivatePayloadType = { ...customer, roles: [UserRole.ADMIN] };

describe("collection workspace", () => {
  it("scopes selection to the authorized page, independent of display and export options", () => {
    const initial = collectionSelectionScope("scope", {});
    expect(
      collectionSelectionScope("scope", {
        page: 1,
        search: "",
        columns: ["id"],
        export: true,
      }),
    ).toBe(initial);
    expect(collectionSelectionScope("another-scope", {})).not.toBe(initial);
    expect(collectionSelectionScope("scope", { page: 2 })).not.toBe(initial);
    expect(collectionSelectionScope("scope", { search: "samira" })).not.toBe(
      initial,
    );
    expect(
      collectionSelectionScope("scope", {
        sort: { column: "date", direction: "desc" },
      }),
    ).not.toBe(initial);
  });

  it("adds exact decimals per currency and keeps full record identity in selection", () => {
    const payment = { recordOf: "payment", id: transactionId };
    const bill = { recordOf: "bill", id: transactionId };
    let selected = toggleCollectionSelection(new Set(), payment);
    selected = toggleCollectionSelection(selected, bill);
    selected = toggleCollectionSelection(selected, payment);
    expect([...selected]).toEqual([collectionRecordKey(bill)]);

    expect(
      collectionAmounts([
        { currency: "USD", amount: "0.10" },
        { currency: "EUR", amount: "9007199254740992.01" },
        { currency: "USD", amount: "0.20" },
        { currency: "EUR", amount: "-0.0001" },
      ]),
    ).toEqual([
      { currency: "EUR", amount: "9007199254740992.0099" },
      { currency: "USD", amount: "0.30" },
    ]);
  });

  it("exports the authorized rows, matches the exact filters and keeps denomination", () => {
    const input = processor.GET.requestSchema.parse({
      userId: personA,
      from: "2026-11-01",
    });
    const filters = paymentCollectionScope(input);
    const query = { export: true, columns: ["id", "amount"] };
    const result = collectionExport(
      [
        {
          key: transactionId,
          cells: { id: transactionId, amount: "10.25", currency: "EUR" },
        },
        {
          key: personB,
          cells: { id: personB, amount: "0.30", currency: "USD" },
        },
      ],
      ["id", "amount", "currency"],
      query,
      {
        filters,
        currency: "per-row",
        timezone: "UTC",
      },
    );
    expect(result?.csv).toContain(
      `id,amount,currency\r\n${transactionId},10.25,EUR\r\n${personB},0.30,USD`,
    );
    expect(currentCollectionExport(result, query, filters)).toBe(result);
    expect(
      currentCollectionExport(result, { ...query, columns: ["id"] }, filters),
    ).toBeUndefined();
    expect(
      currentCollectionExport(
        result,
        query,
        paymentCollectionScope({ ...input, userId: personB }),
      ),
    ).toBeUndefined();
  });

  it("keeps existing users-list cache callers valid", () => {
    const cacheFields: CacheKeyRequestData<typeof users.GET> = {
      payer: undefined,
    };
    expect(
      users.GET.requestSchema.parse(cacheFields).collection,
    ).toBeUndefined();
  });

  it("declares the collection options as a read cache key", () => {
    for (const endpoint of [users.GET, processor.GET, billList.GET]) {
      expect(endpoint.fields.children.collection.includeInCacheKey).toBe(true);
    }
  });

  it("keeps the normal authorization and exact record destinations", () => {
    // Bills are company-scoped and open to customers since ERP phase 6;
    // the admin-only collections stay closed to them.
    for (const [endpoint, customerAllowed] of [
      [processor.GET, false],
      [users.GET, false],
      [userRecord, false],
      [billList.GET, true],
      [billRecord.GET, true],
    ] as const) {
      expect(
        permissionsRegistry.validateEndpointAccess(
          endpoint,
          customer,
          Platform.NEXT_API,
        ).allowed,
      ).toBe(customerAllowed);
      expect(
        permissionsRegistry.validateEndpointAccess(
          endpoint,
          admin,
          Platform.NEXT_API,
        ).allowed,
      ).toBe(true);
    }
    const input = processor.GET.requestSchema.parse({
      from: "2026-11-01",
      to: "2026-11-23",
      status: PaymentStatus.SUCCEEDED,
      collection: { export: true },
      page: 2,
    });
    expect(
      processor.GET.requestSchema.parse(
        paymentCollectionDestination(input, {
          id: transactionId,
          userId: personB,
          currency: "EUR",
        }),
      ),
    ).toMatchObject({
      transactionId,
      userId: personB,
      currency: "EUR",
      from: input.from,
      to: input.to,
      status: input.status,
      page: 1,
    });
    expect(
      userRecord.requestSchema.parse(
        userCollectionDestination({ id: personB }),
      ),
    ).toMatchObject({ userId: personB });
    expect(billCollectionDestination({ id: transactionId })).toEqual({
      billId: transactionId,
    });
  });

  it("requires the server decision for the current selection and refund subject", () => {
    const record = { recordOf: "payment", id: transactionId };
    const request: UiActionRequest = {
      action: { method: "POST", path: ["payment", "refund"] },
      selection: {
        scope: { kind: "platform", instanceId: "atlas" },
        records: [record],
        requestRevision: "selection-1",
      },
    };
    const allowed: UiActionEvaluation = {
      ...request,
      version: 1,
      outcome: { status: "eligible", quoteId: "quote-1", effects: [] },
    };
    expect(eligibleCollectionBulkAction([record], request, allowed)).toBe(true);
    expect(
      eligibleCollectionBulkAction([record], request, {
        ...allowed,
        outcome: { status: "ineligible", reason: "refunded" },
      }),
    ).toBe(false);
    expect(
      eligibleCollectionBulkAction(
        [{ ...record, id: personB }],
        request,
        allowed,
      ),
    ).toBe(false);
    expect(
      eligibleCollectionBulkAction(
        [record],
        {
          ...request,
          selection: { ...request.selection, requestRevision: "selection-2" },
        },
        allowed,
      ),
    ).toBe(false);
    expect(
      canStartStripeRefund({
        provider: PaymentProvider.STRIPE,
        status: PaymentStatus.REFUNDED,
        mode: CheckoutMode.PAYMENT,
        amount: "12.50",
        providerPaymentIntentId: "pi_reference",
        providerSessionId: null,
      }),
    ).toBe(false);
  });

  it("trims trailing zeros past two decimals while preserving exact sub-cent amounts", () => {
    expect(
      formatCollectionAmount({ currency: "EUR", amount: "297.5000" }, "en-US"),
    ).toBe("EUR\u00a0297.50");
    expect(
      formatCollectionAmount({ currency: "EUR", amount: "0.0099" }, "en-US"),
    ).toBe("EUR\u00a00.0099");
  });
});

describe("collection deep links", () => {
  it("applies a browsing default before the first read and preserves search and explicit audiences", () => {
    const browseUsers = {
      requestSchema: users.GET.requestSchema,
      ui: {
        ...users.GET.ui,
        savedViews: users.GET.ui?.savedViews?.map((view) =>
          view.id === "humans" ? { ...view, default: true as const } : view,
        ),
      },
    };
    expect(expandResourcePreset(browseUsers, {})).toEqual({
      audience: UsersAudience.HUMANS,
    });
    expect(
      expandResourcePreset(browseUsers, { audience: UsersAudience.ALL }),
    ).toEqual({ audience: UsersAudience.ALL });
    expect(expandResourcePreset(browseUsers, { search: "Morgan" })).toEqual({
      search: "Morgan",
    });
  });

  it("expands ?preset=<id> into the preset's request fields", () => {
    expect(
      expandResourcePreset(invoiceList.GET, { preset: "overdue", page: "2" }),
    ).toEqual({ status: "overdue", page: "2" });
    // Explicit fields win over the preset; unknown presets are dropped.
    expect(
      expandResourcePreset(invoiceList.GET, {
        preset: "overdue",
        status: "enums.invoiceStatus.paid",
      }),
    ).toEqual({ status: "enums.invoiceStatus.paid" });
    expect(expandResourcePreset(invoiceList.GET, { preset: "nope" })).toEqual(
      {},
    );
  });

  it("drops the preset link once the list writes its own filters", () => {
    const view = invoiceList.GET.ui?.view;
    expect(view).toBeDefined();
    if (!view) {
      return;
    }
    const next = collectionSearchParams(
      new URLSearchParams("preset=overdue"),
      view,
      { status: "overdue" },
    );
    expect(next.get("preset")).toBeNull();
    expect(next.get("arg.status")).toBe("overdue");
  });

  it("keeps All when the page is loaded again although Unpaid is the default", () => {
    const view = invoiceList.GET.ui?.view;
    expect(view).toBeDefined();
    if (!view) {
      return;
    }
    const all = collectionSearchParams(new URLSearchParams(), view, {});
    expect(expandResourcePreset(invoiceList.GET, Object.fromEntries(all))).toEqual({});
    const unpaid = collectionSearchParams(all, view, { status: "open" });
    expect(unpaid.get("preset")).toBeNull();
  });
});

describe("collection row actions", () => {
  const view = opportunityList.GET.ui?.view;
  const shown = (status: string): (string | undefined)[] =>
    (view?.actions ?? [])
      .filter(({ when }) => resourceActionApplies(when, status))
      .map(({ path }) => path.at(-1));

  const row = { id: "2b1c0737-83b2-4736-9ee7-887433a64da2", title: "Deal" };

  it("decides how an action runs from its method and asked fields", () => {
    expect(resourceActionMode("POST", undefined)).toBe("run");
    expect(resourceActionMode("POST", ["lostReason"])).toBe("ask");
    expect(resourceActionMode("DELETE", undefined)).toBe("confirm");
    expect(resourceActionMode("PATCH", undefined)).toBe("open");
    expect(resourceActionMode("PATCH", ["quantity"])).toBe("ask");
    expect(resourceActionMode("GET", undefined)).toBe("open");
  });

  it("declares placement and asked fields on the pipeline actions", () => {
    expect(
      view?.actions?.map(({ path, ask, placement }) => ({
        action: path.at(-1),
        ask,
        placement,
      })),
    ).toEqual([
      { action: "won", ask: undefined, placement: "button" },
      { action: "lost", ask: ["lostReason"], placement: undefined },
      { action: "reopen", ask: undefined, placement: undefined },
    ]);
    const targets = [
      opportunityGet.GET,
      opportunityMove.POST,
      opportunityWon.POST,
      opportunityLost.POST,
      opportunityReopen.POST,
    ];
    const resolved = resolveResourceView(opportunityList.GET, view, (ref) =>
      targets.find((target) => {
        const method: string = target.method;
        return (
          method === ref.method && target.path.join("/") === ref.path.join("/")
        );
      }),
    );
    expect(resolved.ok ? [] : resolved.issues).toEqual([]);
  });

  it("binds an action with asked fields without the asked value", () => {
    const lost = view?.actions?.[1];
    expect(lost).toBeDefined();
    if (!lost) {
      return;
    }
    expect(bindResourceViewRef(lost, opportunityLost.POST, row, {})).toEqual({
      ok: true,
      args: { data: {}, urlPathParams: { opportunityId: row.id } },
    });
    // Without `ask` the required reason is missing, so the row cannot run it.
    const { ask, ...plain } = lost;
    expect(ask).toEqual(["lostReason"]);
    expect(bindResourceViewRef(plain, opportunityLost.POST, row, {}).ok).toBe(
      false,
    );
  });

  it("shows an action only on the rows its condition names", () => {
    expect(shown(OpportunityStatus.OPEN)).toEqual(["won", "lost"]);
    expect(shown(OpportunityStatus.WON)).toEqual(["reopen"]);
    expect(shown(OpportunityStatus.LOST)).toEqual(["reopen"]);
    expect(resourceActionApplies(undefined, "anything")).toBe(true);
    // A missing value counts as null.
    expect(
      resourceActionApplies({ field: "status", in: [null] }, undefined),
    ).toBe(true);
    expect(resourceActionApplies({ field: "status", in: [1] }, "1")).toBe(
      false,
    );
  });

  it("rejects a condition on a field the rows do not have", () => {
    expect(view).toBeDefined();
    if (!view) {
      return;
    }
    const broken = {
      ...view,
      actions: view.actions?.map((action, index) =>
        index === 0
          ? { ...action, when: { field: "nope", in: ["x"] } }
          : action,
      ),
    };
    const resolved = resolveResourceView(opportunityList.GET, broken);
    expect(
      resolved.ok ? [] : resolved.issues.map(({ path }) => path),
    ).toContain("actions.0.when");
  });
});

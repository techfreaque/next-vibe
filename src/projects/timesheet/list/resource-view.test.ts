import { expect, test } from "bun:test";
import { resourceActionApplies } from "next-vibe/core/definition/resource-view";
import {
  bindResourceViewRef,
  type FindResourceViewEndpoint,
  resolveResourceView,
} from "next-vibe/core/definition/resource-view-resolver";

import invoiceDetail from "@/payment/invoice/[invoiceId]/get/definition";

import projectDetail from "../../project/[projectId]/get/definition";
import timesheetDelete from "../[entryId]/delete/definition";
import timesheetUpdate from "../[entryId]/update/definition";
import timesheetList from "./definition";

const targets = [
  invoiceDetail.GET,
  projectDetail.GET,
  timesheetDelete.DELETE,
  timesheetUpdate.PATCH,
];
const findEndpoint: FindResourceViewEndpoint = (ref) =>
  targets.find(
    (target) =>
      target.method === ref.method &&
      target.path.join("/") === ref.path.join("/"),
  );

test("the timesheet collection binds correction, removal and source records", () => {
  const { GET } = timesheetList;
  const result = resolveResourceView(GET, GET.ui?.view, findEndpoint);
  expect(result.ok ? [] : result.issues).toEqual([]);
  if (!result.ok) {
    return;
  }
  const [edit, remove] = result.plan.view.actions ?? [];
  const [project, invoice] = result.plan.view.related ?? [];
  expect(edit?.method).toBe("PATCH");
  expect(remove?.method).toBe("DELETE");
  expect(project?.method).toBe("GET");
  expect(invoice?.method).toBe("GET");
  if (!edit || !remove || !project || !invoice) {
    return;
  }
  const row = {
    id: crypto.randomUUID(),
    projectId: crypto.randomUUID(),
    invoiceId: null,
    entryDate: "2026-12-07",
    hours: 2.5,
    description: "Review homepage wireframes",
    billable: false,
    taskId: null,
  };
  expect(
    bindResourceViewRef(edit, timesheetUpdate.PATCH, row, {}),
  ).toMatchObject({
    ok: true,
    args: {
      urlPathParams: { entryId: row.id },
      data: {
        entryDate: row.entryDate,
        hours: row.hours,
        description: row.description,
        billable: false,
        taskId: null,
      },
    },
  });
  expect(
    bindResourceViewRef(remove, timesheetDelete.DELETE, row, {}),
  ).toMatchObject({
    ok: true,
    args: { urlPathParams: { entryId: row.id } },
  });
  for (const action of [edit, remove]) {
    expect(resourceActionApplies(action.when, true)).toBe(true);
    expect(resourceActionApplies(action.when, false)).toBe(false);
  }
  expect(bindResourceViewRef(project, projectDetail.GET, row, {}).ok).toBe(
    true,
  );
  expect(bindResourceViewRef(invoice, invoiceDetail.GET, row, {}).ok).toBe(
    false,
  );
  const invoiceId = crypto.randomUUID();
  expect(
    bindResourceViewRef(invoice, invoiceDetail.GET, { ...row, invoiceId }, {}),
  ).toMatchObject({ ok: true, args: { urlPathParams: { invoiceId } } });
});

import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { AdminRecordDetail } from "../../_shared/admin-record-detail";
import { readBoundRecord } from "./model";
import { RecordTimeline } from "./timeline";

test("a record never edits the other selected customer when data arrives late", () => {
  const jonasId = "6578470a-e66c-4f39-abe6-41f0c63cba6f";
  const miaId = "5efffe21-3def-4993-9c33-d7036a340d2f";
  expect(readBoundRecord("customer", jonasId, miaId)).toBeUndefined();
  expect(readBoundRecord("customer", miaId, miaId)).toEqual({
    recordOf: "customer",
    id: miaId,
  });
  expect(readBoundRecord("customer", miaId, undefined)?.id).toBe(miaId);
});

test("record answers precede facts and the timeline follows the related content", () => {
  const html = renderToStaticMarkup(
    <AdminRecordDetail
      locale="en-US"
      title="Weber"
      subtitle="weber@example.test"
      answer="12 credits available"
      facts={[{ key: "role", label: "Account role", value: "Customer" }]}
      timeline={
        <RecordTimeline
          title="Account history"
          events={[{ id: "created", label: "Created", date: "December 3" }]}
        />
      }
    >
      <span>Related payments</span>
    </AdminRecordDetail>,
  );
  expect(html).toContain("weber@example.test");
  const order = [
    "12 credits available",
    "Account role",
    "Related payments",
    "Account history",
    "December 3",
  ].map((text) => html.indexOf(text));
  expect(order.every((index) => index >= 0)).toBe(true);
  expect(order).toEqual(order.toSorted((a, b) => a - b));
});

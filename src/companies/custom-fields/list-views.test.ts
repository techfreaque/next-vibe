/**
 * The lists that offer custom field columns and bulk edits resolve their
 * view contract against the real target endpoints.
 */

import { expect, test } from "bun:test";
import {
  type FindResourceViewEndpoint,
  resolveResourceView,
} from "next-vibe/core/definition/resource-view-resolver";

import partnerDetail from "@/contacts/partner/[partnerId]/get/definition";
import partnerBulkUpdate from "@/contacts/partner/bulk-update/definition";
import partnerList from "@/contacts/partner/list/definition";
import productDeactivate from "@/products/catalog/[productId]/deactivate/definition";
import productGet from "@/products/catalog/[productId]/get/definition";
import productBulkUpdate from "@/products/catalog/bulk-update/definition";
import productList from "@/products/catalog/list/definition";
import projectDetail from "@/projects/project/[projectId]/get/definition";
import projectList from "@/projects/project/list/definition";
import userDetail from "@/users/user/[id]/definition";

const targets = [
  partnerDetail.GET,
  partnerBulkUpdate.PATCH,
  productDeactivate.POST,
  productGet.GET,
  productBulkUpdate.PATCH,
  projectDetail.GET,
  userDetail.GET,
];
const findEndpoint: FindResourceViewEndpoint = (ref) =>
  targets.find(
    (target) =>
      target.method === ref.method &&
      target.path.join("/") === ref.path.join("/"),
  );

test.each([
  ["contacts", partnerList.GET, true],
  ["products", productList.GET, true],
  ["projects", projectList.GET, false],
] as const)("%s list resolves custom columns and bulk edit", (_, GET, bulk) => {
  const view = GET.ui?.view;
  const resolution = resolveResourceView(GET, view, findEndpoint);
  expect(resolution).toMatchObject({ ok: true });
  expect(view?.custom).toBeDefined();
  expect(Boolean(view?.bulkEdit)).toBe(bulk);
});

test("a bulk edit pointing at a field the target lacks is rejected", () => {
  const { GET } = productList;
  const view = GET.ui?.view;
  expect(view?.bulkEdit).toBeDefined();
  if (!view?.bulkEdit) {
    return;
  }
  const broken = {
    ...view,
    bulkEdit: { ...view.bulkEdit, fields: ["basePrice"] },
  };
  expect(resolveResourceView(GET, broken, findEndpoint)).toMatchObject({
    ok: false,
  });
});

import { expect, test } from "bun:test";

import { UserPermissionRole } from "../../identity/roles/enum";
import { isToolsAdminOperator } from "./admin-record-context";

test("shared confirmation recognizes admins and partner admins", () => {
  expect(isToolsAdminOperator([UserPermissionRole.ADMIN])).toBe(true);
  expect(isToolsAdminOperator([UserPermissionRole.PARTNER_ADMIN])).toBe(true);
  expect(isToolsAdminOperator([UserPermissionRole.PARTNER_EMPLOYEE])).toBe(false);
  expect(isToolsAdminOperator([UserPermissionRole.CUSTOMER])).toBe(false);
  expect(isToolsAdminOperator([])).toBe(false);
});

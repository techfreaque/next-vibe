/**
 * Stable ids of the demo studio's employees, shared by the HR, projects and
 * expenses seeds (seed files must not import each other).
 */

import { demoRecordId } from "@/companies/demo-company.repository";

export function demoEmployeeId(companyId: string, key: string): string {
  return demoRecordId(companyId, `employee:${key}`);
}

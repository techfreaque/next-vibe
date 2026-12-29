import { expect, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { buildKey } from "next-vibe/unified-ui/hooks/query-key-builder";

import { TransferStatus } from "../enum";
import warehouses from "../warehouse/list/definition";
import transfers from "./list/definition";

const logger = createEndpointLogger(false, defaultLocale);
const companyId = "00000000-0000-4000-8000-000000000001";
const otherCompanyId = "00000000-0000-4000-8000-000000000002";
const warehouseId = "00000000-0000-4000-8000-000000000003";

test("warehouse picker cache distinguishes company, active sites and the opposite site", () => {
  const keys = [
    { companyId },
    { companyId, activeOnly: true },
    { companyId, activeOnly: true, excludeWarehouseId: warehouseId },
    { companyId: otherCompanyId, activeOnly: true },
  ].map((request) =>
    buildKey<CreateApiEndpointAny>(
      "query",
      warehouses.GET,
      undefined,
      logger,
      request,
    ),
  );

  expect(new Set(keys).size).toBe(keys.length);
});

test("transfer picker cache distinguishes dispatch and receipt eligibility", () => {
  const dispatch = buildKey<CreateApiEndpointAny>(
    "query",
    transfers.GET,
    undefined,
    logger,
    {
      companyId,
      eligibleStatuses: [TransferStatus.DRAFT],
    },
  );
  const receive = buildKey<CreateApiEndpointAny>(
    "query",
    transfers.GET,
    undefined,
    logger,
    {
      companyId,
      eligibleStatuses: [TransferStatus.IN_TRANSIT],
    },
  );

  expect(dispatch).not.toBe(receive);
});

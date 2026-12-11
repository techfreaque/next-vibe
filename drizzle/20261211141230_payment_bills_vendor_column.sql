UPDATE "payment_bills" SET "vendor_id" = ("metadata"->>'vendorId')::uuid
WHERE "vendor_id" IS NULL
  AND "metadata" ? 'vendorId'
  AND ("metadata"->>'vendorId') ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  AND EXISTS (
    SELECT 1 FROM "purchasing_vendors" v
    WHERE v."id"::text = "payment_bills"."metadata"->>'vendorId'
      AND v."company_id" = "payment_bills"."company_id"
  );

-- A credit note belongs to the customer of the invoice it corrects.
UPDATE "payment_invoices" AS note
SET
  "partner_id" = coalesce(note."partner_id", original."partner_id"),
  "metadata" = jsonb_strip_nulls(jsonb_build_object(
    'customerId', original."metadata"->'customerId',
    'customerName', original."metadata"->'customerName'
  )) || note."metadata"
FROM "payment_invoices" AS original
WHERE original."id"::text = note."metadata"->>'originalInvoiceId'
  AND original."company_id" = note."company_id"
  AND note."amount" < 0
  AND (
    (note."partner_id" IS NULL AND original."partner_id" IS NOT NULL)
    OR (NOT note."metadata" ? 'customerId' AND original."metadata"->'customerId' IS NOT NULL)
    OR (NOT note."metadata" ? 'customerName' AND original."metadata"->'customerName' IS NOT NULL)
  );

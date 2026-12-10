ALTER TABLE "purchase_orders" ALTER COLUMN "status" SET DEFAULT 'enums.poStatus.draft';--> statement-breakpoint
UPDATE "purchase_orders" SET "status" = CASE "status"
	WHEN 'DRAFT' THEN 'enums.poStatus.draft'
	WHEN 'SENT' THEN 'enums.poStatus.sent'
	WHEN 'CONFIRMED' THEN 'enums.poStatus.confirmed'
	WHEN 'PARTIALLY_RECEIVED' THEN 'enums.poStatus.partiallyReceived'
	WHEN 'RECEIVED' THEN 'enums.poStatus.received'
	WHEN 'BILLED' THEN 'enums.poStatus.billed'
	WHEN 'CANCELLED' THEN 'enums.poStatus.cancelled'
	ELSE "status"
END
WHERE "status" IN ('DRAFT', 'SENT', 'CONFIRMED', 'PARTIALLY_RECEIVED', 'RECEIVED', 'BILLED', 'CANCELLED');

ALTER TABLE "warehouse_transfers" ALTER COLUMN "status" SET DEFAULT 'enums.transferStatus.draft';--> statement-breakpoint
UPDATE "warehouse_transfers" SET "status" = CASE "status"
	WHEN 'DRAFT' THEN 'enums.transferStatus.draft'
	WHEN 'IN_TRANSIT' THEN 'enums.transferStatus.inTransit'
	WHEN 'RECEIVED' THEN 'enums.transferStatus.received'
	WHEN 'CANCELLED' THEN 'enums.transferStatus.cancelled'
	ELSE "status"
END
WHERE "status" IN ('DRAFT', 'IN_TRANSIT', 'RECEIVED', 'CANCELLED');

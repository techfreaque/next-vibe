ALTER TABLE "payment_batch_items" ADD COLUMN "discount_amount" numeric(14, 2);--> statement-breakpoint
ALTER TABLE "payment_batch_items" ADD COLUMN "discount_until" date;
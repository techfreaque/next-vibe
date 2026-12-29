ALTER TABLE "pending_call_results" ADD COLUMN "media_receipt_id" text;--> statement-breakpoint
ALTER TABLE "pending_call_results" ADD COLUMN "media_peer_id" text;--> statement-breakpoint
ALTER TABLE "pending_call_results" ADD COLUMN "media_accepted" boolean;
CREATE TABLE "chat_public_bans" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subject_id" uuid NOT NULL,
	"account_ids" uuid[] NOT NULL,
	"reason" text NOT NULL,
	"note" text NOT NULL,
	"until" timestamp with time zone,
	"banned_at" timestamp with time zone DEFAULT now() NOT NULL,
	"banned_by_id" uuid NOT NULL,
	"banned_by_role" text NOT NULL,
	"lifted_at" timestamp with time zone,
	"lifted_by_id" uuid,
	"lifted_by_role" text,
	CONSTRAINT "chat_public_bans_has_subject" CHECK ("chat_public_bans"."subject_id" = ANY("chat_public_bans"."account_ids"))
);
--> statement-breakpoint
CREATE INDEX "chat_public_bans_accounts_idx" ON "chat_public_bans" USING gin ("account_ids");
CREATE TABLE "system_mailbox_waiting_mails" (
	"message_id" text PRIMARY KEY NOT NULL,
	"in_reply_to" text,
	"sender" text NOT NULL,
	"from_name" text NOT NULL,
	"recipient" text NOT NULL,
	"subject" text NOT NULL,
	"raw" text NOT NULL,
	"is_answer" boolean NOT NULL,
	"reply_target" jsonb,
	"user_id" uuid,
	"waiting_since" timestamp with time zone DEFAULT now() NOT NULL,
	"claimed_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "system_mailbox_waiting_mails_order_idx" ON "system_mailbox_waiting_mails" USING btree ("is_answer","waiting_since");
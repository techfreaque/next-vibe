CREATE TABLE "system_mailbox_suppression_rules" (
	"digest" text PRIMARY KEY NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "system_mailbox_suppression_digest_format" CHECK ("system_mailbox_suppression_rules"."digest" ~ '^[0-9a-f]{64}$')
);

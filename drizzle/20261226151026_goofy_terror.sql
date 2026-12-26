CREATE TABLE "system_mailbox_reply_reservations" (
	"parent_id" text PRIMARY KEY NOT NULL,
	"subject" text NOT NULL,
	"date" timestamp with time zone NOT NULL,
	"sent_at" timestamp with time zone
);

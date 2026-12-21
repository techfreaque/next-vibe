CREATE TABLE "contact_staff_notification_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"notification_id" uuid NOT NULL,
	"attempt_token" uuid NOT NULL,
	"phase" text NOT NULL,
	"state" text NOT NULL,
	"command" text,
	"smtp_status" integer,
	"response" text,
	"observed_message_id" text,
	"recorded_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contact_staff_notifications" (
	"id" uuid PRIMARY KEY NOT NULL,
	"ticket_message_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"recipient" text NOT NULL,
	"message_id" text NOT NULL,
	"locale" text NOT NULL,
	"subject" text NOT NULL,
	"html" text NOT NULL,
	"reply_to" text,
	"state" text DEFAULT 'queued' NOT NULL,
	"next_attempt_at" timestamp DEFAULT now() NOT NULL,
	"attempt_token" uuid,
	"attempt_started_at" timestamp,
	CONSTRAINT "contact_staff_notifications_message_id_unique" UNIQUE("message_id")
);
--> statement-breakpoint
ALTER TABLE "contact_ticket_messages" ADD COLUMN "staff_notification_intake" text;--> statement-breakpoint
ALTER TABLE "contact_staff_notification_events" ADD CONSTRAINT "contact_staff_notification_events_notification_id_contact_staff_notifications_id_fk" FOREIGN KEY ("notification_id") REFERENCES "public"."contact_staff_notifications"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_staff_notifications" ADD CONSTRAINT "contact_staff_notifications_ticket_message_id_contact_ticket_messages_id_fk" FOREIGN KEY ("ticket_message_id") REFERENCES "public"."contact_ticket_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_staff_notification_events_attempt_idx" ON "contact_staff_notification_events" USING btree ("notification_id","attempt_token");--> statement-breakpoint
CREATE UNIQUE INDEX "contact_staff_notifications_message_kind_recipient_uq" ON "contact_staff_notifications" USING btree ("ticket_message_id","kind","recipient");--> statement-breakpoint
CREATE INDEX "contact_staff_notifications_due_idx" ON "contact_staff_notifications" USING btree ("state","next_attempt_at");--> statement-breakpoint
CREATE INDEX "contact_staff_notifications_claim_idx" ON "contact_staff_notifications" USING btree ("state","attempt_started_at");
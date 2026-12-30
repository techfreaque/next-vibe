CREATE TABLE "contact_ticket_attachments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"message_id" uuid NOT NULL,
	"filename" text NOT NULL,
	"mime_type" text NOT NULL,
	"length" integer NOT NULL,
	"contents" "bytea" NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contact_ticket_attachments" ADD CONSTRAINT "contact_ticket_attachments_message_id_contact_ticket_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."contact_ticket_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_ticket_attachments_message_idx" ON "contact_ticket_attachments" USING btree ("message_id");
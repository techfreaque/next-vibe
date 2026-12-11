-- Customer mail answers filed on support tickets remember their Message-ID,
-- so the mailbox intake never files the same mail twice.
ALTER TABLE "contact_ticket_messages" ADD COLUMN "source_message_id" text;--> statement-breakpoint
CREATE UNIQUE INDEX "contact_ticket_messages_source_message_id_uq" ON "contact_ticket_messages" USING btree ("source_message_id");
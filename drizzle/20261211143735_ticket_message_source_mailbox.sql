-- Ticket messages the mail sync files remember the support mailbox they were
-- read from, so the ticket view can say "sent by mail from <mailbox>".
ALTER TABLE "contact_ticket_messages" ADD COLUMN "source_mailbox" text;
CREATE TABLE "contact_ticket_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"contact_id" uuid NOT NULL,
	"author_type" text NOT NULL,
	"author_user_id" uuid,
	"author_name" text,
	"body" text NOT NULL,
	"email_delivered" boolean,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "ticket_number" serial NOT NULL;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "category" text DEFAULT 'enums.category.other' NOT NULL;--> statement-breakpoint
ALTER TABLE "contact" ADD COLUMN "last_activity_at" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "contact_ticket_messages" ADD CONSTRAINT "contact_ticket_messages_contact_id_contact_id_fk" FOREIGN KEY ("contact_id") REFERENCES "public"."contact"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "contact_ticket_messages_contact_created_idx" ON "contact_ticket_messages" USING btree ("contact_id","created_at");--> statement-breakpoint
-- Existing contact submissions become tickets: numbered by age, categorised by subject, opening message recorded.
UPDATE "contact" AS c SET "ticket_number" = n.rn FROM (SELECT "id", row_number() OVER (ORDER BY "created_at", "id") AS rn FROM "contact") AS n WHERE c."id" = n."id";--> statement-breakpoint
SELECT setval(pg_get_serial_sequence('"contact"', 'ticket_number'), COALESCE((SELECT max("ticket_number") FROM "contact"), 0) + 1, false);--> statement-breakpoint
UPDATE "contact" SET "category" = CASE "subject"
  WHEN 'subject.bugReport' THEN 'enums.category.bug'
  WHEN 'subject.technicalSupport' THEN 'enums.category.bug'
  WHEN 'subject.featureRequest' THEN 'enums.category.featureRequest'
  WHEN 'subject.billingQuestion' THEN 'enums.category.billing'
  WHEN 'subject.helpSupport' THEN 'enums.category.question'
  WHEN 'subject.generalInquiry' THEN 'enums.category.question'
  WHEN 'subject.accountQuestion' THEN 'enums.category.question'
  WHEN 'subject.salesInquiry' THEN 'enums.category.question'
  ELSE 'enums.category.other' END;--> statement-breakpoint
UPDATE "contact" SET "last_activity_at" = "updated_at";--> statement-breakpoint
INSERT INTO "contact_ticket_messages" ("contact_id", "author_type", "author_user_id", "author_name", "body", "created_at") SELECT "id", 'enums.author.user', "user_id", "name", "message", "created_at" FROM "contact";--> statement-breakpoint
ALTER TABLE "contact" ADD CONSTRAINT "contact_ticket_number_unique" UNIQUE("ticket_number");
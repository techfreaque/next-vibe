CREATE TABLE "recipient_delivery_failures" (
	"email" text PRIMARY KEY NOT NULL,
	"first_failed_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
INSERT INTO "recipient_delivery_failures" ("email", "first_failed_at")
SELECT lower(btrim("recipient_email")), min("bounced_at" AT TIME ZONE 'UTC')
FROM "emails"
WHERE "uid" IS NULL AND "sent_at" IS NOT NULL AND "bounced_at" IS NOT NULL
GROUP BY lower(btrim("recipient_email"))
ON CONFLICT ("email") DO NOTHING;

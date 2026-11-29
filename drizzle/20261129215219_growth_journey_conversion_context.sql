ALTER TABLE "growth_journeys" ADD COLUMN "first_referrer_url" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "first_locale" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "first_geo_country" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "first_device_type" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "first_browser" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "last_referrer_url" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "signup_path" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "signup_flow" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "last_checkout_path" text;--> statement-breakpoint
ALTER TABLE "growth_journeys" ADD COLUMN "last_checkout_at" timestamp;--> statement-breakpoint
-- Backfill first-touch context for journeys that already belong to an
-- account (the ones the ops mails describe). Small: one row per user.
UPDATE "growth_journeys" j SET
  "first_locale" = substring(j."first_landing_path" from '^/([a-z]{2}-[A-Z]{2,6})(?:/|$)'),
  "first_geo_country" = l."geo_country",
  "first_device_type" = l."device_type",
  "first_browser" = l."browser"
FROM "leads" l
WHERE l."id" = j."lead_id" AND j."user_id" IS NOT NULL;

ALTER TABLE "newsletter_campaigns" VALIDATE CONSTRAINT "newsletter_campaigns_company_id_companies_id_fk";--> statement-breakpoint
ALTER TABLE "newsletter_subscriptions" VALIDATE CONSTRAINT "newsletter_subscriptions_company_id_companies_id_fk";--> statement-breakpoint
ALTER TABLE "newsletter_subscriptions" VALIDATE CONSTRAINT "newsletter_subscriptions_company_readers";--> statement-breakpoint
-- Atlas already built this index during the first local application.
DROP INDEX IF EXISTS "newsletter_subscriptions_company_email_idx";--> statement-breakpoint
CREATE UNIQUE INDEX CONCURRENTLY "newsletter_subscriptions_company_email_idx" ON "newsletter_subscriptions" USING btree ("company_id",lower(btrim("email"))) WHERE "newsletter_subscriptions"."company_id" is not null;

ALTER TABLE "newsletter_campaigns" ADD COLUMN "company_id" uuid;--> statement-breakpoint
ALTER TABLE "newsletter_subscriptions" ADD COLUMN "company_id" uuid;--> statement-breakpoint
ALTER TABLE "newsletter_subscriptions" ADD COLUMN "language" text;--> statement-breakpoint
ALTER TABLE "newsletter_campaigns" ADD CONSTRAINT "newsletter_campaigns_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action NOT VALID;--> statement-breakpoint
ALTER TABLE "newsletter_subscriptions" ADD CONSTRAINT "newsletter_subscriptions_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action NOT VALID;--> statement-breakpoint
ALTER TABLE "newsletter_subscriptions" ADD CONSTRAINT "newsletter_subscriptions_company_readers" CHECK ("newsletter_subscriptions"."company_id" is null or ("newsletter_subscriptions"."user_id" is null and "newsletter_subscriptions"."lead_id" is null and "newsletter_subscriptions"."confirmation_token" is null)) NOT VALID;--> statement-breakpoint
CREATE UNIQUE INDEX CONCURRENTLY "newsletter_subscriptions_platform_email_idx" ON "newsletter_subscriptions" USING btree ("email") WHERE "newsletter_subscriptions"."company_id" is null;

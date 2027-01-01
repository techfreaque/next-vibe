CREATE TABLE "subscription_cancellations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"subscription_id" uuid NOT NULL,
	"user_id" uuid,
	"plan_id" text NOT NULL,
	"billing_interval" text NOT NULL,
	"source" text,
	"canceled_at" timestamp with time zone NOT NULL,
	"reasons" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"follow_up_reason" text,
	"follow_up_choices" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"follow_up_text" text,
	"thread_id" uuid,
	"answered_at" timestamp with time zone,
	"answered_via" text,
	"closed_at" timestamp with time zone,
	"reported_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "subscription_cancellations" ADD CONSTRAINT "subscription_cancellations_subscription_id_subscriptions_id_fk" FOREIGN KEY ("subscription_id") REFERENCES "public"."subscriptions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription_cancellations" ADD CONSTRAINT "subscription_cancellations_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "subscription_cancellations" ADD CONSTRAINT "subscription_cancellations_thread_id_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_subscription_cancellations_open" ON "subscription_cancellations" USING btree ("subscription_id") WHERE "subscription_cancellations"."closed_at" IS NULL;--> statement-breakpoint
CREATE INDEX "idx_subscription_cancellations_user" ON "subscription_cancellations" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_subscription_cancellations_at" ON "subscription_cancellations" USING btree ("canceled_at");--> statement-breakpoint
-- Whop repeated the code of our own note as the customer's comment
-- ("low_quality", "low_quality: their words"): only their words stay.
UPDATE "subscriptions"
SET "cancellation_comment" = nullif(trim(regexp_replace("cancellation_comment", '^(customer_service|low_quality|missing_features|other|switched_service|too_complex|too_expensive|unused)(:\s*|$)', '')), '')
WHERE "cancellation_source" = 'enums.cancellationSource.inApp'
  AND "cancellation_comment" ~ '^(customer_service|low_quality|missing_features|other|switched_service|too_complex|too_expensive|unused)(:|$)';
--> statement-breakpoint
-- Every cancellation customers asked for so far, reported already.
INSERT INTO "subscription_cancellations"
  ("subscription_id", "user_id", "plan_id", "billing_interval", "source", "canceled_at", "reasons", "follow_up_reason", "follow_up_text", "answered_at", "answered_via", "reported_at")
SELECT s."id", s."user_id", s."plan_id", s."billing_interval", s."cancellation_source", s."canceled_at",
  CASE WHEN r.reason IS NULL THEN '[]'::jsonb ELSE jsonb_build_array(r.reason) END,
  CASE WHEN s."cancellation_comment" IS NOT NULL THEN coalesce(r.reason, 'enums.cancellation.other') END,
  s."cancellation_comment",
  CASE WHEN r.reason IS NOT NULL OR s."cancellation_comment" IS NOT NULL THEN s."canceled_at" END,
  CASE WHEN r.reason IS NOT NULL OR s."cancellation_comment" IS NOT NULL THEN
    CASE WHEN s."cancellation_source" = 'enums.cancellationSource.inApp' THEN 'page' ELSE 'provider' END END,
  now()
FROM "subscriptions" s
CROSS JOIN LATERAL (
  SELECT CASE
    WHEN s."cancellation_reason" IN ('enums.cancellation.customerService', 'enums.cancellation.badExperience') THEN 'enums.cancellation.other'
    ELSE s."cancellation_reason"
  END AS reason
) r
WHERE s."cancellation_trigger" = 'enums.cancellationTrigger.customerRequest'
  AND s."canceled_at" IS NOT NULL
ON CONFLICT DO NOTHING;

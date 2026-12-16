CREATE TABLE "public_cap_hourly_alert_state" (
	"utc_day" date PRIMARY KEY NOT NULL,
	"last_alert_at" timestamp NOT NULL,
	"last_hour" integer NOT NULL
);
--> statement-breakpoint
ALTER TABLE "public_free_tier_daily_cap" ADD COLUMN "pacing" jsonb DEFAULT '{"hourlyWeights":[4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667,4.166666666666667],"promptPercent":50,"limitedPercent":70,"slotFullPercent":100,"guestDailyLimit":10,"accountDailyLimit":20,"newsletterDailyLimit":40,"exhaustedPercent":0.1,"taperStartPercent":80,"taperRequestPercent":1,"taperMinCredits":0.5}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "public_free_tier_daily_cap" ADD COLUMN "alerts" jsonb DEFAULT '{"dailyThresholds":[80,100],"hourlyAlertEnabled":true,"hourlyDigestHours":3}'::jsonb NOT NULL;
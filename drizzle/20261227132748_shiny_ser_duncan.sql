ALTER TABLE "hr_employees" ADD COLUMN "work_week" text[];--> statement-breakpoint
ALTER TABLE "hr_employees" ADD COLUMN "extra_work_days" date[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
ALTER TABLE "hr_employees" ADD COLUMN "days_off" date[] DEFAULT '{}' NOT NULL;
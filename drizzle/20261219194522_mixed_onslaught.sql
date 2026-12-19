ALTER TABLE "lifecycle_enrollments" ADD COLUMN "first_due_at" timestamp with time zone;
--> statement-breakpoint
-- Active rows: the original due time of the current step was never stored;
-- next_due_at is the best known value (a held step counts from here on).
UPDATE "lifecycle_enrollments" SET "first_due_at" = "next_due_at" WHERE "status" = 'enums.enrollmentStatus.active';

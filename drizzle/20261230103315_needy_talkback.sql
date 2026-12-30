ALTER TABLE "cron_task_executions" ADD COLUMN "scheduled_at" timestamp;--> statement-breakpoint
ALTER TABLE "cron_tasks" ADD COLUMN "schedule_valid_from" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "cron_tasks" ADD COLUMN "last_ran_at" timestamp;--> statement-breakpoint
ALTER TABLE "cron_tasks" ADD COLUMN "last_skipped_at" timestamp;--> statement-breakpoint
ALTER TABLE "cron_tasks" ADD COLUMN "last_skip_reason" text;--> statement-breakpoint
CREATE FUNCTION cron_task_stamp_schedule_validity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF ROW(NEW.schedule, NEW.timezone, NEW.enabled, NEW.run_once, NEW.route_id, NEW.target_instance)
      IS DISTINCT FROM
      ROW(OLD.schedule, OLD.timezone, OLD.enabled, OLD.run_once, OLD.route_id, OLD.target_instance) THEN
    NEW.schedule_valid_from := timezone('UTC', statement_timestamp());
  END IF;
  RETURN NEW;
END;
$$;
--> statement-breakpoint
CREATE TRIGGER cron_task_schedule_validity
BEFORE UPDATE OF schedule, timezone, enabled, run_once, route_id, target_instance ON cron_tasks
FOR EACH ROW EXECUTE FUNCTION cron_task_stamp_schedule_validity();
--> statement-breakpoint
CREATE INDEX CONCURRENTLY "cron_task_executions_scheduled_at_idx" ON "cron_task_executions" USING btree ("scheduled_at");

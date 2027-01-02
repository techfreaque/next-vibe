-- A build from before ignores the column and runs on the cron line in "schedule".
-- Way back: restore the function of 20261230103315_needy_talkback, then drop the column.
ALTER TABLE "cron_tasks" ADD COLUMN IF NOT EXISTS "repeat_rule" text;--> statement-breakpoint
-- The trigger fires on "schedule", which is always written together with the rule.
CREATE OR REPLACE FUNCTION cron_task_stamp_schedule_validity() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF ROW(NEW.schedule, NEW.repeat_rule, NEW.timezone, NEW.enabled, NEW.run_once, NEW.route_id, NEW.target_instance)
      IS DISTINCT FROM
      ROW(OLD.schedule, OLD.repeat_rule, OLD.timezone, OLD.enabled, OLD.run_once, OLD.route_id, OLD.target_instance) THEN
    NEW.schedule_valid_from := timezone('UTC', statement_timestamp());
  END IF;
  RETURN NEW;
END;
$$;

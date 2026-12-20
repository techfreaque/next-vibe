CREATE TABLE "guest_pool_changes" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "guest_pool_changes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"lead_id" uuid NOT NULL,
	"deleted_from_pool_id" uuid
);
--> statement-breakpoint
CREATE INDEX "idx_guest_pool_changes_lead" ON "guest_pool_changes" USING btree ("lead_id");--> statement-breakpoint
CREATE INDEX "idx_guest_pool_changes_deleted_pool" ON "guest_pool_changes" USING btree ("deleted_from_pool_id") WHERE "guest_pool_changes"."deleted_from_pool_id" IS NOT NULL;
--> statement-breakpoint
-- Append changes in the graph writer's transaction. No foreground transaction
-- locks the maintenance row or waits for another component to be repaired.
CREATE FUNCTION guest_pool_queue_change(changed_lead uuid, include_neighbors boolean)
RETURNS void LANGUAGE sql VOLATILE AS $$
  INSERT INTO guest_pool_changes (lead_id)
  SELECT changed_lead
  UNION
  SELECT neighbor FROM guest_pool_neighbors(changed_lead) neighbor
  WHERE include_neighbors
$$;
--> statement-breakpoint
-- Also protect upgrades where the first migration already committed. No
-- transaction can still be running the old trigger when its helpers are dropped.
SET LOCAL lock_timeout = '3s';
--> statement-breakpoint
LOCK TABLE leads, lead_lead_links, user_lead_links IN SHARE ROW EXCLUSIVE MODE;
--> statement-breakpoint
CREATE OR REPLACE FUNCTION guest_pool_sync_graph() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'lead_lead_links' THEN
    IF TG_OP <> 'INSERT' THEN
      INSERT INTO guest_pool_changes (lead_id) VALUES (OLD.lead_id_1), (OLD.lead_id_2);
    END IF;
    IF TG_OP <> 'DELETE' THEN
      INSERT INTO guest_pool_changes (lead_id) VALUES (NEW.lead_id_1), (NEW.lead_id_2);
    END IF;
  ELSIF TG_TABLE_NAME = 'user_lead_links' THEN
    IF TG_OP <> 'INSERT' THEN
      -- The old lead can return to guest eligibility and bridge its neighbors.
      PERFORM guest_pool_queue_change(OLD.lead_id, true);
    END IF;
    IF TG_OP <> 'DELETE' THEN
      PERFORM guest_pool_queue_change(NEW.lead_id, false);
    END IF;
  ELSIF TG_OP = 'INSERT' THEN
    IF guest_pool_is_guest(NEW.id) THEN
      PERFORM guest_pool_add_lead(NEW.id, NULL);
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    -- Capture the pool before the membership FK cascade.
    INSERT INTO guest_pool_changes (lead_id, deleted_from_pool_id)
    VALUES (OLD.id, (SELECT pool_id FROM guest_pool_members WHERE lead_id = OLD.id));
    RETURN OLD;
  ELSE
    PERFORM guest_pool_queue_change(NEW.id, NOT NEW.is_bot AND NEW.converted_user_id IS NULL);
  END IF;
  RETURN NULL;
END
$$;
--> statement-breakpoint
DROP FUNCTION guest_pool_sync_lead(uuid);
--> statement-breakpoint
DROP FUNCTION guest_pool_sync_edge(uuid, uuid, boolean);
--> statement-breakpoint
DROP FUNCTION guest_pool_remove_lead(uuid);

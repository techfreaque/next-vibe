CREATE TABLE "guest_pool_maintenance" (
	"id" boolean PRIMARY KEY NOT NULL,
	"generation" uuid DEFAULT gen_random_uuid() NOT NULL,
	"backfill_complete" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guest_pool_members" (
	"lead_id" uuid PRIMARY KEY NOT NULL,
	"pool_id" uuid NOT NULL
);
--> statement-breakpoint
CREATE TABLE "guest_pools" (
	"pool_id" uuid PRIMARY KEY NOT NULL,
	"size" integer NOT NULL,
	"dirty_since" timestamp with time zone
);
--> statement-breakpoint
-- Queue behind in-flight writes for a bounded time. Keep this before the
-- first FK and trigger changes because PostgreSQL holds locks until commit.
SET LOCAL lock_timeout = '3s';
--> statement-breakpoint
LOCK TABLE leads, lead_lead_links, user_lead_links IN SHARE ROW EXCLUSIVE MODE;
--> statement-breakpoint
ALTER TABLE "guest_pool_members" ADD CONSTRAINT "guest_pool_members_lead_id_leads_id_fk" FOREIGN KEY ("lead_id") REFERENCES "public"."leads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "guest_pool_members" ADD CONSTRAINT "guest_pool_members_pool_id_guest_pools_pool_id_fk" FOREIGN KEY ("pool_id") REFERENCES "public"."guest_pools"("pool_id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_guest_pool_members_pool" ON "guest_pool_members" USING btree ("pool_id","lead_id");--> statement-breakpoint
CREATE INDEX "idx_guest_pools_dirty" ON "guest_pools" USING btree ("dirty_since") WHERE "guest_pools"."dirty_since" IS NOT NULL;
--> statement-breakpoint
INSERT INTO guest_pool_maintenance (id) VALUES (true);
--> statement-breakpoint
CREATE FUNCTION guest_pool_graph_lock() RETURNS void
LANGUAGE sql VOLATILE AS $$
  SELECT pg_advisory_xact_lock(1644397201, 1)
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_graph_changed() RETURNS uuid
LANGUAGE sql VOLATILE AS $$
  UPDATE guest_pool_maintenance SET generation = gen_random_uuid()
  WHERE id RETURNING generation
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_is_guest(guest_id uuid) RETURNS boolean
LANGUAGE sql STABLE AS $$
  SELECT EXISTS (
    SELECT 1 FROM leads l
    WHERE l.id = guest_id AND NOT l.is_bot AND l.converted_user_id IS NULL
      AND NOT EXISTS (SELECT 1 FROM user_lead_links ull WHERE ull.lead_id = l.id)
  )
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_neighbors(guest_id uuid) RETURNS SETOF uuid
LANGUAGE sql STABLE AS $$
  SELECT lead_id_2 FROM lead_lead_links WHERE lead_id_1 = guest_id
  UNION ALL
  SELECT lead_id_1 FROM lead_lead_links WHERE lead_id_2 = guest_id
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_add_lead(guest_id uuid, dirty_at timestamptz) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
  new_pool uuid := gen_random_uuid();
BEGIN
  INSERT INTO guest_pools (pool_id, size, dirty_since) VALUES (new_pool, 1, dirty_at);
  INSERT INTO guest_pool_members (lead_id, pool_id) VALUES (guest_id, new_pool);
END
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_remove_lead(guest_id uuid) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
  old_pool uuid;
BEGIN
  DELETE FROM guest_pool_members WHERE lead_id = guest_id RETURNING pool_id INTO old_pool;
  UPDATE guest_pools SET size = size - 1, dirty_since = coalesce(dirty_since, now())
  WHERE pool_id = old_pool;
  DELETE FROM guest_pools WHERE pool_id = old_pool AND size = 0;
END
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_sync_lead(guest_id uuid) RETURNS void
LANGUAGE plpgsql AS $$
BEGIN
  PERFORM guest_pool_graph_lock();
  IF guest_pool_is_guest(guest_id) THEN
    IF EXISTS (SELECT 1 FROM guest_pool_members WHERE lead_id = guest_id) THEN
      RETURN;
    END IF;
    -- The restored guest may join multiple components, including legacy leads
    -- awaiting backfill. Keep each affected pool on the exact walk until repaired.
    PERFORM guest_pool_add_lead(guest_id, now());
    UPDATE guest_pools SET dirty_since = now()
    WHERE dirty_since IS NULL AND pool_id IN (
      SELECT pool_id FROM guest_pool_members
      WHERE lead_id IN (SELECT guest_pool_neighbors(guest_id))
    );
  ELSE
    PERFORM guest_pool_remove_lead(guest_id);
  END IF;
  PERFORM guest_pool_graph_changed();
END
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_sync_edge(first_lead uuid, second_lead uuid, added boolean) RETURNS void
LANGUAGE plpgsql AS $$
DECLARE
  first_pool uuid;
  second_pool uuid;
  larger_pool guest_pools%ROWTYPE;
  smaller_pool guest_pools%ROWTYPE;
BEGIN
  PERFORM guest_pool_graph_lock();
  IF NOT guest_pool_is_guest(first_lead) OR NOT guest_pool_is_guest(second_lead) THEN
    RETURN;
  END IF;

  SELECT pool_id INTO first_pool FROM guest_pool_members WHERE lead_id = first_lead;
  SELECT pool_id INTO second_pool FROM guest_pool_members WHERE lead_id = second_lead;
  SELECT * INTO larger_pool FROM guest_pools
  WHERE pool_id IN (first_pool, second_pool) ORDER BY size DESC, pool_id LIMIT 1;
  SELECT * INTO smaller_pool FROM guest_pools
  WHERE pool_id IN (first_pool, second_pool) AND pool_id <> larger_pool.pool_id;

  IF added AND first_pool IS NOT NULL AND first_pool = second_pool
    AND larger_pool.dirty_since IS NULL THEN
    RETURN;
  END IF;

  IF added AND smaller_pool.pool_id IS NOT NULL
    AND larger_pool.dirty_since IS NULL AND smaller_pool.dirty_since IS NULL THEN
    -- Both complete components are known. Attach the smaller one so a new
    -- guest joining a large pool moves just the singleton member row.
    UPDATE guest_pool_members SET pool_id = larger_pool.pool_id
    WHERE pool_id = smaller_pool.pool_id;
    UPDATE guest_pools SET size = size + smaller_pool.size WHERE pool_id = larger_pool.pool_id;
    DELETE FROM guest_pools WHERE pool_id = smaller_pool.pool_id;
    -- Clean pools cannot be part of an in-progress backfill or repair.
    RETURN;
  ELSE
    UPDATE guest_pools SET dirty_since = now()
    WHERE dirty_since IS NULL AND pool_id IN (first_pool, second_pool);
  END IF;
  PERFORM guest_pool_graph_changed();
END
$$;
--> statement-breakpoint
CREATE FUNCTION guest_pool_sync_graph() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'lead_lead_links' THEN
    IF TG_OP <> 'INSERT' THEN
      PERFORM guest_pool_sync_edge(OLD.lead_id_1, OLD.lead_id_2, false);
    END IF;
    IF TG_OP <> 'DELETE' THEN
      PERFORM guest_pool_sync_edge(NEW.lead_id_1, NEW.lead_id_2, true);
    END IF;
  ELSIF TG_TABLE_NAME = 'user_lead_links' THEN
    IF TG_OP <> 'INSERT' THEN
      PERFORM guest_pool_sync_lead(OLD.lead_id);
    END IF;
    IF TG_OP <> 'DELETE' THEN
      PERFORM guest_pool_sync_lead(NEW.lead_id);
    END IF;
  ELSIF TG_OP = 'INSERT' THEN
    -- Normal inserts have no edges yet. Also handle a data-modifying CTE
    -- that inserts both a lead and its links within a single statement.
    IF guest_pool_is_guest(NEW.id) THEN
      IF EXISTS (SELECT guest_pool_neighbors(NEW.id)) THEN
        PERFORM guest_pool_sync_lead(NEW.id);
      ELSE
        PERFORM guest_pool_add_lead(NEW.id, NULL);
      END IF;
    END IF;
  ELSIF TG_OP = 'DELETE' THEN
    -- Remove membership before the lead FK cascade deletes it.
    PERFORM guest_pool_graph_lock();
    PERFORM guest_pool_remove_lead(OLD.id);
    PERFORM guest_pool_graph_changed();
    RETURN OLD;
  ELSE
    PERFORM guest_pool_sync_lead(NEW.id);
  END IF;
  RETURN NULL;
END
$$;
--> statement-breakpoint
-- AFTER triggers see the new eligibility, including changes made by FK
-- cascades. The z prefix puts the edge trigger after immediate FK checks.
CREATE TRIGGER z_guest_pool_lead_insert AFTER INSERT ON leads
FOR EACH ROW EXECUTE FUNCTION guest_pool_sync_graph();
--> statement-breakpoint
CREATE TRIGGER z_guest_pool_lead_update AFTER UPDATE OF is_bot, converted_user_id ON leads
FOR EACH ROW WHEN (OLD.is_bot IS DISTINCT FROM NEW.is_bot
  OR OLD.converted_user_id IS DISTINCT FROM NEW.converted_user_id)
EXECUTE FUNCTION guest_pool_sync_graph();
--> statement-breakpoint
CREATE TRIGGER z_guest_pool_lead_delete BEFORE DELETE ON leads
FOR EACH ROW EXECUTE FUNCTION guest_pool_sync_graph();
--> statement-breakpoint
CREATE TRIGGER z_guest_pool_edge AFTER INSERT OR DELETE OR UPDATE OF lead_id_1, lead_id_2 ON lead_lead_links
FOR EACH ROW EXECUTE FUNCTION guest_pool_sync_graph();
--> statement-breakpoint
CREATE TRIGGER z_guest_pool_ownership AFTER INSERT OR DELETE OR UPDATE OF lead_id ON user_lead_links
FOR EACH ROW EXECUTE FUNCTION guest_pool_sync_graph();

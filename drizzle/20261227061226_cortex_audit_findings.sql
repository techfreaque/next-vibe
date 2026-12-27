CREATE TABLE "cortex_audit_findings" (
	"audit_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"path" text NOT NULL,
	"finding" text NOT NULL,
	"checked_at" timestamp NOT NULL,
	CONSTRAINT "cortex_audit_findings_audit_id_path_pk" PRIMARY KEY("audit_id","path")
);
--> statement-breakpoint
ALTER TABLE "cortex_audit_findings" ADD CONSTRAINT "cortex_audit_findings_audit_id_cortex_audits_id_fk" FOREIGN KEY ("audit_id") REFERENCES "public"."cortex_audits"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cortex_audit_findings" ADD CONSTRAINT "cortex_audit_findings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cortex_audit_findings_file_idx" ON "cortex_audit_findings" USING btree ("user_id","path");--> statement-breakpoint
ALTER TABLE "cortex_audits" DROP COLUMN "findings";
--> statement-breakpoint
-- A finding is text about one file: it leaves with the file and moves with it,
-- whichever route, sync or clean-up does that.
CREATE FUNCTION cortex_findings_follow() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_OP = 'DELETE' OR NEW.is_deleted THEN
    DELETE FROM cortex_audit_findings
    WHERE user_id = OLD.user_id AND path = OLD.path;
  ELSE
    DELETE FROM cortex_audit_findings
    WHERE user_id = NEW.user_id AND path = NEW.path;
    -- A move sets updated_at: a finding that was up to date stays so, an
    -- outdated one stays outdated.
    UPDATE cortex_audit_findings
    SET path = NEW.path,
      checked_at = CASE
        WHEN date_trunc('milliseconds', OLD.updated_at) <= checked_at
          AND OLD.content IS NOT DISTINCT FROM NEW.content
        THEN NEW.updated_at ELSE checked_at END
    WHERE user_id = OLD.user_id AND path = OLD.path;
  END IF;
  RETURN NULL;
END
$$;
--> statement-breakpoint
CREATE TRIGGER cortex_findings_move AFTER UPDATE ON cortex_nodes FOR EACH ROW
  WHEN (OLD.path IS DISTINCT FROM NEW.path OR (NEW.is_deleted AND NOT OLD.is_deleted))
  EXECUTE FUNCTION cortex_findings_follow();
--> statement-breakpoint
CREATE TRIGGER cortex_findings_delete AFTER DELETE ON cortex_nodes FOR EACH ROW
  WHEN (NOT OLD.is_deleted) EXECUTE FUNCTION cortex_findings_follow();
--> statement-breakpoint
-- Skills, favorites and tasks need no row in cortex_nodes, so their findings
-- follow the source. A skill can be listed for people who only saved it.
CREATE INDEX "cortex_audit_findings_source_idx" ON "cortex_audit_findings" (cortex_source_key(path))
  WHERE cortex_source_key(path) IS NOT NULL;
--> statement-breakpoint
CREATE FUNCTION cortex_findings_forget_source() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  IF TG_TABLE_NAME = 'custom_skills' THEN
    DELETE FROM cortex_audit_findings
    WHERE path LIKE '/skills/%'
      AND cortex_source_key(path) IN (OLD.id::text, OLD.slug);
  ELSIF TG_TABLE_NAME = 'cron_tasks' THEN
    DELETE FROM cortex_audit_findings
    WHERE path LIKE '/tasks/%' AND cortex_source_key(path) = OLD.id;
  ELSE
    -- The file name as the listing builds it (cortex/mounts/favorites.ts).
    DELETE FROM cortex_audit_findings
    WHERE user_id = OLD.user_id AND path = '/favorites/' || CASE
      WHEN OLD.slug <> '' THEN OLD.slug
      WHEN OLD.variant_id <> 'default' THEN OLD.character_id || '-' || OLD.variant_id
      ELSE OLD.character_id END;
    -- Someone else's skill leaves the listing with the last favorite of it.
    IF OLD.character_id ~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$' THEN
      DELETE FROM cortex_audit_findings f USING custom_skills s
      WHERE s.id = OLD.character_id::uuid
        AND s.user_id IS DISTINCT FROM OLD.user_id
        AND f.user_id = OLD.user_id AND f.path LIKE '/skills/%'
        AND cortex_source_key(f.path) IN (s.id::text, s.slug)
        AND NOT EXISTS (
          SELECT 1 FROM chat_favorites c
          WHERE c.user_id = OLD.user_id AND c.character_id = OLD.character_id);
    END IF;
  END IF;
  RETURN NULL;
END
$$;
--> statement-breakpoint
CREATE TRIGGER cortex_findings_skill AFTER DELETE ON custom_skills FOR EACH ROW
  EXECUTE FUNCTION cortex_findings_forget_source();
--> statement-breakpoint
-- Another set of variants means other file names.
CREATE TRIGGER cortex_findings_skill_variants AFTER UPDATE OF variants ON custom_skills FOR EACH ROW
  WHEN (OLD.variants IS DISTINCT FROM NEW.variants)
  EXECUTE FUNCTION cortex_findings_forget_source();
--> statement-breakpoint
CREATE TRIGGER cortex_findings_task AFTER DELETE ON cron_tasks FOR EACH ROW
  EXECUTE FUNCTION cortex_findings_forget_source();
--> statement-breakpoint
CREATE TRIGGER cortex_findings_favorite AFTER DELETE ON chat_favorites FOR EACH ROW
  EXECUTE FUNCTION cortex_findings_forget_source();
--> statement-breakpoint
CREATE TRIGGER cortex_findings_favorite_name AFTER UPDATE OF slug, character_id, variant_id ON chat_favorites FOR EACH ROW
  WHEN (OLD.slug IS DISTINCT FROM NEW.slug OR OLD.character_id IS DISTINCT FROM NEW.character_id
    OR OLD.variant_id IS DISTINCT FROM NEW.variant_id)
  EXECUTE FUNCTION cortex_findings_forget_source();

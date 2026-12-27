-- No text of a user leaves without a version. The store writes one with every
-- delete. The database makes sure of it for everything else: the release
-- before the store, which still serves while servers are replaced (it deleted
-- without a version), a script, a route somebody adds later.
CREATE FUNCTION cortex_delete_keeps_version() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  -- An account that is being deleted takes its files with it.
  INSERT INTO cortex_node_revisions
    (user_id, path, before_content, after_content, source, operation, node_id, protection_mode, created_at)
  SELECT OLD.user_id, OLD.path, COALESCE(OLD.content, ''), '',
    'enums.source.background', 'enums.operation.delete', OLD.id, OLD.protection_mode, clock_timestamp()
  WHERE EXISTS (SELECT 1 FROM users WHERE id = OLD.user_id)
    AND NOT EXISTS (
      SELECT 1 FROM cortex_node_revisions
      WHERE node_id = OLD.id
        AND operation = 'enums.operation.delete'
        AND created_at >= transaction_timestamp());
  RETURN NULL;
END
$$;
--> statement-breakpoint
CREATE TRIGGER cortex_tombstone_keeps_version AFTER UPDATE ON cortex_nodes FOR EACH ROW
  WHEN (NEW.is_deleted AND NOT OLD.is_deleted AND OLD.node_type = 'enums.nodeType.file'
    AND (OLD.path LIKE '/documents/%' OR OLD.path LIKE '/memories/%'))
  EXECUTE FUNCTION cortex_delete_keeps_version();
--> statement-breakpoint
CREATE TRIGGER cortex_row_delete_keeps_version AFTER DELETE ON cortex_nodes FOR EACH ROW
  WHEN (NOT OLD.is_deleted AND OLD.node_type = 'enums.nodeType.file'
    AND (OLD.path LIKE '/documents/%' OR OLD.path LIKE '/memories/%'))
  EXECUTE FUNCTION cortex_delete_keeps_version();

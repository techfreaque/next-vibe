-- The newsletter was a part of the marketing module. Who had that off keeps
-- the newsletter off.
UPDATE "installation_module_settings"
SET "disabled" = array_append("disabled", 'newsletter')
WHERE 'marketing' = ANY("disabled") AND NOT 'newsletter' = ANY("disabled");

CREATE TABLE IF NOT EXISTS "installation_module_settings" (
	"singleton" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"disabled" text[] NOT NULL,
	"revision" uuid DEFAULT gen_random_uuid() NOT NULL,
	CONSTRAINT "installation_module_settings_singleton" CHECK ("installation_module_settings"."singleton")
);

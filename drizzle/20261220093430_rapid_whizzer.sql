ALTER TABLE "cortex_nodes" ADD COLUMN "protection_mode" text DEFAULT 'enums.protectionMode.none' NOT NULL;--> statement-breakpoint
ALTER TABLE "custom_skills" ADD COLUMN "tool_guardrails" jsonb;
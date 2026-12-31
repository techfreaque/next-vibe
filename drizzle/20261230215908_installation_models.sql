CREATE TABLE "installation_model_settings" (
	"singleton" boolean PRIMARY KEY DEFAULT true NOT NULL,
	"approved" jsonb,
	"defaults" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"revision" uuid DEFAULT gen_random_uuid() NOT NULL,
	CONSTRAINT "installation_model_settings_singleton" CHECK ("installation_model_settings"."singleton")
);
--> statement-breakpoint
CREATE TABLE "model_provider_facts" (
	"provider" text PRIMARY KEY NOT NULL,
	"country" text,
	"agreement" text,
	"agreement_date" text,
	"agreement_url" text,
	"note" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "own_model_servers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"name" text NOT NULL,
	"base_url" text NOT NULL,
	"encrypted_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "own_models" (
	"place" text PRIMARY KEY NOT NULL,
	"server_id" uuid,
	"remote_id" text NOT NULL,
	"name" text NOT NULL,
	"context_window" integer NOT NULL,
	"reads_images" boolean DEFAULT false NOT NULL,
	"uses_tools" boolean DEFAULT false NOT NULL,
	"input_cost" double precision DEFAULT 0 NOT NULL,
	"output_cost" double precision DEFAULT 0 NOT NULL,
	"removed_at" timestamp with time zone
);
--> statement-breakpoint
ALTER TABLE "own_models" ADD CONSTRAINT "own_models_server_id_own_model_servers_id_fk" FOREIGN KEY ("server_id") REFERENCES "public"."own_model_servers"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE TABLE "tool_approval_rules" (
	"tool" text PRIMARY KEY NOT NULL,
	"roles" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);

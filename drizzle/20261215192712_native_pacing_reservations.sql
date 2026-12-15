CREATE TABLE "agent_pacing_reservations" (
	"run_id" uuid PRIMARY KEY NOT NULL,
	"thread_id" uuid NOT NULL,
	"actor_id" uuid NOT NULL,
	"source" text NOT NULL,
	"reserved_value_usd" double precision,
	"settled_value_usd" double precision,
	"settled_at" timestamp with time zone,
	"released_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "agent_pacing_reservations_source_settled_at_idx" ON "agent_pacing_reservations" USING btree ("source","settled_at");
CREATE TABLE "cortex_dream_pieces" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"run_id" uuid NOT NULL,
	"task_id" text NOT NULL,
	"read_until" timestamp (3) NOT NULL,
	"read_until_id" uuid NOT NULL,
	"messages" integer NOT NULL,
	"files" integer NOT NULL,
	"paths" jsonb NOT NULL,
	"summary" text NOT NULL,
	"credits" double precision NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cortex_dream_pieces" ADD CONSTRAINT "cortex_dream_pieces_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "cortex_dream_pieces_progress_idx" ON "cortex_dream_pieces" USING btree ("user_id","read_until","read_until_id");--> statement-breakpoint
CREATE INDEX "cortex_dream_pieces_run_idx" ON "cortex_dream_pieces" USING btree ("user_id","run_id");
CREATE TABLE "cortex_node_revisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"path" text NOT NULL,
	"before_content" text NOT NULL,
	"after_content" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "cortex_node_revisions" ADD CONSTRAINT "cortex_node_revisions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cortex_node_revisions_user_path_idx" ON "cortex_node_revisions" USING btree ("user_id","path","created_at");--> statement-breakpoint
CREATE INDEX "cortex_node_revisions_user_created_idx" ON "cortex_node_revisions" USING btree ("user_id","created_at");
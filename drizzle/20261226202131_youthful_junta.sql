CREATE TABLE "stored_file_link_audit" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_user_id" uuid,
	"surface" text NOT NULL,
	"platform" text NOT NULL,
	"remote_instance_id" text,
	"remote_user_id" text,
	"request_id" text,
	"owner_user_id" uuid,
	"owner_lead_id" uuid,
	"thread_id" text NOT NULL,
	"filename" text NOT NULL,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "stored_file_link_audit" ADD CONSTRAINT "stored_file_link_audit_actor_user_id_users_id_fk" FOREIGN KEY ("actor_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stored_file_link_audit" ADD CONSTRAINT "stored_file_link_audit_owner_user_id_users_id_fk" FOREIGN KEY ("owner_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "stored_file_link_audit" ADD CONSTRAINT "stored_file_link_audit_owner_lead_id_leads_id_fk" FOREIGN KEY ("owner_lead_id") REFERENCES "public"."leads"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "stored_file_link_audit_file_idx" ON "stored_file_link_audit" USING btree ("thread_id","filename");--> statement-breakpoint
CREATE INDEX "stored_file_link_audit_actor_idx" ON "stored_file_link_audit" USING btree ("actor_user_id","created_at");
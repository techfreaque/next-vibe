CREATE TABLE "project_task_activities" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"task_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"body" text,
	"from_status" text,
	"to_status" text,
	"changed_fields" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"author_user_id" uuid,
	"author_agent" text,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "assignee_label" text;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "tags" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "links" jsonb DEFAULT '[]'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "created_by_agent" text;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "updated_by_user_id" uuid;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "updated_by_agent" text;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "last_person_activity_at" timestamp;--> statement-breakpoint
ALTER TABLE "project_tasks" ADD COLUMN "last_agent_activity_at" timestamp;--> statement-breakpoint
ALTER TABLE "project_task_activities" ADD CONSTRAINT "project_task_activities_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_task_activities" ADD CONSTRAINT "project_task_activities_task_id_project_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."project_tasks"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "project_task_activities" ADD CONSTRAINT "project_task_activities_author_user_id_users_id_fk" FOREIGN KEY ("author_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "project_task_activities_task_idx" ON "project_task_activities" USING btree ("task_id","created_at");--> statement-breakpoint
ALTER TABLE "project_tasks" ADD CONSTRAINT "project_tasks_updated_by_user_id_users_id_fk" FOREIGN KEY ("updated_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "project_tasks_activity_idx" ON "project_tasks" USING btree ("company_id","last_person_activity_at");
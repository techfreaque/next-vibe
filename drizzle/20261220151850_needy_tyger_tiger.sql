CREATE TABLE "chat_project_story_imports" (
	"file_id" uuid PRIMARY KEY NOT NULL,
	"folder_id" uuid NOT NULL,
	"name" text NOT NULL,
	"digest" text NOT NULL,
	"total" integer NOT NULL,
	"indexed" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chat_project_story_imports_folder_id_digest_unique" UNIQUE("folder_id","digest")
);
--> statement-breakpoint
CREATE TABLE "chat_project_story_passages" (
	"file_id" uuid NOT NULL,
	"ordinal" integer NOT NULL,
	"section" text,
	"start_line" integer NOT NULL,
	"end_line" integer NOT NULL,
	"text" text NOT NULL,
	"annotations" jsonb NOT NULL,
	CONSTRAINT "chat_project_story_passages_file_id_ordinal_pk" PRIMARY KEY("file_id","ordinal")
);
--> statement-breakpoint
ALTER TABLE "chat_project_story_imports" ADD CONSTRAINT "chat_project_story_imports_file_id_cortex_nodes_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."cortex_nodes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_project_story_imports" ADD CONSTRAINT "chat_project_story_imports_folder_id_chat_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."chat_folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_project_story_passages" ADD CONSTRAINT "chat_project_story_passages_file_id_chat_project_story_imports_file_id_fk" FOREIGN KEY ("file_id") REFERENCES "public"."chat_project_story_imports"("file_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chat_project_story_imports_folder_id_created_at_file_id_index" ON "chat_project_story_imports" USING btree ("folder_id","created_at","file_id");--> statement-breakpoint
CREATE INDEX "chat_project_story_passages_search_idx" ON "chat_project_story_passages" USING gin (to_tsvector('simple', coalesce("section", '') || ' ' || "text"));
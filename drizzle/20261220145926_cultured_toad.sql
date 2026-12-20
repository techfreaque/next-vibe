CREATE TABLE "chat_project_canon_entries" (
	"folder_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"key" text NOT NULL,
	"value" text,
	"revision" integer NOT NULL,
	CONSTRAINT "chat_project_canon_entries_folder_id_kind_key_pk" PRIMARY KEY("folder_id","kind","key")
);
--> statement-breakpoint
CREATE TABLE "chat_project_canon_events" (
	"sequence" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "chat_project_canon_events_sequence_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"folder_id" uuid NOT NULL,
	"story_id" uuid NOT NULL,
	"undo_of" integer,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"changes" jsonb NOT NULL,
	CONSTRAINT "chat_project_canon_events_folder_id_undo_of_unique" UNIQUE("folder_id","undo_of")
);
--> statement-breakpoint
CREATE TABLE "chat_project_story_closeouts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"folder_id" uuid NOT NULL,
	"thread_id" uuid NOT NULL,
	"message_id" uuid NOT NULL,
	"title" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"detailed" boolean NOT NULL,
	"keep_summary" boolean NOT NULL,
	"summary" text,
	"proposal" jsonb NOT NULL,
	"reviewed_at" timestamp with time zone,
	"accepted" jsonb,
	CONSTRAINT "chat_project_story_closeouts_folder_id_thread_id_unique" UNIQUE("folder_id","thread_id")
);
--> statement-breakpoint
ALTER TABLE "chat_project_canon_entries" ADD CONSTRAINT "chat_project_canon_entries_folder_id_chat_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."chat_folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_project_canon_events" ADD CONSTRAINT "chat_project_canon_events_folder_id_chat_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."chat_folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_project_story_closeouts" ADD CONSTRAINT "chat_project_story_closeouts_folder_id_chat_folders_id_fk" FOREIGN KEY ("folder_id") REFERENCES "public"."chat_folders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chat_project_canon_events_folder_id_sequence_index" ON "chat_project_canon_events" USING btree ("folder_id","sequence");--> statement-breakpoint
CREATE INDEX "chat_project_story_closeouts_folder_id_created_at_id_index" ON "chat_project_story_closeouts" USING btree ("folder_id","created_at","id");
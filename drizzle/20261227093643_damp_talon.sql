CREATE TABLE "cortex_upload_text" (
	"message_id" uuid NOT NULL,
	"storage_thread_id" text NOT NULL,
	"storage_file_id" text NOT NULL,
	"source_url" text NOT NULL,
	"path" text NOT NULL,
	"content" text NOT NULL,
	CONSTRAINT "cortex_upload_text_message_id_storage_thread_id_storage_file_id_pk" PRIMARY KEY("message_id","storage_thread_id","storage_file_id")
);
--> statement-breakpoint
ALTER TABLE "cortex_upload_text" ADD CONSTRAINT "cortex_upload_text_message_id_chat_messages_id_fk" FOREIGN KEY ("message_id") REFERENCES "public"."chat_messages"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "cortex_upload_text" ADD CONSTRAINT "cortex_upload_text_stored_file_fk" FOREIGN KEY ("storage_thread_id","storage_file_id") REFERENCES "public"."stored_file_owners"("thread_id","file_id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "cortex_upload_text_storage_idx" ON "cortex_upload_text" USING btree ("storage_thread_id","storage_file_id");--> statement-breakpoint
CREATE INDEX "cortex_upload_text_content_idx" ON "cortex_upload_text" USING gin (to_tsvector('simple', "content"));
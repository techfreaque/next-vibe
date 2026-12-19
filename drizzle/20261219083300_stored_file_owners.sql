CREATE TABLE "stored_file_owners" (
	"thread_id" text NOT NULL,
	"file_id" text NOT NULL,
	"filename" text NOT NULL,
	"user_id" text,
	"lead_id" text,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "stored_file_owners_thread_id_file_id_pk" PRIMARY KEY("thread_id","file_id")
);
--> statement-breakpoint
CREATE INDEX "stored_file_owners_user_idx" ON "stored_file_owners" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "stored_file_owners_lead_idx" ON "stored_file_owners" USING btree ("lead_id");
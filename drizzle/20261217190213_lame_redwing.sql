CREATE TABLE "chat_thread_votes" (
	"thread_id" uuid NOT NULL,
	"user_id" uuid NOT NULL,
	"vote" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "chat_thread_votes_thread_id_user_id_pk" PRIMARY KEY("thread_id","user_id"),
	CONSTRAINT "chat_thread_votes_direction" CHECK ("chat_thread_votes"."vote" in ('up', 'down'))
);
--> statement-breakpoint
ALTER TABLE "chat_thread_votes" ADD CONSTRAINT "chat_thread_votes_thread_id_chat_threads_id_fk" FOREIGN KEY ("thread_id") REFERENCES "public"."chat_threads"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "chat_thread_votes" ADD CONSTRAINT "chat_thread_votes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "chat_thread_votes_user_id_idx" ON "chat_thread_votes" USING btree ("user_id");
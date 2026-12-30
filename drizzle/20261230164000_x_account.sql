CREATE TABLE "x_account" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"user_id" text,
	"handle" text,
	"tokens_encrypted" text,
	"tokens_expire_at" timestamp with time zone,
	"connected_at" timestamp with time zone,
	"pending_state" text,
	"pending_verifier" text,
	"pending_until" timestamp with time zone,
	"posts_read_at" timestamp with time zone,
	"replies_read_at" timestamp with time zone,
	CONSTRAINT "x_account_single" CHECK ("x_account"."id" = 1)
);
--> statement-breakpoint
CREATE TABLE "x_charges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" text NOT NULL,
	"micro_usd" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "x_mentions" (
	"id" text PRIMARY KEY NOT NULL,
	"conversation_id" text NOT NULL,
	"author_id" text NOT NULL,
	"author_handle" text NOT NULL,
	"author_name" text NOT NULL,
	"text" text NOT NULL,
	"language" text,
	"written_at" timestamp with time zone NOT NULL,
	"opt_out" boolean DEFAULT false NOT NULL,
	"done_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "x_posts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"key" text NOT NULL,
	"text" text NOT NULL,
	"link" text,
	"image" text,
	"reply_to_id" text,
	"state" text DEFAULT 'enums.state.draft' NOT NULL,
	"x_id" text,
	"conversation_id" text,
	"failure" text,
	"views" integer,
	"likes" integer,
	"replies" integer,
	"reposts" integer,
	"attempted_at" timestamp with time zone,
	"sent_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "x_posts_key_unique" UNIQUE("key"),
	CONSTRAINT "x_posts_x_id_unique" UNIQUE("x_id")
);
--> statement-breakpoint
ALTER TABLE "x_posts" ADD CONSTRAINT "x_posts_reply_to_id_x_mentions_id_fk" FOREIGN KEY ("reply_to_id") REFERENCES "public"."x_mentions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "x_charges_created_idx" ON "x_charges" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "x_mentions_conversation_idx" ON "x_mentions" USING btree ("conversation_id");--> statement-breakpoint
CREATE INDEX "x_mentions_author_idx" ON "x_mentions" USING btree ("author_id");--> statement-breakpoint
CREATE INDEX "x_mentions_written_idx" ON "x_mentions" USING btree ("written_at");--> statement-breakpoint
CREATE INDEX "x_posts_created_idx" ON "x_posts" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "x_posts_reply_idx" ON "x_posts" USING btree ("reply_to_id");
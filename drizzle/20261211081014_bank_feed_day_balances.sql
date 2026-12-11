CREATE TABLE "finance_bank_feed_days" (
	"mapping_id" uuid NOT NULL,
	"day" date NOT NULL,
	"closing_balance" numeric(14, 4),
	"balance_type" text,
	"balance_currency" text,
	"balance_read_at" timestamp with time zone,
	"private_sum" numeric(14, 4) DEFAULT '0' NOT NULL,
	"private_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "finance_bank_feed_days_mapping_id_day_pk" PRIMARY KEY("mapping_id","day")
);
--> statement-breakpoint
ALTER TABLE "finance_bank_feed_days" ADD CONSTRAINT "finance_bank_feed_days_mapping_id_finance_bank_feed_mappings_id_fk" FOREIGN KEY ("mapping_id") REFERENCES "public"."finance_bank_feed_mappings"("id") ON DELETE cascade ON UPDATE no action;

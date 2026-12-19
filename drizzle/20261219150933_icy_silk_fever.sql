CREATE TABLE "crawler_page_visits" (
	"bucket_day" timestamp NOT NULL,
	"path" text NOT NULL,
	"visit_count" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "crawler_page_visits_bucket_day_path_pk" PRIMARY KEY("bucket_day","path")
);
--> statement-breakpoint
CREATE INDEX "idx_crawler_page_visits_bucket_day" ON "crawler_page_visits" USING btree ("bucket_day");
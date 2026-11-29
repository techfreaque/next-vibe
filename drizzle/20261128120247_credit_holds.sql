CREATE TABLE "credit_holds" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"pool_key" text NOT NULL,
	"amount" numeric(16, 6) NOT NULL,
	"model_id" text,
	"expires_at" timestamp NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "idx_credit_holds_pool" ON "credit_holds" USING btree ("pool_key","expires_at");--> statement-breakpoint
CREATE INDEX "idx_credit_holds_expires" ON "credit_holds" USING btree ("expires_at");
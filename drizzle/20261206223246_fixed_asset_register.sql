CREATE TABLE "fixed_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"inventory_number" text NOT NULL,
	"name" text NOT NULL,
	"acquisition_cost" numeric(14, 4) NOT NULL,
	"currency" text NOT NULL,
	"acquired_on" date NOT NULL,
	"location" text NOT NULL,
	"responsible_person" text NOT NULL,
	"status" text DEFAULT 'status.acquired' NOT NULL,
	"commissioned_on" date,
	"depreciation_start_on" date,
	"useful_life_months" integer,
	"residual_value" numeric(14, 4),
	"fiscal_start_month" integer,
	"book_policy" text,
	"retired_on" date,
	"retirement_reason" text,
	"revision" integer DEFAULT 1 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "fixed_assets_cost_positive" CHECK ("fixed_assets"."acquisition_cost" > 0),
	CONSTRAINT "fixed_assets_revision_positive" CHECK ("fixed_assets"."revision" > 0),
	CONSTRAINT "fixed_assets_book_lifecycle" CHECK ((
        "fixed_assets"."status" = 'status.acquired'
        AND "fixed_assets"."commissioned_on" IS NULL
        AND "fixed_assets"."depreciation_start_on" IS NULL
        AND "fixed_assets"."useful_life_months" IS NULL
        AND "fixed_assets"."residual_value" IS NULL
        AND "fixed_assets"."fiscal_start_month" IS NULL
        AND "fixed_assets"."book_policy" IS NULL
      ) OR (
        "fixed_assets"."status" IN ('status.commissioned', 'status.retired')
        AND "fixed_assets"."commissioned_on" IS NOT NULL
        AND "fixed_assets"."commissioned_on" >= "fixed_assets"."acquired_on"
        AND "fixed_assets"."depreciation_start_on" IS NOT NULL
        AND "fixed_assets"."depreciation_start_on" >= "fixed_assets"."commissioned_on"
        AND "fixed_assets"."useful_life_months" IS NOT NULL
        AND "fixed_assets"."useful_life_months" BETWEEN 1 AND 1200
        AND "fixed_assets"."residual_value" IS NOT NULL
        AND "fixed_assets"."residual_value" BETWEEN 0 AND "fixed_assets"."acquisition_cost"
        AND "fixed_assets"."fiscal_start_month" IS NOT NULL
        AND "fixed_assets"."fiscal_start_month" BETWEEN 1 AND 12
        AND "fixed_assets"."book_policy" IS NOT NULL
        AND "fixed_assets"."book_policy" = 'daily-straight-line-v1'
      )),
	CONSTRAINT "fixed_assets_retirement_lifecycle" CHECK ((
        "fixed_assets"."status" = 'status.retired'
        AND "fixed_assets"."retired_on" IS NOT NULL
        AND "fixed_assets"."retired_on" >= "fixed_assets"."commissioned_on"
        AND "fixed_assets"."retirement_reason" IS NOT NULL
        AND length(trim("fixed_assets"."retirement_reason")) > 0
      ) OR (
        "fixed_assets"."status" <> 'status.retired'
        AND "fixed_assets"."retired_on" IS NULL
        AND "fixed_assets"."retirement_reason" IS NULL
      ))
);
--> statement-breakpoint
ALTER TABLE "fixed_assets" ADD CONSTRAINT "fixed_assets_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "fixed_assets_company_inventory_unique" ON "fixed_assets" USING btree ("company_id",lower("inventory_number"));--> statement-breakpoint
CREATE INDEX "fixed_assets_company_acquired_idx" ON "fixed_assets" USING btree ("company_id","acquired_on","id");
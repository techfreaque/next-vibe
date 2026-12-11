CREATE TABLE "audit_control_findings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"company_id" uuid NOT NULL,
	"rule_code" text NOT NULL,
	"severity" text NOT NULL,
	"status" text DEFAULT 'OPEN' NOT NULL,
	"fingerprint" text NOT NULL,
	"period_from" date NOT NULL,
	"period_to" date NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text,
	"title" text NOT NULL,
	"summary" text NOT NULL,
	"evidence" jsonb NOT NULL,
	"resolution_note" text,
	"resolved_by_user_id" uuid,
	"resolved_at" timestamp,
	"detected_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ck_audit_control_findings_period_order" CHECK ("audit_control_findings"."period_to" >= "audit_control_findings"."period_from"),
	CONSTRAINT "ck_audit_control_findings_fingerprint_nonempty" CHECK (length(btrim("audit_control_findings"."fingerprint")) >= 16),
	CONSTRAINT "ck_audit_control_findings_title_nonempty" CHECK (length(btrim("audit_control_findings"."title")) between 1 and 240)
);
--> statement-breakpoint
ALTER TABLE "audit_control_findings" ADD CONSTRAINT "audit_control_findings_company_id_companies_id_fk" FOREIGN KEY ("company_id") REFERENCES "public"."companies"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_control_findings" ADD CONSTRAINT "audit_control_findings_resolved_by_user_id_users_id_fk" FOREIGN KEY ("resolved_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_audit_control_findings_company_fingerprint" ON "audit_control_findings" USING btree ("company_id","fingerprint");--> statement-breakpoint
CREATE INDEX "idx_audit_control_findings_company_status_severity" ON "audit_control_findings" USING btree ("company_id","status","severity","detected_at");--> statement-breakpoint
CREATE INDEX "idx_audit_control_findings_company_rule" ON "audit_control_findings" USING btree ("company_id","rule_code","detected_at");
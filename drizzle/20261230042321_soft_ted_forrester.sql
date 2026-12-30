CREATE TABLE "payroll_payments" (
	"id" uuid PRIMARY KEY NOT NULL,
	"batch_id" uuid NOT NULL,
	"recipient" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"bank_line_id" uuid,
	"recorded_by_user_id" uuid NOT NULL,
	"recorded_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "payroll_payments_bank_line_id_unique" UNIQUE("bank_line_id"),
	CONSTRAINT "ck_payroll_payments_positive" CHECK ("payroll_payments"."amount_cents" > 0)
);
--> statement-breakpoint
ALTER TABLE "payroll_payments" ADD CONSTRAINT "payroll_payments_batch_id_payroll_import_batches_id_fk" FOREIGN KEY ("batch_id") REFERENCES "public"."payroll_import_batches"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_payments" ADD CONSTRAINT "payroll_payments_bank_line_id_bank_statement_lines_id_fk" FOREIGN KEY ("bank_line_id") REFERENCES "public"."bank_statement_lines"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "payroll_payments" ADD CONSTRAINT "payroll_payments_recorded_by_user_id_users_id_fk" FOREIGN KEY ("recorded_by_user_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_payroll_payments_batch" ON "payroll_payments" USING btree ("batch_id");
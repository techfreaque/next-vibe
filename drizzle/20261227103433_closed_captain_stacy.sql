CREATE TABLE "api_unlock_alert_claims" (
	"user_id" uuid NOT NULL,
	"marker" text NOT NULL,
	CONSTRAINT "api_unlock_alert_claims_user_id_marker_pk" PRIMARY KEY("user_id","marker")
);
--> statement-breakpoint
ALTER TABLE "api_unlock_alert_claims" ADD CONSTRAINT "api_unlock_alert_claims_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
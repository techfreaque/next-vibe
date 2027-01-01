CREATE TABLE "vehicle_trip_changes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"trip_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"reason" text NOT NULL,
	"changes" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"changed_by_user_id" uuid,
	"changed_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD COLUMN "occasion" text;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD COLUMN "cancelled_at" timestamp;--> statement-breakpoint
ALTER TABLE "vehicle_trip_changes" ADD CONSTRAINT "vehicle_trip_changes_trip_id_vehicle_trips_id_fk" FOREIGN KEY ("trip_id") REFERENCES "public"."vehicle_trips"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trip_changes" ADD CONSTRAINT "vehicle_trip_changes_changed_by_user_id_users_id_fk" FOREIGN KEY ("changed_by_user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "vehicle_trip_changes_trip_idx" ON "vehicle_trip_changes" USING btree ("trip_id","changed_at");
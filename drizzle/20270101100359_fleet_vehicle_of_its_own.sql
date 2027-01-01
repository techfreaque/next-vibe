-- A car is a record of its own: a leased, rented or private one is no asset.
-- Existing cars keep their id (the one of the asset), so drives and trips stay linked.
ALTER TABLE "fleet_vehicles" DROP CONSTRAINT "fleet_vehicles_asset_id_fixed_assets_id_fk";--> statement-breakpoint
ALTER TABLE "travel_orders" DROP CONSTRAINT "travel_orders_vehicle_asset_id_fixed_assets_id_fk";--> statement-breakpoint
ALTER TABLE "vehicle_trips" DROP CONSTRAINT "vehicle_trips_vehicle_asset_id_fixed_assets_id_fk";--> statement-breakpoint
ALTER TABLE "fleet_vehicles" DROP CONSTRAINT "fleet_vehicles_pkey";--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "id" uuid DEFAULT gen_random_uuid() NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "name" text;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "ownership" text DEFAULT 'enums.ownership.bought' NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "first_odometer" integer;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "first_odometer_on" date;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "asset_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "fuel" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "power_kw" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "first_registration" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "business_use_from" DROP NOT NULL;--> statement-breakpoint
-- A trip could name an asset that was never registered as a car.
INSERT INTO "fleet_vehicles" ("asset_id", "company_id", "plate")
SELECT "a"."id", "a"."company_id", '-'
FROM "fixed_assets" "a"
WHERE "a"."id" IN (
  SELECT "vehicle_asset_id" FROM "travel_orders" WHERE "vehicle_asset_id" IS NOT NULL
  UNION
  SELECT "vehicle_asset_id" FROM "vehicle_trips"
)
AND NOT EXISTS (SELECT 1 FROM "fleet_vehicles" "f" WHERE "f"."asset_id" = "a"."id");--> statement-breakpoint
UPDATE "fleet_vehicles" "f" SET "id" = "a"."id", "name" = "a"."name"
FROM "fixed_assets" "a" WHERE "a"."id" = "f"."asset_id";--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "name" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_pkey" PRIMARY KEY ("id");--> statement-breakpoint
ALTER TABLE "travel_orders" RENAME COLUMN "vehicle_asset_id" TO "vehicle_id";--> statement-breakpoint
ALTER TABLE "vehicle_trips" RENAME COLUMN "vehicle_asset_id" TO "vehicle_id";--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_asset_id_fixed_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "travel_orders" ADD CONSTRAINT "travel_orders_vehicle_id_fleet_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."fleet_vehicles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_vehicle_id_fleet_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."fleet_vehicles"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_asset_unique" UNIQUE("asset_id");--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_reading" CHECK (("fleet_vehicles"."first_odometer" is null) = ("fleet_vehicles"."first_odometer_on" is null) and "fleet_vehicles"."first_odometer" >= 0);

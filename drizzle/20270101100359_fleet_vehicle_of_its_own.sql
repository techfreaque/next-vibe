-- A car is a record of its own: a leased, rented or private one is no asset.
-- Only additions the version before can live with, because it runs on this
-- database during a rollout and after a way back. Its logbook groups by the
-- primary key and its save names it in ON CONFLICT, so "asset_id" stays the key
-- and now holds the id of the car. The link to the books is a column of its own.
ALTER TABLE "fleet_vehicles" DROP CONSTRAINT "fleet_vehicles_asset_id_fixed_assets_id_fk";--> statement-breakpoint
ALTER TABLE "travel_orders" DROP CONSTRAINT "travel_orders_vehicle_asset_id_fixed_assets_id_fk";--> statement-breakpoint
ALTER TABLE "vehicle_trips" DROP CONSTRAINT "vehicle_trips_vehicle_asset_id_fixed_assets_id_fk";--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "asset_id" SET DEFAULT gen_random_uuid();--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "fuel" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "power_kw" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "first_registration" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ALTER COLUMN "business_use_from" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "name" text DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "ownership" text DEFAULT 'enums.ownership.bought' NOT NULL;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "first_odometer" integer;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "first_odometer_on" date;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD COLUMN "linked_asset_id" uuid;--> statement-breakpoint
-- The version before writes neither name nor link: both come from the asset the
-- car was registered for. Goes when no server runs that version any more.
CREATE FUNCTION "fleet_vehicles_from_asset"() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
  IF NEW."name" = '' THEN
    NEW."name" := coalesce((SELECT "a"."name" FROM "fixed_assets" "a" WHERE "a"."id" = NEW."asset_id"), '');
    IF NOT EXISTS (SELECT 1 FROM "fleet_vehicles" "f" WHERE "f"."linked_asset_id" = NEW."asset_id") THEN
      NEW."linked_asset_id" := (SELECT "a"."id" FROM "fixed_assets" "a" WHERE "a"."id" = NEW."asset_id");
    END IF;
  END IF;
  RETURN NEW;
END;
$$;--> statement-breakpoint
CREATE TRIGGER "fleet_vehicles_from_asset" BEFORE INSERT ON "fleet_vehicles" FOR EACH ROW EXECUTE FUNCTION "fleet_vehicles_from_asset"();--> statement-breakpoint
UPDATE "fleet_vehicles" "f" SET "name" = "a"."name", "linked_asset_id" = "a"."id"
FROM "fixed_assets" "a" WHERE "a"."id" = "f"."asset_id";--> statement-breakpoint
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
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_linked_asset_id_fixed_assets_id_fk" FOREIGN KEY ("linked_asset_id") REFERENCES "public"."fixed_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicle_trips" ADD CONSTRAINT "vehicle_trips_vehicle_asset_id_fleet_vehicles_asset_id_fk" FOREIGN KEY ("vehicle_asset_id") REFERENCES "public"."fleet_vehicles"("asset_id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_asset_unique" UNIQUE("linked_asset_id");--> statement-breakpoint
ALTER TABLE "fleet_vehicles" ADD CONSTRAINT "fleet_vehicles_reading" CHECK (("fleet_vehicles"."first_odometer" is null) = ("fleet_vehicles"."first_odometer_on" is null) and "fleet_vehicles"."first_odometer" >= 0);

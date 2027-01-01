/**
 * The version before a car got a record of its own shares the database during
 * a rollout and after a way back. Its rows, old and new, must stay whole cars.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { migrateTestDatabase } from "next-vibe/tooling/testing/testing-suite/test-database";

import { VehicleOwnership } from "./enum";

const pg = new PGlite();
const company = crypto.randomUUID();
const registered = crypto.randomUUID();
const onlyInTrip = crypto.randomUUID();
const later = crypto.randomUUID();
const laptop = crypto.randomUUID();

/** As the version before saves a car. */
const saveCar = (asset: string, plate: string): Promise<{ rows: object[] }> =>
  pg.query(
    `INSERT INTO fleet_vehicles (asset_id, company_id, plate, fuel, power_kw, first_registration, business_use_from)
     VALUES ($1, $2, $3, 'enums.fuel.diesel', 110, '2024-06-01', '2024-06-01')
     ON CONFLICT (asset_id) DO UPDATE SET plate = excluded.plate`,
    [asset, company, plate],
  );
const addDrive = (car: string): Promise<{ rows: object[] }> =>
  pg.query(
    `INSERT INTO vehicle_trips (company_id, vehicle_asset_id, trip_date, odometer_start, odometer_end, purpose, route)
     VALUES ($1, $2, '2026-03-10', 1000, 1100, 'enums.purpose.business', 'Nitra')`,
    [company, car],
  );
const requestTrip = (car: string, number: string): Promise<{ rows: object[] }> =>
  pg.query(
    `INSERT INTO travel_orders (company_id, employee_id, order_number, purpose, destination, destination_country, depart_at, return_at, transport, vehicle_asset_id, currency, profile_id)
     VALUES ($1, gen_random_uuid(), $3, 'Visit', 'Nitra', 'SK', '2026-03-10', '2026-03-11', 'enums.transport.companyVehicle', $2, 'EUR', 'SK')`,
    [company, car, number],
  );
const car = async (id: string): Promise<object | undefined> =>
  (
    await pg.query<object>(
      "SELECT name, plate, ownership, linked_asset_id FROM fleet_vehicles WHERE asset_id = $1",
      [id],
    )
  ).rows[0];

beforeAll(async () => {
  await migrateTestDatabase(pg, "20270101100359_fleet_vehicle_of_its_own");
  // No companies and people here: only the keys between cars, assets and drives matter.
  await pg.exec(`
    ALTER TABLE fixed_assets DROP CONSTRAINT fixed_assets_company_id_companies_id_fk;
    ALTER TABLE fleet_vehicles DROP CONSTRAINT fleet_vehicles_company_id_companies_id_fk;
    ALTER TABLE vehicle_trips DROP CONSTRAINT vehicle_trips_company_id_companies_id_fk;
    ALTER TABLE travel_orders DROP CONSTRAINT travel_orders_company_id_companies_id_fk;
    ALTER TABLE travel_orders DROP CONSTRAINT travel_orders_employee_id_hr_employees_id_fk;
  `);
  for (const [id, name] of [
    [registered, "Octavia"],
    [onlyInTrip, "Golf"],
    [later, "Fabia"],
    [laptop, "Laptop"],
  ]) {
    await pg.query(
      `INSERT INTO fixed_assets (id, company_id, inventory_number, name, acquisition_cost, currency, acquired_on, location, responsible_person)
       VALUES ($1, $2, $3, $3, 1000, 'EUR', '2024-06-01', '-', '-')`,
      [id, company, name],
    );
  }
  await saveCar(registered, "BA-1");
  await addDrive(registered);
  await requestTrip(onlyInTrip, "TRV-1");
  await migrateTestDatabase(pg);
});

afterAll(async () => {
  await pg.close();
});

describe("cars of the version before", () => {
  it("keep id and drives, and get name and link from their asset", async () => {
    expect(await car(registered)).toEqual({
      name: "Octavia",
      plate: "BA-1",
      ownership: VehicleOwnership.BOUGHT,
      linked_asset_id: registered,
    });
    expect(await car(onlyInTrip)).toMatchObject({ name: "Golf", plate: "-" });
  });

  it("are whole cars when it registers or changes one afterwards", async () => {
    await saveCar(later, "BA-2");
    await saveCar(later, "BA-3");
    expect(await car(later)).toMatchObject({
      name: "Fabia",
      plate: "BA-3",
      linked_asset_id: later,
    });
  });

  it("take its drives and trips, also a trip with an asset that is no car", async () => {
    await addDrive(later);
    await requestTrip(later, "TRV-2");
    await requestTrip(laptop, "TRV-3");
    const { rows } = await pg.query(
      // Its logbook: only the primary key lets it select the plate here.
      `SELECT f.asset_id, a.name, f.plate, count(t.id)::int AS drives FROM fleet_vehicles f
       LEFT JOIN vehicle_trips t ON t.vehicle_asset_id = f.asset_id
       JOIN fixed_assets a ON a.id = f.asset_id
       GROUP BY f.asset_id, a.name ORDER BY a.name`,
    );
    expect(rows).toEqual([
      { asset_id: later, name: "Fabia", plate: "BA-3", drives: 1 },
      { asset_id: onlyInTrip, name: "Golf", plate: "-", drives: 0 },
      { asset_id: registered, name: "Octavia", plate: "BA-1", drives: 1 },
    ]);
  });
});

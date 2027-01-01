# Business travel and the company car

| Question                                           | Folder       |
| -------------------------------------------------- | ------------ |
| A trip: ask for it, decide, settle, get money back | `orders/`    |
| The drives of a car, with corrections and history  | `logbook/`   |
| The cars                                           | `vehicles/`  |
| Motor tax of the cars                              | `motor-tax/` |

A car is a record of its own (`fleet_vehicles`): name, plate, reading, and
whether it is bought, leased, rented or private. The asset in the books is an
optional link, as in Odoo's fleet, because a leased, rented or private car is
none. Motor tax names a car it cannot work out and counts the others.

Receipts of a trip are an expense report in `../report/`. The trip finds it by
its own id, and the report links back.

- `shared/country-rules.ts`: every rate and rule per country, with its legal
  basis. A new rate goes here and nowhere else.
- `shared/calculator.ts`: allowances and motor tax from those rules.
- `orders/shared/price.ts`: what a trip costs and what the person gets back.
  `trip-payback.tsx` shows it, `trip-estimate.tsx` shows it while typing.
- `orders/shared/trip-distance.tsx`: the kilometres with a private car, one way
  or there and back. The price always counts the whole way.
- `orders/shared/trip-report.ts`: the one expense report of a trip.
- `logbook/shared/odometer.ts`: whether a drive fits between its neighbours.
  It also names the reading a late drive starts or ends with. Drives that
  contradict each other around a date give no suggestion: `date-fit.tsx` names
  both and the way out. The reading a car was added with is the first neighbour.
  A reading that cannot be right is said at its field while the person types.
- `logbook/shared/use-book-readings.ts`: keeps both boxes at what the book says
  for the chosen day, until the person types a reading.

A drive is never changed silently: each correction and cancellation stays in
its history with the reason.

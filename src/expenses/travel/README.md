# Business travel and the company car

| Question                                           | Folder       |
| -------------------------------------------------- | ------------ |
| A trip: ask for it, decide, settle, get money back | `orders/`    |
| The drives of a car, with corrections and history  | `logbook/`   |
| The cars                                           | `vehicles/`  |
| Motor tax of the cars                              | `motor-tax/` |

Receipts of a trip are an expense report in `../report/`. The trip finds it by
its own id, and the report links back.

- `shared/country-rules.ts`: every rate and rule per country, with its legal
  basis. A new rate goes here and nowhere else.
- `shared/calculator.ts`: allowances and motor tax from those rules.
- `orders/shared/price.ts`: what a trip costs and what the person gets back.
  `trip-payback.tsx` shows it, `trip-estimate.tsx` shows it while typing.
- `orders/shared/trip-report.ts`: the one expense report of a trip.
- `logbook/shared/odometer.ts`: whether a drive fits between its neighbours.
  `date-fit.tsx` is the warning with the way out.

A drive is never changed silently: each correction and cancellation stays in
its history with the reason.

# Fixed asset register

| Stage      | Permitted action                                                                                                  |
| ---------- | ----------------------------------------------------------------------------------------------------------------- |
| Acquired   | Correct acquisition cost, currency, dates and inventory number. Update the name, location and responsible person. |
| In service | Update the name, location and responsible person. Retire the asset with a date and reason.                        |
| Retired    | View the record and the depreciation schedule through retirement.                                                 |

Active company members can read the register. Accountants, company admins and
owners can write. Every read and write uses the company ID. Inventory numbers
are unique within each company after trimming and case folding. A write carries
the revision seen by the caller. A concurrent change triggers a conflict and
the user can reopen the asset to review the current record.

The acquisition cost is the book value in the recorded currency. Enter the
capitalized amount in that currency. The register performs no FX conversions.
Commissioning freezes the acquisition data, chosen depreciation start, useful
life, residual value, fiscal start month and policy version. The responsible
person is a text label so the asset record can identify people outside the
company membership roster.

## Book policy `daily-straight-line-v1`

The base is acquisition cost less residual value. The chosen start must be on
or after commissioning. The original plan runs from that date through the day
before its useful-life anniversary. Add the useful life in calendar months to
find the anniversary and clamp the day to the last day of the target month
when needed. Retirement ends accrual immediately before the retirement date.
The useful-life denominator stays fixed, so early retirement leaves the
remaining carrying value on the asset card.

Spread the base evenly across actual calendar days in the original plan. At
each calendar-month boundary, round cumulative depreciation half up to the
nearest 0.0001 currency unit, matching journal precision. Subtract the prior
rounded cumulative amount to get each charge. The final cumulative charge for
a completed life equals the entire base and the terminal book value equals the
residual value. The company fiscal year starts on the first day of its
configured opening month and each row shows the fiscal year's opening date.
The schedule is derived from the versioned inputs and the retirement date.

## Tax verification

The country profile supplies a separate verification status. The book plan is
available across profiles. For Slovakia, tax depreciation requires verified
asset classification, taxpayer eligibility, a tax cost basis and dated rules
for the applicable periods. See the [Slovak Income Tax Act effective
1 January 2026](https://www.slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2003/595/20260101),
particularly §§ 22 to 29, § 47 and Annex 1. Tax verification emits a status
without statutory amounts or classifications.

The book schedule is a projection. Automatic journal entries need company
account mappings, open-period enforcement, unique posting keys per asset and
period, and correction or reversal workflows. Tax reporting also needs an
independent verified tax result. Disposal proceeds, gains and losses,
capitalized improvements, impairment and useful-life revisions require
separate workflows.

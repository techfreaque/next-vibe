# People: employees, departments and leave

What a person looks for, and where it is:

| Question                                | Tool                                     | Folder                 |
| --------------------------------------- | ---------------------------------------- | ---------------------- |
| Who works here?                         | `hr-employees`, `hr-employee`            | `employee/`            |
| Who is there on a day, who is away?     | `hr-time-off-team`                       | `time-off/team/`       |
| How much leave is left, and why?        | `hr-time-off-balance`                    | `time-off/balance/`    |
| Ask for leave, approve, refuse, cancel  | `hr-time-off` and the steps of a request | `time-off/request/`    |
| How many days does somebody get a year? | `hr-time-off-allocations`                | `time-off/allocation/` |
| Which kinds of leave are there?         | `hr-time-off-types`                      | `time-off/type/`       |
| How is the company organised?           | `hr-departments`                         | `department/`          |
| Numbers for dashboards                  | `hr-figures`                             | `figures/`             |

Rules that several tools share are in `shared/`:

- `country-rules.ts`: public holidays per country and region. A new country or a
  changed law goes here and nowhere else.
- `work-calendar.ts`: on which days somebody works and what leave costs.
- `time-off.ts`: allowance, approved and waiting days per year, and what moved
  from one year into the next. A carried allowance names its old year
  (`carried_from_year`): the days leave that year and count in the new one.
- `balance-text.ts`: the reason for a balance in words.
- `access.ts`: who may see and change what.

A request keeps the number of days it was approved with. A later change of the
work schedule or of the holiday rules does not rewrite it.

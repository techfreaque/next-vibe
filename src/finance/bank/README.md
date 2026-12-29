# Bank transactions

- `list/` shows the statement transactions and their suggested matches.
- `import/` reads the statement. `statement/` owns its period and balances.
- `candidates/` reviews possible matches. `match/`, `split/`, `auto-match/` and `followup/` apply, divide, or undo a match. `matching/` does the shared matching and booking work.
- `settings/` holds bank account preferences. `shared/` holds Bank components used by several screens.

Bank uses the shared tool search and action menu. It formats account names and generated journal descriptions when returning them to the reader. Matching continues to use the original names and references.

# Install: steal-shed window metric (2026-12-24)

Only `steal-shed.py` changes. Timers need no change (host-evidence and edge-503 use `OnUnitInactiveSec` and drift; edge-smoke is already off :00).

1. Copy `ha/edge-lb/steal-shed.py` to `<HA_LIB_DIR>/steal-shed.py` on S1 (and S2 if it runs `ha-steal-shed`).
2. `systemctl restart ha-steal-shed` (state is the `shed.<node>` marker; the restarted loop reads it and, with a window mean below 30 %, ends the shed after the 600 s quiet period and 900 s minimum).
3. Optional `HA_SHED_WINDOW_S` in `/etc/ha-failover/ha.env` (default 60).
4. Verify: journal shows `steal sample N% (window; instant M%)`; shed OFF within ~10 min if the minute mean stays under 30 %.

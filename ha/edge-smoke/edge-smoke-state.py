#!/usr/bin/env python3
"""State machine, recipient allowlist guard, and alert mailer for ha-edge-smoke.

Alerts go ONLY through the existing ha-failover mailer (/usr/local/sbin/ha-mail)
after verifying HA_MAIL_TO in /etc/ha-failover/secrets.env is restricted to
the operations allowlist configured on this node.
"""

from __future__ import annotations

import argparse
import json
import os
import re
import socket
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DEFAULT_ALLOWED_RECIPIENTS = "ops@example.com,alerts@example.com"
DEFAULT_SECRETS = "/etc/ha-failover/secrets.env"
DEFAULT_MAIL_BIN = "/usr/local/sbin/ha-mail"
DEFAULT_THRESHOLD = 2
DEFAULT_REMIND_EVERY = 16  # 16 * 15 min = 4 h


def utc_now() -> str:
    return datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def read_mail_recipients(secrets_path: str) -> list[str]:
    """Read ONLY HA_MAIL_TO from secrets.env. Ignores all other keys."""
    try:
        text = Path(secrets_path).read_text(encoding="utf-8")
    except OSError as exc:
        raise ValueError(f"cannot read {secrets_path}: {exc.strerror}") from exc

    raw = ""
    for line in text.splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        key, val = line.split("=", 1)
        if key.strip() == "HA_MAIL_TO":
            raw = val.strip().strip('"').strip("'")
    recipients = [a.strip().lower() for a in raw.split(",") if a.strip()]
    if not recipients:
        raise ValueError(f"HA_MAIL_TO missing or empty in {secrets_path}")
    return recipients


def validate_recipients(secrets_path: str) -> list[str]:
    """Ensure HA_MAIL_TO contains only allowed alert recipients."""
    recipients = read_mail_recipients(secrets_path)
    allowed = {address.strip().lower() for address in os.environ.get("HA_MAIL_ALLOWED_TO", DEFAULT_ALLOWED_RECIPIENTS).split(",")}
    disallowed = sorted(set(recipients) - allowed)
    if disallowed:
        raise ValueError(
            "HA_MAIL_TO contains disallowed recipient(s): "
            + ", ".join(disallowed)
            + " (allowed: "
            + ", ".join(sorted(allowed))
            + ")"
        )
    return recipients


def load_state(path: Path) -> dict[str, Any]:
    if not path.exists():
        return default_state()
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        if isinstance(data, dict):
            merged = default_state()
            merged.update(data)
            return merged
    except (OSError, json.JSONDecodeError):
        pass
    return default_state()


def default_state() -> dict[str, Any]:
    return {
        "consecutive_failures": 0,
        "alerted_at": None,
        "last_alert_at": None,
        "last_alert_fail_count": 0,
        "last_run_at": None,
        "last_status": "never",
        "last_rc": None,
        "last_pass_at": None,
        "last_fail_at": None,
        "last_summary": "",
    }


def save_state(path: Path, state: dict[str, Any]) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(json.dumps(state, indent=2, sort_keys=True) + "\n", encoding="utf-8")
    os.replace(tmp, path)


def summarize_failures(summary_json: dict[str, Any] | None, rc: int) -> str:
    if rc == 0:
        if summary_json and "passed" in summary_json:
            total = int(summary_json.get("passed", 0)) + int(summary_json.get("failed", 0))
            ms = summary_json.get("ms")
            dur = f" in {ms / 1000:.1f}s" if isinstance(ms, (int, float)) else ""
            return f"{summary_json['passed']}/{total} passed{dur}"
        return "passed"
    if rc == 1 and summary_json and isinstance(summary_json.get("results"), list):
        failing = sorted(
            {
                str(r.get("path", "?"))
                for r in summary_json["results"]
                if isinstance(r, dict) and not r.get("ok")
            }
        )
        if failing:
            return ", ".join(failing)[:150]
    if rc == 124:
        return "smoke run timed out (rc=124)"
    return f"smoke tool error (rc={rc})"


def failure_lines(summary_json: dict[str, Any] | None) -> list[str]:
    """Every failing page with its error, the most telling error first.

    The browser repeats each refused file as a console error, so those come last.
    """
    results = (summary_json or {}).get("results")
    lines = []
    for r in results if isinstance(results, list) else []:
        if not isinstance(r, dict) or r.get("ok"):
            continue
        errors = [str(e) for e in r.get("errors") or []]
        errors.sort(key=lambda e: e.startswith("console.error"))
        lines += [f"{r.get('path', '?')} {e}" for e in errors]
    return lines


def failure_kind(summary_json: dict[str, Any] | None) -> str:
    """The first error as a short code without addresses, for example http-503-script."""
    lines = failure_lines(summary_json)
    if not lines:
        return ""
    error = lines[0].split(" ", 1)[1]
    if error.startswith("exception") and "timeout" in error.lower():
        return "exception-timeout"
    head = re.split(r"https?://|[:@(]", error, maxsplit=1)[0]
    return re.sub(r"[^a-z0-9]+", "-", head.lower()).strip("-")[:48].strip("-")


def evaluate_run(
    state: dict[str, Any],
    *,
    outcome: str,
    rc: int,
    now: str,
    summary_json: dict[str, Any] | None = None,
    threshold: int = DEFAULT_THRESHOLD,
    remind_every: int = DEFAULT_REMIND_EVERY,
    held: bool = False,
) -> dict[str, Any]:
    """Pure transition function for one smoke run.

    Returns a dict with:
      action: "none" | "alert" | "remind" | "recover" | "suppressed_hold"
      state_on_ok: next state if mail succeeds (or no mail needed)
      state_on_mail_fail: next state if mail fails (retains pending alert/recovery)
    """
    base = default_state()
    base.update(state)

    if outcome == "skipped_offline":
        nxt = dict(base)
        nxt["last_run_at"] = now
        nxt["last_status"] = "skipped_offline"
        nxt["last_summary"] = "checker offline, skipped"
        return {
            "action": "none",
            "state_on_ok": nxt,
            "state_on_mail_fail": nxt,
        }

    summary_line = summarize_failures(summary_json, rc)

    if outcome == "pass" and rc == 0:
        was_alerted = bool(base.get("alerted_at"))
        nxt_ok = dict(base)
        nxt_ok["consecutive_failures"] = 0
        nxt_ok["last_run_at"] = now
        nxt_ok["last_status"] = "pass"
        nxt_ok["last_rc"] = 0
        nxt_ok["last_pass_at"] = now
        nxt_ok["last_summary"] = summary_line
        nxt_ok["alerted_at"] = None
        nxt_ok["last_alert_at"] = None
        nxt_ok["last_alert_fail_count"] = 0

        if not was_alerted:
            return {
                "action": "none",
                "state_on_ok": nxt_ok,
                "state_on_mail_fail": nxt_ok,
            }

        if held:
            return {
                "action": "suppressed_hold",
                "state_on_ok": nxt_ok,
                "state_on_mail_fail": nxt_ok,
            }

        # If recovery mail fails to send, keep alerted_at so the next green run retries it.
        nxt_fail = dict(nxt_ok)
        nxt_fail["alerted_at"] = base.get("alerted_at")
        nxt_fail["last_alert_at"] = base.get("last_alert_at")
        nxt_fail["last_alert_fail_count"] = base.get("last_alert_fail_count", 0)
        return {
            "action": "recover",
            "state_on_ok": nxt_ok,
            "state_on_mail_fail": nxt_fail,
        }

    # Failure path
    count = int(base.get("consecutive_failures") or 0) + 1
    nxt_base = dict(base)
    nxt_base["consecutive_failures"] = count
    nxt_base["last_run_at"] = now
    nxt_base["last_status"] = "fail"
    nxt_base["last_rc"] = rc
    nxt_base["last_fail_at"] = now
    nxt_base["last_summary"] = summary_line

    if count < threshold:
        return {
            "action": "none",
            "state_on_ok": nxt_base,
            "state_on_mail_fail": nxt_base,
        }

    if held:
        return {
            "action": "suppressed_hold",
            "state_on_ok": nxt_base,
            "state_on_mail_fail": nxt_base,
        }

    if not base.get("alerted_at"):
        nxt_ok = dict(nxt_base)
        nxt_ok["alerted_at"] = now
        nxt_ok["last_alert_at"] = now
        nxt_ok["last_alert_fail_count"] = count
        return {
            "action": "alert",
            "state_on_ok": nxt_ok,
            "state_on_mail_fail": nxt_base,
        }

    # Already alerted: deduplicate until remind_every additional failures have elapsed.
    last_alert_count = int(base.get("last_alert_fail_count") or threshold)
    if remind_every > 0 and (count - last_alert_count) >= remind_every:
        nxt_ok = dict(nxt_base)
        nxt_ok["last_alert_at"] = now
        nxt_ok["last_alert_fail_count"] = count
        return {
            "action": "remind",
            "state_on_ok": nxt_ok,
            "state_on_mail_fail": nxt_base,
        }

    return {
        "action": "none",
        "state_on_ok": nxt_base,
        "state_on_mail_fail": nxt_base,
    }


def send_alert_mail(
    mail_bin: str,
    secrets_path: str,
    event: str,
    body: str,
    *,
    timeout_sec: int = 60,
) -> tuple[bool, str]:
    try:
        validate_recipients(secrets_path)
    except ValueError as exc:
        return False, f"recipient guard blocked mail: {exc}"

    try:
        proc = subprocess.run(
            [mail_bin, "--event", event, "-"],
            input=body,
            text=True,
            capture_output=True,
            timeout=timeout_sec,
            check=False,
        )
    except (OSError, subprocess.SubprocessError) as exc:
        return False, f"mail exec failed: {exc}"

    if proc.returncode != 0:
        err = (proc.stderr or proc.stdout or "").strip().splitlines()
        msg = err[-1] if err else f"exit {proc.returncode}"
        return False, f"mail failed: {msg}"
    return True, "sent"


def cmd_record(args: argparse.Namespace) -> int:
    state_path = Path(args.state_file)
    state = load_state(state_path)

    summary_json = None
    if args.json_file and Path(args.json_file).is_file():
        try:
            summary_json = json.loads(Path(args.json_file).read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError):
            summary_json = None

    log_text = ""
    if args.log_file and Path(args.log_file).is_file():
        try:
            log_text = Path(args.log_file).read_text(encoding="utf-8", errors="replace")
        except OSError:
            log_text = ""

    now = args.now or utc_now()
    decision = evaluate_run(
        state,
        outcome=args.outcome,
        rc=args.rc,
        now=now,
        summary_json=summary_json,
        threshold=args.threshold,
        remind_every=args.remind_every,
        held=args.held,
    )

    action = decision["action"]
    mail_status = "none"
    final_state = decision["state_on_ok"]

    if action in ("alert", "remind", "recover"):
        if args.dry_run:
            mail_status = f"dry-run ({action})"
        else:
            ok, msg = send_alert_mail(
                args.mail_bin,
                args.secrets_file,
                {"alert": "edge-failed", "remind": "edge-remind", "recover": "edge-ok"}[action],
                "\n".join([
                    f"{args.node} ({socket.gethostname()}) → {args.target_edge} ({args.target_ip})",
                    f"{state.get('alerted_at') or now} → {now} · rc={args.rc} · n={final_state['consecutive_failures']}",
                    final_state["last_summary"],
                    "ha-edge-smoke test-run",
                    log_text.strip()[-6000:],
                ]),
            )
            if ok:
                mail_status = f"sent ({action})"
            else:
                mail_status = msg
                final_state = decision["state_on_mail_fail"]
                print(f"edge-smoke-state: {msg}", file=sys.stderr)

    if not args.dry_run:
        save_state(state_path, final_state)

    # The next run overwrites the report, so the journal keeps what a single failure was.
    kind = "" if args.rc == 0 else failure_kind(summary_json)
    if kind:
        for line in failure_lines(summary_json)[:8]:
            print(f"edge-smoke-failure: {line[:300]}", file=sys.stderr)

    print(
        json.dumps(
            {
                "action": action,
                "mail": mail_status,
                "consecutive_failures": final_state["consecutive_failures"],
                "alerted_at": final_state["alerted_at"],
                "last_status": final_state["last_status"],
                "last_summary": final_state["last_summary"],
                "failure_kind": kind,
            }
        )
    )
    return 0


def cmd_validate_recipients(args: argparse.Namespace) -> int:
    try:
        recipients = validate_recipients(args.secrets_file)
    except ValueError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        return 1
    print("OK: " + ", ".join(recipients))
    return 0


def cmd_status(args: argparse.Namespace) -> int:
    state = load_state(Path(args.state_file))
    print(f"last_status:          {state['last_status']}")
    print(f"last_run_at:          {state['last_run_at'] or 'never'}")
    print(f"consecutive_failures: {state['consecutive_failures']}")
    print(f"alerted_at:           {state['alerted_at'] or 'no'}")
    print(f"last_alert_at:        {state['last_alert_at'] or 'no'}")
    print(f"last_pass_at:         {state['last_pass_at'] or 'never'}")
    print(f"last_fail_at:         {state['last_fail_at'] or 'never'}")
    print(f"last_summary:         {state['last_summary'] or '-'}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="edge-smoke-state.py")
    sub = parser.add_subparsers(dest="cmd", required=True)

    p_rec = sub.add_parser("record")
    p_rec.add_argument("--state-file", required=True)
    p_rec.add_argument("--outcome", choices=["pass", "fail", "skipped_offline"], required=True)
    p_rec.add_argument("--rc", type=int, default=0)
    p_rec.add_argument("--node", required=True)
    p_rec.add_argument("--target-edge", required=True)
    p_rec.add_argument("--target-ip", default="")
    p_rec.add_argument("--json-file", default="")
    p_rec.add_argument("--log-file", default="")
    p_rec.add_argument("--mail-bin", default=DEFAULT_MAIL_BIN)
    p_rec.add_argument("--secrets-file", default=DEFAULT_SECRETS)
    p_rec.add_argument("--threshold", type=int, default=DEFAULT_THRESHOLD)
    p_rec.add_argument("--remind-every", type=int, default=DEFAULT_REMIND_EVERY)
    p_rec.add_argument("--now", default="")
    p_rec.add_argument("--held", action="store_true")
    p_rec.add_argument("--dry-run", action="store_true")
    p_rec.set_defaults(func=cmd_record)

    p_val = sub.add_parser("validate-recipients")
    p_val.add_argument("--secrets-file", default=DEFAULT_SECRETS)
    p_val.set_defaults(func=cmd_validate_recipients)

    p_st = sub.add_parser("status")
    p_st.add_argument("--state-file", required=True)
    p_st.set_defaults(func=cmd_status)

    args = parser.parse_args(argv)
    return args.func(args)


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
"""Pull both nodes' failure evidence and notify the configured operations recipients."""
import datetime
import gzip
import json
import os
from pathlib import Path
import re
import runpy
import subprocess
import sys
import tempfile

SETTINGS = Path.home() / ".config/ha-monitoring/settings.json"


def daily_line(cfg, text):
    with Path(cfg["ops_log"]).open("a") as log:
        print(
            datetime.datetime.now(datetime.UTC).isoformat(timespec="seconds"),
            text,
            file=log,
        )


def failure(cfg, unit):
    if unit not in cfg["units"]:
        sys.exit("Unknown monitored unit")
    result = subprocess.check_output(
        ["systemctl", "--user", "show", unit, "-p", "Result", "-p", "ExecMainStatus"],
        text=True,
    ).splitlines()
    line = f"Local timer service {unit} failed ({', '.join(result)}). Inspect journalctl --user -u {unit}."
    daily_line(cfg, line)
    installed = Path(__file__).with_name("ha-mail.py")
    renderer = Path(cfg.get("locale_renderer") or (
        installed if installed.is_file() else Path(__file__).parents[1] / "failover/ha-mail.py"
    ))
    mail = runpy.run_path(str(renderer))
    env = mail["load"](cfg["locale_env"]) if cfg.get("locale_env") else {}
    locale = mail["get_internal_mail_locale"](env)
    subject, body = mail["render_event"](
        "local-service",
        "\n".join([unit, *result, f"journalctl --user -u {unit}"]),
        locale,
    )
    with tempfile.NamedTemporaryFile(mode="w", suffix=".txt", encoding="utf-8") as temp:
        temp.write(body + "\n")
        temp.flush()
        command = [
            sys.executable,
            cfg["mailer"],
            f"{subject} · {unit}",
            temp.name,
            "--content-language",
            locale,
        ]
        for address in cfg["recipients"]:
            command.extend(["--to", address])
        subprocess.run(command, check=True)


def pull(cfg):
    today = datetime.datetime.now(datetime.UTC).date()
    cutoff = today - datetime.timedelta(days=30)
    summary = []
    failed_exports = []
    for node, host in cfg["nodes"].items():
        directory = Path(cfg["directory"]) / node
        directory.mkdir(parents=True, exist_ok=True, mode=0o700)
        cursor = directory / "last-complete-day"
        day = (
            datetime.date.fromisoformat(cursor.read_text().strip())
            + datetime.timedelta(days=1)
            if cursor.exists()
            else today - datetime.timedelta(days=1)
        )
        if day < cutoff:
            daily_line(
                cfg,
                f"Archive gap for {node} between {day} and {cutoff}; outside host retention.",
            )
            day = cutoff
        while day < today:
            date = day.isoformat()
            output = directory / (date + ".jsonl.gz")
            with tempfile.NamedTemporaryFile(dir=directory, delete=False) as file:
                temp = Path(file.name)
            try:
                # The node's protected environment gives the installed collector path.
                cmd = f'. /etc/ha-failover/ha.env && exec python3 -I "$HA_LIB_DIR/host-evidence.py" --export {date}'
                with gzip.open(temp, "wb") as stream, subprocess.Popen(
                    [
                        "ssh",
                        "-o",
                        "BatchMode=yes",
                        "-o",
                        "ConnectTimeout=10",
                        host,
                        cmd,
                    ],
                    stdout=subprocess.PIPE,
                ) as proc:
                    count = 0
                    invalid_record = False
                    for line in proc.stdout:
                        if invalid_record:
                            continue
                        try:
                            record = json.loads(line)
                        except ValueError:
                            invalid_record = True
                            continue
                        if not isinstance(record, dict) or not isinstance(record.get("line"), str):
                            invalid_record = True
                            continue
                        stream.write(line)
                        count += 1
                    status = proc.wait()
                    if invalid_record:
                        failed_exports.append(f"{node} archive export failed for {date}: invalid archive record")
                        break
                    if status:
                        failed_exports.append(f"{node} archive export failed for {date}")
                        break
                os.replace(temp, output)
                next_cursor = cursor.with_suffix(".tmp")
                next_cursor.write_text(date)
                os.replace(next_cursor, cursor)
                summary.append(f"{node} {date}={count}")
            finally:
                temp.unlink(missing_ok=True)
            day += datetime.timedelta(days=1)
        else:
            for file in directory.glob("*.jsonl.gz"):
                match = re.fullmatch(r"(\d{4}-\d\d-\d\d)\.jsonl\.gz", file.name)
                if match and datetime.date.fromisoformat(match[1]) < cutoff:
                    file.unlink()
    if summary:
        daily_line(cfg, "Daily failure archive lines: " + ", ".join(summary))
    if failed_exports:
        sys.exit("\n".join(failed_exports))


if __name__ == "__main__":
    os.umask(0o077)
    config = json.loads(SETTINGS.read_text())
    if sys.argv[1:] == ["archive"]:
        pull(config)
    elif len(sys.argv) == 3 and sys.argv[1] == "failure":
        failure(config, sys.argv[2])
    else:
        sys.exit("Expected archive or failure UNIT")

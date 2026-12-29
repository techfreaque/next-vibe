"""Verify the task-runner flags rendered by the S2 release overlay."""

import json
import os
from pathlib import Path
import subprocess


def task_flags(**overrides):
    overlay = Path(__file__).with_name("docker-compose.s2-ha.yml")
    rendered = subprocess.run(
        [
            "docker", "compose", "--env-file", "/dev/null", "-f", str(overlay),
            "config", "--no-consistency", "--format", "json",
        ],
        env={
            "PATH": os.environ["PATH"],
            "HA_DATABASE_URL": "postgres://example.invalid/database",
            "HA_S1_WG": "192.0.2.1",
            "HA_S2_WG": "192.0.2.2",
            "HA_DOMAIN": "example.test",
            "S3_ACCESS_KEY_ID": "fixture",
            "S3_SECRET_ACCESS_KEY": "fixture",
            **overrides,
        },
        capture_output=True,
        text=True,
        check=True,
        timeout=10,
    )
    command = json.loads(rendered.stdout)["services"]["app"]["command"]
    return [arg for arg in command if arg.startswith("--task-")]


if __name__ == "__main__":
    assert task_flags() == ["--task-runner=false", "--task-standby=true"]
    assert task_flags(HA_TASK_STANDBY="false") == [
        "--task-runner=false", "--task-standby=false",
    ]
    assert task_flags(HA_TASK_RUNNER="true") == [
        "--task-runner=true", "--task-standby=true",
    ]
    print("PASS S2 standby default, opt-out and promotion flags")

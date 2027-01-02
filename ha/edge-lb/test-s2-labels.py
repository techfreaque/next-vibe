"""Build S2's Caddy config from its labels with the real label proxy and check
that a certificate token of the peer is relayed, not answered with 404, that a
path no authority can ask for stays on this node, and
that the second domain shows its website, and redirects while that is away.

The label proxy writes sibling blocks sorted by their text. The number in
`handle_0` only makes the label unique; it is no order.

Usage: python3 ha/edge-lb/test-s2-labels.py <caddy-docker-proxy image> [compose file]
Needs Docker. Uses its own network, label prefix and container names.
"""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

HERE = Path(__file__).resolve().parent
NAME = f"s2-labels-{os.getpid()}"
PREFIX = f"s2labels{os.getpid()}"
CHALLENGE = "/.well-known/acme-challenge/"
TOKEN = "evaGxfADs6pSRb2LAv9IZf17Dt3juxGJ-PCt92wr-oA"
FIXTURE = {
    "HA_DOMAIN": "example.test", "HA_S1_PUBLIC": "192.0.2.1", "HA_S1_WG": f"{NAME}-peer",
    "HA_S2_EDGE": f"{NAME}-edge", "HA_REDIRECT_DOMAIN": "forward.test",
    "HA_REDIRECT_TARGET": "https://target.test/repo", "HA_REDIRECT_SITE": f"{NAME}-site:3000",
}


def docker(*args, check=True):
    result = subprocess.run(["docker", *args], capture_output=True, text=True, timeout=120)
    if check and result.returncode:
        raise RuntimeError(f"docker {args[0]}: {result.stderr[-1500:]}")
    return result.stdout.strip()


class KeepRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args):
        return None


def fetch(address, path, host, headers=None):
    request = urllib.request.Request(f"http://{address}{path}", headers={"Host": host, **(headers or {})})
    try:
        with urllib.request.build_opener(KeepRedirect).open(request, timeout=8) as response:
            return response.status, response.read().decode(), None
    except urllib.error.HTTPError as error:
        return error.code, error.read().decode(), error.headers.get("Location")


def carrier_labels(compose):
    services = json.loads(subprocess.run(
        ["docker", "compose", "-f", str(compose), "config", "--format", "json"],
        env={**os.environ, **FIXTURE}, capture_output=True, text=True, check=True,
    ).stdout)["services"]
    return next(iter(services.values()))["labels"]


def run(image, compose, work):
    docker("network", "create", NAME)
    labels = {**carrier_labels(compose), **carrier_labels(HERE / "docker-compose.s2-redirect.yml")}
    # Compose prints a literal dollar sign as "$$".
    lines = [
        f"{key.replace('caddy_internal', PREFIX, 1)}={value.replace('$$', '$')}"
        for key, value in labels.items() if key.startswith("caddy_internal")
    ]
    # Local certificates only: this test never talks to an authority.
    lines.append(f"{PREFIX}_0.local_certs=")
    (work / "labels").write_text("\n".join(line for line in lines if ".tls.issuer" not in line))
    (work / "peer").write_text(
        ":80 {\n respond \"peer fwd={header.X-HA-Acme-Fwd} host={host}\" 200\n}\n")
    docker("run", "-d", "--name", f"{NAME}-peer", "--network", NAME, "-v", f"{work}:/t:ro",
           "--entrypoint", "caddy", image, "run", "--config", "/t/peer", "--adapter", "caddyfile")
    docker("run", "-d", "--name", f"{NAME}-edge", "--network", NAME,
           "--label-file", str(work / "labels"), "alpine:3.20", "sleep", "600")
    docker("run", "-d", "--name", f"{NAME}-caddy", "--network", NAME,
           "--add-host", "forward.test:127.0.0.1", "--add-host", "www.forward.test:127.0.0.1",
           "-e", f"CADDY_DOCKER_LABEL_PREFIX={PREFIX}", "-e", f"CADDY_INGRESS_NETWORKS={NAME}",
           "-e", "XDG_CONFIG_HOME=/config", "-e", "XDG_DATA_HOME=/data",
           "-v", "/var/run/docker.sock:/var/run/docker.sock:ro",
           "-v", f"{HERE / 'routing'}:/data/ha-routing:ro", image)
    config = ""
    for _ in range(40):
        config = docker("exec", f"{NAME}-caddy", "cat", "/config/caddy/autosave.json", check=False)
        if FIXTURE["HA_DOMAIN"] in config and FIXTURE["HA_REDIRECT_DOMAIN"] in config:
            break
        time.sleep(0.5)
    else:
        raise RuntimeError("no config from the labels: " + subprocess.run(
            ["docker", "logs", f"{NAME}-caddy"], capture_output=True, text=True).stderr[-3000:])
    if os.environ.get("S2_LABELS_CONFIG_OUT"):
        Path(os.environ["S2_LABELS_CONFIG_OUT"]).write_text(
            json.dumps(json.loads(config), indent=1, sort_keys=True))
    address = json.loads(docker("inspect", f"{NAME}-caddy"))[0]["NetworkSettings"]["Networks"][NAME]["IPAddress"]
    time.sleep(1)
    for host in ("example.test", "www.example.test", "forward.test", "www.forward.test"):
        found = fetch(address, CHALLENGE + TOKEN, host)
        assert found[:2] == (200, f"peer fwd=1 host={host}"), f"{host}: peer token not relayed: {found}"
        # The peer asked us: we do not know it either, and it must not go back.
        found = fetch(address, CHALLENGE + TOKEN, host, {"X-HA-Acme-Fwd": "1"})
        assert found[0] == 404, f"{host}: relayed token looped: {found}"
        # No CA can ask for these: neither relayed to the peer nor redirected.
        for path in ("install.php", "", "short"):
            for headers in (None, {"X-HA-Acme-Fwd": "1"}):
                found = fetch(address, CHALLENGE + path, host, headers)
                assert (found[0], found[1]) == (404, ""), f"{host}: {path!r} {headers}: {found}"
        found = fetch(address, "/page?a=1", host)
        assert (found[0], found[2]) == (308, f"https://{host}/page?a=1"), f"{host}: redirect: {found}"

    def page(host, post=False):
        return docker("exec", f"{NAME}-caddy", "sh", "-c",
                      f"wget --no-check-certificate -S -O - {'--post-data=a=1' if post else ''} "
                      f"https://{host}/some/page 2>&1 | head -20", check=False)

    def redirected(when):
        for host in ("forward.test", "www.forward.test"):
            answer = page(host)
            assert "302" in answer and FIXTURE["HA_REDIRECT_TARGET"] in answer, f"{host} {when}: {answer}"
        answer = page("forward.test", post=True)
        assert "503" in answer and "target.test" not in answer, f"form {when}: {answer}"

    redirected("without a website")
    (work / "site").write_text(
        ":3000 {\n @page path /some/page\n respond @page \"site {host} {header.X-Forwarded-Proto}\" 200\n}\n")
    docker("run", "-d", "--name", f"{NAME}-site", "--network", NAME, "-v", f"{work}:/t:ro",
           "--entrypoint", "caddy", image, "run", "--config", "/t/site", "--adapter", "caddyfile")
    time.sleep(1)
    for host in ("forward.test", "www.forward.test"):
        answer = page(host)
        assert f"site {host} https" in answer, f"{host}: {answer}"
    docker("rm", "-f", f"{NAME}-site")
    (work / "starting").write_text(":3000 {\n respond 503\n}\n")
    docker("run", "-d", "--name", f"{NAME}-site", "--network", NAME, "-v", f"{work}:/t:ro",
           "--entrypoint", "caddy", image, "run", "--config", "/t/starting", "--adapter", "caddyfile")
    time.sleep(1)
    redirected("while the website starts")


if __name__ == "__main__":
    compose_file = Path(sys.argv[2] if len(sys.argv) > 2 else HERE / "docker-compose.s2-edge.yml").resolve()
    with tempfile.TemporaryDirectory() as directory:
        try:
            run(sys.argv[1], compose_file, Path(directory))
        finally:
            docker("rm", "-f", *(f"{NAME}-{part}" for part in ("caddy", "edge", "peer", "site")), check=False)
            docker("network", "rm", NAME, check=False)
    print("S2 labels: peer tokens relayed once, the second domain shows its site or redirects")

#!/usr/bin/env python3
"""Two complete edges with their own routing files, linked as in production.

  test-routing-mixed.py <caddy> <installed files> [<new files>]

An install goes to one server at a time, so for a while the two edges run
different files. Every combination of the two folders (default for the new one:
./routing) must serve reads and dispatch each write exactly once, through a
drain, a soft drain, a peer preference, an origin that closes, and a switchover
pause.
"""
import http.client
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import socket
import subprocess
import sys
import tempfile
import threading
import time

HERE = Path(__file__).parent
SECRET = "Bearer fixture"
RELEASE = "a" * 40
NEW = Path(sys.argv[3]).resolve() if len(sys.argv) > 3 else HERE.resolve() / "routing"


class App(BaseHTTPRequestHandler):
    def do_GET(self):
        self.answer()

    do_HEAD = do_POST = do_GET

    def log_message(self, *args):
        pass

    def answer(self):
        app = self.server
        payload = self.rfile.read(int(self.headers.get("Content-Length", 0)))
        if self.path == "/_ha/ready":
            # Only the checks of a request spend its admission.
            status, body = 200 if app.ready else 503, b""
        else:
            app.calls.append((self.command, self.path, len(payload)))
            if self.path.startswith("/ws") and app.ws_draining and self.headers.get("X-Vibe-Edge-Last-Lane") != "1":
                self.send_response(503)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            if self.path == "/ws" and self.headers.get("Upgrade") == "websocket":
                self.protocol_version = "HTTP/1.1"
                self.send_response(101)
                self.send_header("Connection", "Upgrade")
                self.send_header("Upgrade", "websocket")
                self.send_header("Sec-WebSocket-Accept", "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=")
                self.end_headers()
                self.close_connection = True
                return
            if self.path == "/api/en-US/stream":
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream")
                self.end_headers()
                self.wfile.write(b"one ")
                self.wfile.flush()
                app.release.wait(timeout=20)
                self.wfile.write(app.name.encode())
                return
            status, body = 200, json.dumps([app.name, len(payload)]).encode()
        self.send_response(status)
        if status == 503:
            self.send_header("X-HA-Readiness", app.reason)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)


def application(name):
    app = ThreadingHTTPServer(("127.0.0.1", 0), App)
    app.name, app.ready, app.reason, app.calls = name, True, "v1-db-unavailable", []
    app.ws_draining = False
    app.release = threading.Event()
    threading.Thread(target=app.serve_forever, daemon=True).start()
    return app


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def edge_config(node, folder, files, app, public, peer):
    """One server: public edge, its own origin listener and its peer lane."""
    folder.mkdir()
    (folder / "drain").mkdir()
    (folder / "relay").mkdir()
    (folder / "public").mkdir()
    (folder / "relay/accept.caddy").write_text(f'header Proxy-Authorization "{SECRET}"\n')
    (folder / "relay/send.caddy").write_text(f'header_up Proxy-Authorization "{SECRET}"\n')
    origin, lane = free_port(), free_port()
    for source in Path(files).glob("*.caddy"):
        text = source.read_text()
        for old, new in (
            ("/data/ha-routing", str(folder)),
            ("/data/ha-drain", str(folder / "drain")),
            ("/data/ha-relay", str(folder / "relay")),
            ("/data/ha-public", str(folder / "public")),
            ("127.0.0.1:19381", f"127.0.0.1:{origin}"),
            ("127.0.0.1:19382", f"127.0.0.1:{lane}"),
            # The lane is TLS in production; the certificate is not under test.
            ("reverse_proxy https://", "reverse_proxy http://"),
            ("\t\ttls_server_name {args[1]}\n", ""),
        ):
            text = text.replace(old, new)
        (folder / source.name).write_text(text)
    target = f"127.0.0.1:{app.server_port}"
    return f"""
http://:{origin} {{
    import {folder}/origin.caddy {target} {target} {target} disabled
}}
http://:{lane} {{
    import {folder}/peer.caddy 127.0.0.1:{peer} 127.0.0.1
}}
http://:{public} {{
    bind 127.0.0.1
    handle_errors 502 503 504 {{
        import {folder}/fresh-admission.caddy
    }}
    import {folder}/websocket-access.caddy
    import {folder}/api-request-access.caddy
    import {folder}/ingress.caddy {target} 127.0.0.1 {node}
}}
"""


def request(port, path, body=None, headers=None, method=None):
    conn = http.client.HTTPConnection("127.0.0.1", port, timeout=20)
    try:
        conn.request(method or ("GET" if body is None else "POST"), path, body, headers or {})
        response = conn.getresponse()
        return response, response.read()
    finally:
        conn.close()


def run(caddy, work, files):
    apps = {node: application(node) for node in files}
    ports = {node: free_port() for node in files}
    other = {"s1": "s2", "s2": "s1"}
    config, admin = work / "Caddyfile", free_port()
    config.write_text(f"{{\n admin 127.0.0.1:{admin}\n auto_https off\n}}\n" + "".join(
        edge_config(node, work / node, files[node], apps[node], ports[node], ports[other[node]])
        for node in files
    ))
    drains = {node: work / node / "drain" for node in files}
    gates = [
        subprocess.Popen([sys.executable, str(HERE / "switchover-gate.py"), str(drain)])
        for drain in drains.values()
    ]
    with (work / "caddy.log").open("w") as log:
        process = subprocess.Popen(
            [caddy, "run", "--config", str(config), "--adapter", "caddyfile"],
            stdout=log, stderr=log,
        )

    def serves(node, by, writer=None, path="/api/en-US/item", body=b"x" * 2_000_000):
        """A read and a write through one edge, each handled once: the read by
        `by`, the write by `writer` (default: the same application)."""
        for payload, by in ((None, by), (body, writer or by)):
            for app in apps.values():
                app.calls.clear()
            response, answer = request(ports[node], path, payload)
            calls = [(name, call) for name, app in apps.items() for call in app.calls]
            assert response.status == 200, (node, by, response.status, dict(response.getheaders()))
            name, size = json.loads(answer)
            assert name == by and size == len(payload or b""), (node, by, answer)
            assert len(calls) == 1 and calls[0][0] == name, (node, by, calls)

    try:
        for _ in range(100):
            try:
                if all(request(port, "/api/en-US/item")[0].status == 200 for port in ports.values()):
                    break
            except OSError:
                pass
            time.sleep(0.1)
        else:
            raise AssertionError((work / "caddy.log").read_text()[-3000:])

        # Reads stay local; writes prefer the writer's server where no drain says otherwise.
        for node in files:
            for payload in (None, b"w"):
                for app in apps.values():
                    app.calls.clear()
                response, _ = request(ports[node], "/api/en-US/item", payload)
                total = sum(len(app.calls) for app in apps.values())
                assert response.status == 200 and total == 1, (node, response.status, total)

        for node in files:
            peer = other[node]
            for marker in (node, f"prefer-peer.{node}"):
                # Both servers carry the marker, as ha-node-drain.sh writes it.
                for drain in drains.values():
                    (drain / marker).touch()
                time.sleep(0.1)
                # A drain moves everything, a preference no write: those stay
                # with the writer on s1.
                drained = marker == node
                serves(node, peer, "s2" if drained and node == "s1" else "s1")
                serves(peer, peer, "s2" if drained and node == "s1" else "s1")
                for drain in drains.values():
                    (drain / marker).unlink()
                # The other edge takes this one back at its next check, every 2 s.
                time.sleep(2.2)

            # An origin that closes: its peer takes over from either edge.
            apps[node].ready = False
            time.sleep(2.2)
            serves(node, peer)
            serves(peer, peer)
            # Neither takes the upload: a retryable answer, nothing dispatched.
            apps[peer].ready = False
            for app in apps.values():
                app.calls.clear()
            response, _ = request(ports[node], "/api/en-US/item", b"x" * 100_000)
            assert response.status == 503 and response.getheader("Retry-After"), response.status
            assert not any(call[0] == "POST" for app in apps.values() for call in app.calls)
            apps[node].ready = apps[peer].ready = True
            time.sleep(2.2)

            # Release files: from this server, from the other, then a clean 404.
            for owner, status in ((node, 200), (peer, 200), (None, 404)):
                asset = "_next/static/chunks/app-0123456789abcdef.js"
                staged = []
                if owner:
                    target = work / owner / "public/releases" / RELEASE / asset
                    target.parent.mkdir(parents=True, exist_ok=True)
                    target.write_text("asset")
                    staged.append(target)
                response, answer = request(ports[node], f"/{asset}?dpl={RELEASE}")
                assert response.status == status, (node, owner, response.status)
                assert status != 200 or answer == b"asset"
                for target in staged:
                    target.unlink()

        # A soft drain: new AI runs start on the other server from either edge.
        # Both edges need the new files for it, one alone still serves once.
        start = "/api/en-US/vibe/agent/ai-stream/stream"
        for node in files:
            peer = other[node]
            marker = drains[node] / f"ai-drain.{node}"
            marker.touch()
            time.sleep(0.1)
            for edge in files:
                for app in apps.values():
                    app.calls.clear()
                response, _ = request(ports[edge], start, b"run")
                calls = [(name, call) for name, app in apps.items() for call in app.calls]
                assert response.status == 200 and len(calls) == 1, (node, edge, response.status, calls)
                if files["s1"] == files["s2"] == NEW:
                    assert calls == [(peer, ("POST", start, 3))], (node, edge, calls)
                serves(edge, edge, "s1")
            # The other server cannot take it: the draining one does, once.
            apps[peer].ready = False
            time.sleep(2.2)
            for edge in files:
                serves(edge, node, path=start, body=b"run")
            # Nobody can: one answer, no run and no passing back and forth.
            apps[node].ready = False
            time.sleep(2.2)
            for edge in files:
                for app in apps.values():
                    app.calls.clear()
                response, _ = request(ports[edge], start, b"run")
                assert response.status == 503 and response.getheader("Retry-After"), response.status
                assert not any(app.calls for app in apps.values())
            apps[node].ready = apps[peer].ready = True
            # Both leave softly at once: each run still starts exactly once.
            both = drains[peer] / f"ai-drain.{peer}"
            both.touch()
            time.sleep(2.2)
            for edge in files:
                for app in apps.values():
                    app.calls.clear()
                response, _ = request(ports[edge], start, b"run")
                assert response.status == 200 and sum(len(app.calls) for app in apps.values()) == 1
            both.unlink()
            marker.unlink()

        # An operator preference on S1 only, as it is set by hand on that server.
        preference = drains["s1"] / "prefer-peer.s1"
        preference.touch()
        time.sleep(2.2)
        served = {}
        for node in files:
            serves(node, "s2", "s1")
            served[node] = next(name for name, app in apps.items() if app.calls)
            # A stream that outlives a reload of both edges reaches its end.
            conn = http.client.HTTPConnection("127.0.0.1", ports[node], timeout=20)
            conn.request("POST", "/api/en-US/stream", b"chat")
            response = conn.getresponse()
            assert response.status == 200 and response.read(4) == b"one "
            config.write_text(config.read_text() + "# reload\n")
            subprocess.run(
                [caddy, "reload", "--config", str(config), "--adapter", "caddyfile",
                 "--address", f"127.0.0.1:{admin}", "--force"],
                check=True, capture_output=True, timeout=30,
            )
            time.sleep(1)
            for app in apps.values():
                app.release.set()
            assert response.read().decode() in apps, node
            conn.close()
            for app in apps.values():
                app.release.clear()
        # Heavy steal on S1 while the preference stays: writes leave too, and
        # come back with the marker gone. steal-shed.py sets it on S1 only.
        shed = drains["s1"] / "shed.s1"
        shed.touch()
        time.sleep(2.2)
        serves("s1", "s2")
        serves("s2", "s2")
        shed.unlink()
        time.sleep(2.2)
        serves("s1", "s2", "s1")
        serves("s2", "s2", "s1")
        # S2 leaves for a release while the preference stays: S1 serves everyone.
        for drain in drains.values():
            (drain / "s2").touch()
        time.sleep(2.2)
        serves("s1", "s1")
        serves("s2", "s1")
        for drain in drains.values():
            (drain / "s2").unlink()
        # So does an S2 whose app closed.
        apps["s2"].ready = False
        time.sleep(2.2)
        serves("s1", "s1")
        serves("s2", "s1")
        apps["s2"].ready = True
        preference.unlink()
        time.sleep(2.2)

        # A switchover: a write waits on both edges and runs once on the new primary.
        for node in files:
            for app in apps.values():
                app.calls.clear()
            for drain in drains.values():
                (drain / "switchover.pause").touch()
            answers = []
            waiting = threading.Thread(
                target=lambda n=node: answers.append(request(ports[n], "/api/en-US/item", b"held"))
            )
            waiting.start()
            time.sleep(0.7)
            assert not answers and not any(app.calls for app in apps.values()), (node, answers)
            for drain in drains.values():
                (drain / "primary-s2").touch()
                (drain / "switchover.pause").unlink()
            waiting.join(timeout=15)
            assert answers and answers[0][0].status == 200, (node, answers)
            assert apps["s2"].calls == [("POST", "/api/en-US/item", 4)] and not apps["s1"].calls
            for drain in drains.values():
                (drain / "primary-s2").unlink()
            time.sleep(0.2)
        return served
    finally:
        for child in (process, *gates):
            child.terminate()
            child.wait(timeout=10)
        for app in apps.values():
            app.shutdown()
            app.server_close()


def reboots(caddy, work):
    """Restart the whole peer edge at each observable boundary of a roll."""
    nodes = ("s1", "s2")
    apps = {node: application(node) for node in nodes}
    ports = {node: free_port() for node in nodes}
    processes = {}
    configs = {}
    legal = tuple(
        f"/{locale}/story/{document}"
        for locale in ("en-US", "en-GLOBAL")
        for document in ("terms-of-service", "privacy-policy")
    )
    signals = {
        "Connection": "Upgrade", "Upgrade": "websocket",
        "Sec-WebSocket-Key": "dGhlIHNhbXBsZSBub25jZQ==", "Sec-WebSocket-Version": "13",
    }

    def boot(node):
        with (work / f"{node}.log").open("a") as log:
            processes[node] = subprocess.Popen(
                [caddy, "run", "--config", str(configs[node]), "--adapter", "caddyfile"],
                stdout=log, stderr=log,
                env={**os.environ, "XDG_DATA_HOME": str(work), "XDG_CONFIG_HOME": str(work)},
            )
        for _ in range(100):
            try:
                # Strict readiness is local even if the deploy marker exists.
                if request(ports[node], "/_ha/ready")[0].status == 200:
                    return
            except OSError:
                pass
            time.sleep(0.05)
        raise AssertionError((work / f"{node}.log").read_text()[-4000:])

    def stop(node):
        process = processes.pop(node)
        process.terminate()
        process.wait(timeout=10)

    try:
        for node, peer in (nodes, nodes[::-1]):
            configs[node] = work / f"{node}.caddyfile"
            configs[node].write_text("{\n admin off\n auto_https off\n}\n" + edge_config(
                node, work / node, NEW, apps[node], ports[node], ports[peer],
            ))
            for path in legal:
                exported = work / node / "public" / (path.lstrip("/") + ".html")
                exported.parent.mkdir(parents=True, exist_ok=True)
                exported.write_text(f"<h1>Released copy of {path}</h1>")
        for node in nodes:
            boot(node)
        for node, peer in (nodes, nodes[::-1]):
            markers = work / node / "drain"
            for phase, marker, ready, reason in (
                ("preflight / stage incoming assets", None, True, None),
                ("soft drain / wait for AI", f"ai-drain.{node}", True, None),
                ("full drain / wait for HTTP, AI and sockets", node, True, None),
                ("app stopped / recreate", node, False, "v1-renderer-not-listening"),
                ("app started / waiting on writer", node, False, "v1-db-unavailable"),
                ("wait-ready passed", node, True, None),
                ("stage running assets / canary", node, True, None),
                ("edge-off / restore traffic", None, True, None),
            ):
                if marker:
                    (markers / marker).touch()
                stop(peer)
                apps[node].ready = ready
                apps[node].ws_draining = marker == node
                if reason:
                    apps[node].reason = reason
                for path, body, headers, expected in (
                    ("/en-US/story", None, {}, 200),
                    ("/api/en-US/item", None, {}, 200),
                    ("/api/en-US/item", b"signed-once", {}, 200),
                    ("/api/en-US/vibe/agent/ai-stream/stream", b"start-once", {}, 200),
                    ("/api/en-US/vibe/agent/ai-stream/run", b"run-once", {}, 200),
                    ("/ws", None, signals, 101),
                    ("/ws/events", None, {}, 200),
                    ("/ws/events", b"frame-once", {}, 200),
                ):
                    for app in apps.values():
                        app.calls.clear()
                    response, answer = request(ports[node], path, body, headers)
                    status = expected if ready else 503
                    assert response.status == status, (node, phase, path, response.status, answer)
                    sent = ("GET" if body is None else "POST", path, len(body or b""))
                    assert apps[node].calls == ([sent] if ready else []) and not apps[peer].calls, (
                        node, phase, path, apps[node].calls, apps[peer].calls)
                    if ready and body:
                        assert json.loads(answer) == [node, len(body)], (node, phase, path, answer)
                for path in legal:
                    for method in ("GET", "HEAD"):
                        response, body = request(ports[node], path, headers={"Accept": "text/html"}, method=method)
                        assert response.status == 200, (node, phase, path, response.status)
                        assert response.getheader("X-HA-Read-Only") == (None if ready else "public-document")
                        if method == "GET" and not ready:
                            assert body == f"<h1>Released copy of {path}</h1>".encode()
                    if not ready:
                        response, _ = request(ports[node], path, headers={"Accept": "text/html", "RSC": "1"})
                        assert response.status == 503 and not response.getheader("X-HA-Read-Only")
                print(f"PASS: {peer} reboots during {node} {phase}", flush=True)
                apps[node].ready = True
                apps[node].ws_draining = False
                apps[node].reason = "v1-db-unavailable"
                if marker:
                    (markers / marker).unlink()
                boot(peer)
    finally:
        for node in tuple(processes):
            stop(node)
        for app in apps.values():
            app.shutdown()
            app.server_close()


if __name__ == "__main__":
    installed = Path(sys.argv[2]).resolve()
    for s1, s2 in ((installed, installed), (NEW, installed), (installed, NEW), (NEW, NEW)):
        with tempfile.TemporaryDirectory(dir=Path.home() / ".cache") as tmp:
            served = run(sys.argv[1], Path(tmp), {"s1": s1, "s2": s2})
        print("PASS: s1", "new" if s1 == NEW else "installed", "- s2", "new" if s2 == NEW else "installed",
              "- writes with a preference on s1:", served, flush=True)
    with tempfile.TemporaryDirectory(dir=Path.home() / ".cache") as tmp:
        reboots(sys.argv[1], Path(tmp))

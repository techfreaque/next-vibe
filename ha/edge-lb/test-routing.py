"""Replay the production Caddy snippets with two isolated local origins.

Usage: python3 ha/edge-lb/test-routing.py /path/to/caddy
"""
import concurrent.futures
import collections
import gzip
import http.client
import json
import os
import shutil
import socket
import ssl
import struct
import subprocess
import sys
import tempfile
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit


class SpoiledConnections(BaseHTTPRequestHandler):
    """Admits the first check of a connection and redirects every later one."""

    protocol_version = "HTTP/1.1"
    used = False

    def do_GET(self):
        self.send_response(308 if self.used else 200)
        if self.used:
            self.send_header("Location", "https://fixture.example/_ha/admit")
        else:
            self.send_header("X-HA-Upstream", "fixture")
        self.send_header("Content-Length", "0")
        self.end_headers()
        self.used = True

    def log_message(self, *args):
        pass


class App(BaseHTTPRequestHandler):
    def do_GET(self):
        self.respond()

    def do_HEAD(self):
        self.respond()

    def do_POST(self):
        self.respond()

    def log_message(self, *args):
        pass

    def respond(self):
        server = self.server
        if self.path == "/api/en-US/stalled-upload":
            # The app gives up on a silent upload: it answers with the rest unread.
            self.close_connection = True
            self.send_response(408)
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if urlsplit(self.path).path == "/ws/events":
            # The HTTP event stream (fallback for a blocked WebSocket upgrade):
            # the first event must reach the browser while the stream is open.
            server.calls.append((self.command, urlsplit(self.path).path))
            if self.command == "POST":
                self.rfile.read(int(self.headers.get("Content-Length", 0)))
                self.send_response(204)
                self.send_header("X-HA-Upstream", server.name)
                self.end_headers()
                return
            if "hold=1" in urlsplit(self.path).query:
                server.event_stream_hold_started.set()
                time.sleep(0.3)
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream; charset=utf-8")
            self.send_header("Cache-Control", "no-cache, no-store, no-transform")
            self.send_header("X-HA-Upstream", server.name)
            self.end_headers()
            self.wfile.write(b"event: open\ndata: {}\n\ndata: one\n\n")
            self.wfile.flush()
            server.event_stream_started.set()
            if server.event_stream_release.wait(timeout=5):
                self.wfile.write(b"data: two\n\n")
            self.close_connection = True
            return
        if urlsplit(self.path).path == "/ws":
            if self.headers.get("Upgrade") == "websocket" and not self.headers.get("X-Fixture-WS-Reject"):
                self.protocol_version = "HTTP/1.1"
                self.send_response(101)
                self.send_header("Connection", "Upgrade")
                self.send_header("Upgrade", "websocket")
                self.send_header("Sec-WebSocket-Accept", "s3pPLMBiTxaQ9kYGzzhZRbK+xOo=")
            else:
                self.send_response(401)
                self.send_header("Content-Length", "0")
            self.end_headers()
            self.close_connection = True
            return
        if self.path == "/_ha/dispatch":
            # Only the peer lane ends at this fixture directly: answer like the
            # peer's edge and origin (dispatch-check.caddy).
            server.dispatch_checks += 1
            server.dispatch_edge_ids.add(self.headers.get("X-Vibe-Edge-Request-Id"))
            if server.dispatch_status is not None:
                self.send_response(server.dispatch_status)
                self.send_header("Content-Length", "0")
                self.end_headers()
                return
            refused = server.dispatch_refused or not (server.ready or server.reason == "v1-renderer-cpu-steal")
            self.send_response(503 if refused else 200)
            if refused:
                self.send_header("X-HA-Request-Outcome", "pre-dispatch")
                self.send_header("X-HA-Readiness", server.reason)
            else:
                self.send_header("X-HA-Dispatch", "open")
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        probe = self.path in ("/_ha/ready", "/_ha/admit")
        if probe:
            server.probe_edge_ids.add(self.headers.get("X-Vibe-Edge-Request-Id"))
            server.probes.append((
                self.command, self.headers.get("Content-Length"),
                self.headers.get("Cookie"), self.headers.get("Authorization"),
            ))
            ready = server.ready or (
                server.steal_check_ready and self.headers.get("X-HA-Steal-Check") == "1"
            )
            # The checks every 2 s run beside the request under test: they never
            # spend its admission.
            scheduled = self.headers.get("X-HA-Admission-Health") == "1"
            if scheduled and server.scheduled_check_refused:
                ready = False
            if ready and server.admit_budget is not None and not scheduled:
                server.admit_budget -= 1
                ready = server.admit_budget >= 0
            if server.probe_delay:
                time.sleep(server.probe_delay)
            if server.probe_disconnect:
                self.close_connection = True
                return
            body = b"ready" if ready else b"unavailable"
            status = 200 if ready else server.failure_status
        else:
            payload = self.rfile.read(int(self.headers.get("Content-Length", 0)))
            body = json.dumps([self.command, self.path, payload.decode(), self.headers.get("Cookie")]).encode()
            server.calls.append((self.command, self.path))
            # Caddy sends the header empty when no lane decision set it.
            server.last_lane.append((self.path, self.headers.get("X-Vibe-Edge-Last-Lane") or None))
            server.relayed.append((self.path, self.headers.get("X-Vibe-Edge-Relayed") or None))
            status = server.page_status
            if self.path == "/fixture-incomplete-response":
                server.incomplete_edge_id = self.headers.get("X-Vibe-Edge-Request-Id")
                self.send_response(200)
                self.send_header("Content-Length", "500000")
                self.end_headers()
                self.wfile.write(b"partial" * 32_000)
                return
            if server.page_failures > 0:
                server.page_failures -= 1
                status = 503
            if self.path == "/api/en-US/open-stream":
                self.send_response(200)
                self.send_header("Content-Type", "text/event-stream")
                self.send_header("Content-Length", "6")
                self.end_headers()
                self.wfile.write(b"one")
                self.wfile.flush()
                server.stream_started.set()
                if server.stream_release.wait(timeout=5):
                    self.wfile.write(b"two")
                return
        self.send_response(status)
        self.send_header("X-HA-Upstream", server.name)
        if probe and server.shedding:
            self.send_header("X-HA-Shed", "host-cpu-steal")
        if probe and server.soft_draining and self.headers.get("X-HA-AI-Start") == "1":
            self.send_header("X-HA-Shed", "soft-ai-drain")
        if status == 503 and self.path == "/api/en-GLOBAL/analytics/web-vitals":
            self.send_header("X-HA-Lead-Failure", "lookup:checkout")
        if not probe and status == 503 and server.pre_dispatch:
            self.send_header("X-HA-Request-Outcome", "pre-dispatch")
            self.send_header("Retry-After", "1")
        if not probe and status == 503 and server.capacity_retry_after:
            self.send_header("X-HA-Readiness", "v1-anonymous-render-capacity")
            self.send_header("X-HA-Readiness-Detail", "renderer-capacity-network")
            self.send_header("Retry-After", server.capacity_retry_after)
        if probe and server.reason:
            self.send_header("X-HA-Readiness", "v1-ready" if ready else server.reason)
            if not ready and server.reason == "v1-db-unavailable":
                self.send_header("X-HA-Readiness-Detail", "db-connect-ETIMEDOUT")
                self.send_header("X-HA-Readiness-Sample-At", "2026-12-27T17:20:01.892Z")
            if not ready and server.reason == "v1-renderer-cpu-steal":
                self.send_header("X-HA-Readiness-Detail", "renderer-deadline-cpu-steal-63pct-850ms")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        if self.command != "HEAD":
            try:
                self.wfile.write(body)
            except BrokenPipeError:
                if not probe:
                    raise


def backend(name):
    server = ThreadingHTTPServer(("127.0.0.1", 0), App)
    server.name = name
    server.ready = True
    server.failure_status = 503
    server.scheduled_check_refused = False
    server.reason = "v1-db-unavailable"
    server.probe_disconnect = False
    server.probe_delay = 0
    server.steal_check_ready = False
    server.shedding = False
    server.soft_draining = False
    server.page_status = 200
    server.page_failures = 0
    server.pre_dispatch = False
    server.dispatch_refused = False
    server.dispatch_status = None
    server.dispatch_checks = 0
    server.dispatch_edge_ids = set()
    server.admit_budget = None
    server.capacity_retry_after = None
    server.calls = []
    server.last_lane = []
    server.relayed = []
    server.probes = []
    server.probe_edge_ids = set()
    server.stream_started = threading.Event()
    server.stream_release = threading.Event()
    server.event_stream_started = threading.Event()
    server.event_stream_release = threading.Event()
    server.event_stream_hold_started = threading.Event()
    server.incomplete_edge_id = None
    threading.Thread(target=server.serve_forever, daemon=True).start()
    return server


def address(port):
    return f"127.0.0.1:{port}"


def free_port():
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def run(caddy, work):
    own, peer, warm = backend("own"), backend("peer"), backend("warm")
    origin, ingress, s1_ingress, peer_ingress, peer_lane, h2_ingress = [free_port() for _ in range(6)]
    closed_port = free_port()
    local_app = address(own.server_port)
    subprocess.run([
        "openssl", "req", "-x509", "-newkey", "ec", "-pkeyopt", "ec_paramgen_curve:prime256v1",
        "-keyout", str(work / "h2.key"), "-out", str(work / "h2.crt"),
        "-days", "1", "-nodes", "-subj", "/CN=localhost",
    ], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    rst_stop = threading.Event()
    rst_srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    rst_srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    rst_srv.bind(("127.0.0.1", 0))
    rst_srv.listen(16)
    rst_srv.settimeout(0.2)
    rst_port = rst_srv.getsockname()[1]

    def serve_rst():
        while not rst_stop.is_set():
            try:
                conn, _ = rst_srv.accept()
            except socket.timeout:
                continue
            except OSError:
                break
            try:
                conn.settimeout(1.0)
                conn.recv(4096)
                time.sleep(0.03)
                conn.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))
            except OSError:
                pass
            finally:
                conn.close()

    threading.Thread(target=serve_rst, daemon=True).start()
    hang_srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    hang_srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    hang_srv.bind(("127.0.0.1", 0))
    hang_srv.listen(32)
    hang_srv.settimeout(0.2)
    hang_port = hang_srv.getsockname()[1]
    hang_conns = []

    def serve_hang():
        while not rst_stop.is_set():
            try:
                conn, _ = hang_srv.accept()
            except socket.timeout:
                continue
            except OSError:
                break
            hang_conns.append(conn)

            def drain_body(c):
                c.settimeout(3.0)
                try:
                    while c.recv(4096):
                        pass
                except OSError:
                    pass
                finally:
                    c.close()

            threading.Thread(target=drain_body, args=(conn,), daemon=True).start()

    threading.Thread(target=serve_hang, daemon=True).start()
    (work / "accept.caddy").write_text('header Proxy-Authorization "Bearer fixture"\n')
    (work / "send.caddy").write_text('header_up Proxy-Authorization "Bearer fixture"\n')
    for source in (Path(__file__).parent / "routing").glob("*.caddy"):
        s = source.read_text().replace("/data/ha-routing", str(work)).replace("/data/ha-drain", str(work)).replace("/data/ha-relay", str(work))
        s = s.replace("127.0.0.1:19381", address(origin)).replace("127.0.0.1:19382", address(peer_lane))
        if source.name == "origin.caddy":
            s = s.replace("{args[3]}:3000", address(warm.server_port)).replace("{args[3]}:3099", address(warm.server_port))
        if source.name == "origin-handlers.caddy":
            # Keep background health checks out of the fake per-request budget.
            s = s.replace(
                "rewrite /_ha/ready?\n\t\theader_up -*",
                "rewrite /_ha/ready?\n\t\theader_up -*\n"
                "\t\theader_up X-HA-Admission-Health {http.request.header.X-HA-Admission-Health}",
            )
        s = s.replace("/data/ha-public", str(work / "public"))
        (work / source.name).write_text(s)
        if source.name == "ingress.caddy":
            (work / "peer-ingress.caddy").write_text(
                s.replace(str(work / "public"), str(work / "peer-public"))
            )
    # A second set whose peer lane accepts connections and never answers: the
    # path to the other box is black-holed while keepalive connections stay up.
    lost = work / "peer-lost"
    lost.mkdir()
    for source in work.glob("*.caddy"):
        (lost / source.name).write_text(
            source.read_text().replace(str(work), str(lost)).replace(address(peer_lane), address(hang_port))
        )
    lost_ingress = free_port()
    # An origin whose own admission address is answered by something else.
    foreign = work / "foreign"
    foreign.mkdir()
    foreign_origin, stub_port = free_port(), free_port()
    for source in work.glob("*.caddy"):
        (foreign / source.name).write_text(
            source.read_text().replace(str(work), str(foreign)).replace(address(origin), address(stub_port))
        )
    # An origin whose admission connections go bad after their first answer.
    spoiled = work / "spoiled"
    spoiled.mkdir()
    spoiled_origin = free_port()
    spoiled_listener = ThreadingHTTPServer(("127.0.0.1", 0), SpoiledConnections)
    spoiled_listener.daemon_threads = True
    threading.Thread(target=spoiled_listener.serve_forever, daemon=True).start()
    for source in work.glob("*.caddy"):
        (spoiled / source.name).write_text(
            source.read_text().replace(str(work), str(spoiled)).replace(
                address(origin), address(spoiled_listener.server_port),
            )
        )
    config = work / "Caddyfile"
    config.write_text(f"""{{ 
    admin off
    auto_https off
    import {work}/loopback-http1.caddy
}}
http://:{origin} {{
    import {work}/origin.caddy {local_app} {local_app} {local_app} fixture-warm
}}
http://:{foreign_origin} {{
    import {foreign}/origin.caddy {local_app} {local_app} {local_app} fixture-warm
}}
http://:{spoiled_origin} {{
    import {spoiled}/origin.caddy {local_app} {local_app} {local_app} fixture-warm
}}
http://:{stub_port} {{
    bind 127.0.0.1
    @https_admit header X-Vibe-Edge-Request-Id fixture-https-admit
    redir @https_admit https://fixture.example/_ha/admit?test=private 308
    @other_redirect header X-Vibe-Edge-Request-Id fixture-other-redirect
    redir @other_redirect /other 308
    @bare_redirect header X-Vibe-Edge-Request-Id fixture-bare-redirect
    respond @bare_redirect 308
    respond 503
}}
http://:{ingress} {{
    bind 127.0.0.1
    log unbottled_failures
    import {work}/websocket-access.caddy
    import {work}/api-request-access.caddy
    log_append edge_request_id {{http.request.uuid}}
    log_append upstream {{rp.upstream.host}}
    log_append edge_phase {{http.vars.edge_phase}}
    log_append edge_first_failure_status {{http.vars.edge_first_failure_status}}
    log_append edge_replayed {{http.vars.edge_replayed}}
    log_append upstream_readiness {{http.response.header.X-Ha-Readiness}}
    log_append upstream_readiness_detail {{http.response.header.X-Ha-Readiness-Detail}}
    log_append upstream_error_class {{http.response.header.X-Ha-Error-Class}}
    log_append request_content_length {{http.request.header.Content-Length}}
    handle_errors 502 503 504 {{
        log_append edge_error_status {{err.status_code}}
        log_append edge_error_class {{http.vars.edge_error_class}}
        log_append edge_error_id {{http.error.id}}
        log_append edge_error_elapsed_ms {{http.request.duration_ms}}
        import {work}/fresh-admission.caddy
    }}
    handle /_fixture-admission-timeout {{
        route {{
            vars edge_phase local-first-selection
            vars edge_selection_pending 1
            error "timeout awaiting response headers" 504
        }}
    }}
    handle /_fixture-admission-disconnect {{
        route {{
            vars edge_phase peer-first-selection
            vars edge_selection_pending 1
            error "unexpected EOF" 502
        }}
    }}
    handle /api/en-US/fixture-dial-failure {{
        reverse_proxy 127.0.0.1:{closed_port}
    }}
    handle /api/en-US/fixture-reset {{
        reverse_proxy 127.0.0.1:{rst_port}
    }}
    import {work}/ingress.caddy {local_app} 192.0.2.1 s2
}}
http://:{s1_ingress} {{
    bind 127.0.0.1
    handle_errors 502 503 504 {{
        import {work}/fresh-admission.caddy
    }}
    import {work}/ingress.caddy {local_app} 192.0.2.1 s1
}}
http://:{lost_ingress} {{
    bind 127.0.0.1
    handle_errors 502 503 504 {{
        import {lost}/fresh-admission.caddy
    }}
    import {lost}/ingress.caddy {local_app} 192.0.2.1 s1
}}
http://:{peer_ingress} {{
    bind 127.0.0.1
    log
    import {work}/websocket-access.caddy
    log_append edge_phase {{http.vars.edge_phase}}
    import {work}/peer-ingress.caddy {address(peer.server_port)} 127.0.0.1 s1
}}
http://:{peer_lane} {{
    bind 127.0.0.1
    route {{
        @assets path /_next/static/*
        reverse_proxy @assets {address(peer_ingress)} {{
            header_up X-HA-Relay 1
            import {work}/send.caddy
        }}
        reverse_proxy {address(peer.server_port)}
    }}
}}
https://:{h2_ingress} {{
    bind 127.0.0.1
    tls {work}/h2.crt {work}/h2.key
    log
    handle_errors 502 503 504 {{
        log_append edge_error_status {{err.status_code}}
        log_append edge_error_class {{http.vars.edge_error_class}}
        log_append edge_error_elapsed_ms {{http.request.duration_ms}}
        import {work}/unavailable.caddy
    }}
    handle /api/en-US/upstream-rst {{
        reverse_proxy 127.0.0.1:{rst_port}
    }}
    handle /api/en-US/stalled-upload {{
        reverse_proxy {address(origin)}
    }}
    handle /api/en-US/stalled-body {{
        reverse_proxy 127.0.0.1:{hang_port}
    }}
}}
""")
    def request(path, method="GET", data=None, headers=None, port=ingress):
        conn = http.client.HTTPConnection("127.0.0.1", port, timeout=6)
        conn.request(method, path, body=data, headers={"Cookie": "fixture=1", **(headers or {})})
        response = conn.getresponse()
        body = response.read()
        conn.close()
        return response, body

    with (work / "caddy.log").open("w") as log:
        process = subprocess.Popen([caddy, "run", "--config", str(config)], stdout=log, stderr=log,
                                   env={**os.environ, "XDG_CONFIG_HOME":str(work), "XDG_DATA_HOME":str(work)})
        gate = subprocess.Popen([sys.executable, str(Path(__file__).parent / "switchover-gate.py"), str(work)])
        try:
            for _ in range(600):
                if process.poll() is not None:
                    raise RuntimeError((work/"caddy.log").read_text()[:6000])
                try:
                    response, _ = request("/warmup")
                    if response.status == 200 and response.getheader("X-HA-Upstream") == local_app:
                        break
                except OSError:
                    pass
                time.sleep(.05)
            own.calls.clear()
            for method in ("DEBUG", "TRACK"):
                response, _ = request("/Foobar-debug.aspx", method)
                assert response.status == 405 and "GET" in response.getheader("Allow", ""), (method, response.status)
            assert not own.calls and not peer.calls
            print("PASS: the edge refuses a method the app's HTTP parser cannot read instead of reporting a failed origin.")
            def h2_connect():
                ctx = ssl.create_default_context()
                ctx.check_hostname = False
                ctx.verify_mode = ssl.CERT_NONE
                ctx.set_alpn_protocols(["h2"])
                raw = socket.create_connection(("127.0.0.1", h2_ingress), timeout=3)
                raw.setsockopt(socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0))
                tls = ctx.wrap_socket(raw, server_hostname="localhost")
                assert tls.selected_alpn_protocol() == "h2"
                tls.sendall(b"PRI * HTTP/2.0\r\n\r\nSM\r\n\r\n")
                tls.sendall(b"\x00\x00\x00\x04\x00\x00\x00\x00\x00")
                tls.settimeout(0.2)
                try:
                    tls.recv(4096)
                except OSError:
                    pass
                tls.sendall(b"\x00\x00\x00\x04\x01\x00\x00\x00\x00")
                return raw, tls

            def hpack_lit(name, value):
                nb, vb = name.encode(), value.encode()
                return bytes([0x00, len(nb)]) + nb + bytes([len(vb)]) + vb

            def send_h2_post(tls, sid, path, content_length):
                hpack = (
                    b"\x83\x87"
                    + hpack_lit(":path", path)
                    + hpack_lit(":authority", "localhost")
                    + hpack_lit("content-length", str(content_length))
                    + hpack_lit("content-type", "application/json")
                )
                tls.sendall(struct.pack("!I", len(hpack))[1:] + bytes([0x01, 0x04]) + struct.pack("!I", sid) + hpack)

            # The app's answer to an upload that stopped arriving has to reach
            # the browser: an HTTP/1 hop between them would first wait for the
            # rest of the body.
            raw, tls = h2_connect()
            send_h2_post(tls, 1, "/api/en-US/stalled-upload", 100000)
            tls.sendall(struct.pack("!I", 1000)[1:] + bytes([0x00, 0x00]) + struct.pack("!I", 1) + b"z" * 1000)
            deadline = time.monotonic() + 5
            answered = False
            while not answered and time.monotonic() < deadline:
                answered = any(
                    event.get("status") == 408
                    for event in map(json.loads, (work / "caddy.log").read_text().splitlines())
                    if event.get("request", {}).get("uri") == "/api/en-US/stalled-upload"
                    and event.get("request", {}).get("proto") == "HTTP/2.0"
                )
                time.sleep(0.05)
            tls.close()
            raw.close()
            assert answered, "the stalled upload's 408 never reached the HTTP/2 client's hop"
            print("PASS: the answer to a stalled upload passes the HTTP/1 origin hop while the body is still unsent.")

            upgraded_ws = "00000000-0000-4000-8000-000000000001"
            rejected_ws = "00000000-0000-4000-8000-000000000002"
            ws_headers = {
                "Connection": "Upgrade", "Upgrade": "websocket",
                "Sec-WebSocket-Key": "dGhlIHNhbXBsZSBub25jZQ==",
                "Sec-WebSocket-Version": "13",
            }
            response, _ = request(f"/ws?requestId={upgraded_ws}&token=fixture-only", headers=ws_headers)
            assert response.status == 101
            rejected_headers = {**ws_headers, "X-Fixture-WS-Reject": "1"}
            response, _ = request(f"/ws?requestId={rejected_ws}", headers=rejected_headers)
            assert response.status == 401
            response, _ = request("/ws?requestId=invalid-id", headers=rejected_headers)
            assert response.status == 401
            # /ws/events streams through ingress -> select -> attempt -> origin:
            # the first event arrives while the origin still holds the response.
            own.calls.clear()
            event_stream_ws = "00000000-0000-4000-8000-000000000006"
            canceled_event_stream_ws = "00000000-0000-4000-8000-000000000007"
            stream_conn = http.client.HTTPConnection("127.0.0.1", ingress, timeout=4)
            stream_conn.request("GET", f"/ws/events?requestId={event_stream_ws}", headers={"Accept": "text/event-stream", "Cookie": "fixture=1"})
            stream_response = stream_conn.getresponse()
            assert stream_response.status == 200, stream_response.status
            assert stream_response.getheader("Content-Type", "").startswith("text/event-stream")
            assert stream_response.getheader("X-HA-Upstream") == local_app
            assert own.event_stream_started.wait(timeout=3)
            first_lines = [stream_response.readline() for _ in range(5)]
            assert first_lines == [b"event: open\n", b"data: {}\n", b"\n", b"data: one\n", b"\n"], first_lines
            assert not own.event_stream_release.is_set()
            own.event_stream_release.set()
            assert stream_response.read() == b"data: two\n\n"
            stream_conn.close()
            # A browser canceling GET /ws/events before response headers must
            # leave a 499 unbottled_websocket receipt so peer-relayed inner
            # cancellations get public-edge disconnect proof.
            cancel_sock = socket.create_connection(("127.0.0.1", ingress), timeout=3)
            cancel_sock.sendall(
                f"GET /ws/events?requestId={canceled_event_stream_ws}&hold=1 HTTP/1.1\r\n"
                f"Host: 127.0.0.1:{ingress}\r\n"
                "Accept: text/event-stream\r\n\r\n".encode()
            )
            assert own.event_stream_hold_started.wait(timeout=3)
            cancel_sock.close()
            time.sleep(0.35)
            response, _ = request("/ws/events?streamId=fixture-stream-0001", "POST", '["{}"]', headers={"Content-Type": "text/plain;charset=UTF-8"})
            assert response.status == 204 and response.getheader("X-HA-Upstream") == local_app
            assert own.calls == [("GET", "/ws/events"), ("GET", "/ws/events"), ("POST", "/ws/events")], own.calls
            print("PASS: /ws/events streams its first event through ingress, selection, attempt and origin while the origin holds the response; frame POSTs reach the same origin.")
            own.calls.clear()
            peer.calls.clear()
            response, body = request("/checkout?q=12", "POST", "signed-payload")
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app, (response.status, response.getheaders(), body, own.calls, peer.calls)
            assert json.loads(body) == ["POST", "/checkout?q=12", "signed-payload", "fixture=1"]
            assert own.calls == [("POST", "/checkout?q=12")] and not peer.calls
            # A first read remains replayable. Public requests cannot claim
            # the last lane, nor that the other edge relayed them.
            response, _ = request("/checkout?forged-last-lane", headers={"X-Vibe-Edge-Last-Lane": "1", "X-Vibe-Edge-Relayed": "1"})
            assert response.status == 200 and own.last_lane[-1] == ("/checkout?forged-last-lane", None), own.last_lane
            assert own.relayed[-1] == ("/checkout?forged-last-lane", None), own.relayed
            # Once the edge forwards a write, this origin is its only attempt
            # even if both origins admitted traffic before dispatch.
            path = "/api/en-US/checkout?first-write"
            own_count, peer_count = len(own.calls), len(peer.calls)
            response, body = request(
                path, "POST", "signed-once", port=s1_ingress,
                headers={"X-Vibe-Edge-Last-Lane": "0"},
            )
            assert response.status == 200 and json.loads(body)[2] == "signed-once"
            assert own.last_lane[-1] == (path, "1"), own.last_lane
            assert own.calls[own_count:] == [("POST", path)] and len(peer.calls) == peer_count
            for path, error_class, outcome in (
                ("fixture-dial-failure", "upstream-dial", "pre-dispatch"),
                ("fixture-reset", "upstream-connection-break", None),
            ):
                response, _ = request(f"/api/en-US/{path}", "POST", "signed-payload")
                assert response.status == 503
                assert response.getheader("X-HA-Error-Class") == error_class
                assert response.getheader("X-HA-Request-Outcome") == outcome
            preference = work / "prefer-peer.s1"
            preference.touch()
            own.calls.clear()
            peer.calls.clear()
            response, body = request("/api/en-US/checkout?peer-first", "POST", "signed-once", port=s1_ingress)
            # A preference moves reads. The write stays with the database writer.
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app
            assert json.loads(body)[2] == "signed-once"
            assert not peer.calls and own.calls == [("POST", "/api/en-US/checkout?peer-first")]
            relay_headers = {"X-HA-Relay": "1", "Proxy-Authorization": "Bearer fixture"}
            response, _ = request("/_ha/admit", port=peer_ingress, headers={
                **relay_headers, "X-HA-Admission-Selection": "1",
            })
            assert response.status == 200 and response.getheader("X-HA-Shed") is None
            response, _ = request("/_ha/ready", port=peer_ingress, headers=relay_headers)
            assert response.status == 200 and response.getheader("X-HA-Shed") is None
            own.calls.clear()
            peer.calls.clear()
            own.page_status = 503
            response, body = request("/v1/chat/completions", "POST", "signed-once")
            own.page_status = 200
            assert response.status == 200 and json.loads(body)[2] == "signed-once"
            assert peer.calls == [("POST", "/v1/chat/completions")]
            assert not own.calls
            # A write the other edge admitted a moment before this drain marker
            # appeared is served, not answered with a 503 (prod 2026-12-15 01:39).
            drained_marker = work / "s1"
            drained_marker.touch()
            own.calls.clear()
            response, body = request(
                "/api/en-GLOBAL/user/public/signup", "POST", "swap-race", port=peer_ingress,
                headers={"X-HA-Relay": "1", "Proxy-Authorization": "Bearer fixture"},
            )
            drained_marker.unlink()
            assert response.status == 200 and json.loads(body)[2] == "swap-race", (response.status, body, own.calls)
            # The peer edge already chose this origin: nothing is left to
            # retry, so the app is told not to refuse (prod 2026-12-18 04:00).
            assert own.last_lane[-1] == ("/api/en-GLOBAL/user/public/signup", "1"), own.last_lane
            own.calls.clear()
            print("PASS: a user request relayed to a drained peer edge before its marker is served; probes and sockets are still refused.")
            for path in ("/api/en-US/credits", "/robots.txt"):
                response, _ = request(path, port=s1_ingress)
                assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app
            peer.calls.clear()
            own.calls.clear()
            peer.ready = False
            response, body = request("/checkout?peer-unavailable", "POST", "local-once", port=s1_ingress)
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app
            assert json.loads(body)[2] == "local-once"
            assert own.calls == [("POST", "/checkout?peer-unavailable")] and not peer.calls
            assert own.last_lane[-1] == ("/checkout?peer-unavailable", "1"), own.last_lane
            response, body = request("/api/en-US/checkout?writer-unavailable", "POST", "fallback-once")
            assert response.status == 200 and json.loads(body)[2] == "fallback-once"
            assert own.last_lane[-1] == ("/api/en-US/checkout?writer-unavailable", "1"), own.last_lane
            peer.ready = True
            # The preferred peer ran a read and failed: the replay on this
            # origin is the last attempt, so the app must not refuse it.
            time.sleep(2.2)
            peer.page_status = 503
            own.calls.clear()
            peer.calls.clear()
            response, _ = request("/story?peer-first-failed", port=s1_ingress)
            peer.page_status = 200
            assert response.status == 200 and response.getheader("X-HA-Retry-Status") == "503", response.status
            assert peer.calls == [("GET", "/story?peer-first-failed")] and own.calls == [("GET", "/story?peer-first-failed")]
            assert own.last_lane[-1] == ("/story?peer-first-failed", "1"), own.last_lane
            own.calls.clear()
            peer.calls.clear()
            preference.rename(work / "disabled-prefer-peer.s1")
            # Caddy shares upstream health across the two route fixtures.
            time.sleep(2.2)
            own.calls.clear()
            response, _ = request("/peer-preference-disabled", port=s1_ingress)
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app
            assert own.last_lane[-1] == ("/peer-preference-disabled", None), own.last_lane
            own.calls.clear()
            print("PASS: both edges prefer the writer for writes, the standby falls back once if the writer refuses, and peer preference still steers reads.")
            own.calls.clear()
            peer.calls.clear()
            shed_writer = work / "shed.s1"
            shed_writer.touch()
            relay_headers = {"X-HA-Relay": "1", "Proxy-Authorization": "Bearer fixture"}
            response, _ = request(
                "/_ha/admit", port=peer_ingress, headers={
                    **relay_headers, "X-HA-Admission-Selection": "1",
                },
            )
            assert response.status == 200 and response.getheader("X-HA-Shed") == "host-cpu-steal"
            response, _ = request("/_ha/admit", port=peer_ingress, headers=relay_headers)
            assert response.status == 200 and response.getheader("X-HA-Shed") is None
            response, _ = request("/_ha/ready", port=peer_ingress, headers=relay_headers)
            assert response.status == 200 and response.getheader("X-HA-Shed") == "host-cpu-steal"
            response, body = request("/api/en-US/checkout", "POST", "once", port=s1_ingress)
            assert response.status == 200 and json.loads(body)[2] == "once"
            assert peer.calls == [("POST", "/api/en-US/checkout")] and not own.calls
            peer.calls.clear()
            peer.ready = False
            response, body = request("/api/en-US/checkout", "POST", "fallback-once", port=s1_ingress)
            assert response.status == 200 and json.loads(body)[2] == "fallback-once"
            assert own.calls == [("POST", "/api/en-US/checkout")] and not peer.calls
            own.calls.clear()
            peer.ready = True
            shed_writer.unlink()
            peer.shedding = True
            response, body = request("/v1/chat/completions", "POST", "once")
            assert response.status == 200 and json.loads(body)[2] == "once"
            assert own.calls == [("POST", "/v1/chat/completions")] and not peer.calls
            own.calls.clear()
            own.ready = False
            own.reason = "v1-readiness-companion-unreachable"
            response, body = request("/v1/chat/completions", "POST", "fallback-once")
            assert response.status == 200 and json.loads(body)[2] == "fallback-once"
            assert peer.calls == [("POST", "/v1/chat/completions")] and not own.calls
            peer.calls.clear()
            response, body = request("/_fixture-admission-disconnect", "POST", "fresh-fallback-once")
            assert response.status == 200 and json.loads(body)[2] == "fresh-fallback-once"
            assert peer.calls == [("POST", "/_fixture-admission-disconnect")] and not own.calls
            own.ready = True
            own.reason = "v1-db-unavailable"
            peer.shedding = False
            peer.calls.clear()
            print("PASS: both edges route away from a shed writer while a healthy origin exists and dispatch writes once.")
            # Soft drain: only NEW AI runs start on the peer; every other
            # request (including reads of the same path) stays local.
            ai_drain = work / "ai-drain.s1"
            ai_drain.touch()
            own.calls.clear()
            peer.calls.clear()
            for path in ("/api/en-US/vibe/agent/ai-stream/stream", "/api/de-DE/vibe/agent/ai-stream/run"):
                response, body = request(path, "POST", "run-once", port=s1_ingress)
                assert response.status == 200 and response.getheader("X-HA-Upstream") == "peer", (path, response.status, response.getheaders(), body, own.calls, peer.calls)
                assert json.loads(body)[2] == "run-once"
            assert not own.calls and peer.calls == [
                ("POST", "/api/en-US/vibe/agent/ai-stream/stream"),
                ("POST", "/api/de-DE/vibe/agent/ai-stream/run"),
            ], (own.calls, peer.calls)
            peer.calls.clear()
            for path, method in (
                ("/checkout?soft-drain", "POST"),
                ("/api/en-US/vibe/agent/ai-stream/stream", "GET"),
                ("/api/en-US/vibe/agent/ai-stream/stream-extra", "POST"),
                ("/story?soft-drain", "GET"),
            ):
                response, _ = request(path, method, "x" if method == "POST" else None, port=s1_ingress)
                assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app, (path, method)
            assert not peer.calls, peer.calls
            probe_headers = {
                "X-HA-Relay": "1",
                "Proxy-Authorization": "Bearer fixture",
                "X-HA-Admission-Selection": "1",
                "X-HA-AI-Start": "1",
            }
            response, _ = request("/_ha/admit", port=peer_ingress, headers=probe_headers)
            assert response.status == 200 and response.getheader("X-HA-Shed") == "soft-ai-drain"
            response, _ = request("/_ha/admit", port=s1_ingress, headers={
                "X-HA-Admission-Selection": "1", "X-HA-AI-Start": "1",
            })
            assert response.getheader("X-HA-Shed") is None
            # S2 normally sends writes to S1, including writes received at S2 itself.
            peer.soft_draining = True
            own.calls.clear()
            path = "/api/en-US/vibe/agent/ai-stream/stream"
            response, body = request(path, "POST", "receiver-once")
            assert response.status == 200 and json.loads(body)[2] == "receiver-once"
            assert own.calls == [("POST", path)] and not peer.calls
            own.calls.clear()
            response, _ = request("/api/en-US/checkout", "POST", "writer-once")
            assert response.status == 200 and peer.calls == [("POST", "/api/en-US/checkout")] and not own.calls
            peer.calls.clear()
            own.ready = False
            response, body = request(path, "POST", "fallback-once")
            assert response.status == 200 and json.loads(body)[2] == "fallback-once"
            assert peer.calls == [("POST", path)] and not own.calls
            own.ready = True
            peer.soft_draining = False
            peer.calls.clear()
            # (Local fallback when the peer refuses is the same select.caddy
            # import the peer preference above covers.)
            ai_drain.unlink()
            own.calls.clear()
            peer.calls.clear()
            response, _ = request("/api/en-US/vibe/agent/ai-stream/stream", "POST", "x", port=s1_ingress)
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app and not peer.calls
            own.calls.clear()
            print("PASS: soft drain starts new AI runs on the peer once, keeps every other request local, and lifts without reload.")
            own.ready, own.failure_status, own.reason = False, 503, "v1-renderer-not-listening"
            own.calls.clear()
            response, body = request("/checkout?renderer-starting", "POST", "signed-once")
            assert response.status == 200 and json.loads(body) == ["POST", "/checkout?renderer-starting", "signed-once", "fixture=1"]
            assert not own.calls and peer.calls == [("POST", "/checkout?renderer-starting")], (own.calls, peer.calls)
            # Dispatched to the other origin after this one refused admission.
            assert peer.last_lane[-1] == ("/checkout?renderer-starting", "1"), peer.last_lane
            peer.calls.clear()
            own.reason = "v1-renderer-cpu-steal"
            response, _ = request("/_ha/admit", port=origin)
            assert response.status == 503 and response.getheader("X-HA-Readiness") == "v1-renderer-cpu-steal"
            assert response.getheader("X-HA-Readiness-Detail") == "renderer-deadline-cpu-steal-63pct-850ms"
            # A forged relay marker from the public side is stripped.
            response, body = request("/checkout?cpu-steal", "POST", "signed-once", headers={"X-HA-Relayed-Data": "1"})
            assert response.status == 200 and json.loads(body) == ["POST", "/checkout?cpu-steal", "signed-once", "fixture=1"]
            assert not own.calls and peer.calls == [("POST", "/checkout?cpu-steal")]
            # A drained or unready peer cannot take the request: the stalled
            # origin admits it instead of answering 503. The peer's own check
            # never asks back.
            response, body = request("/_ha/admit", port=origin, headers={"X-HA-Steal-Check": "1"})
            assert response.status == 503 and response.getheader("X-HA-Readiness") == "v1-renderer-cpu-steal"
            assert body == b""
            # A user request the peer edge relayed here is admitted, not bounced.
            response, _ = request("/_ha/admit", port=origin, headers={"X-HA-Relayed-Data": "1"})
            assert response.status == 200 and response.getheader("X-HA-Readiness") == "v1-renderer-cpu-steal-relayed"
            peer.calls.clear()
            own.calls.clear()
            response, body = request("/checkout?relayed-under-steal", "POST", "relayed-once", port=origin, headers={"X-HA-Relayed-Data": "1"})
            assert response.status == 200 and json.loads(body)[2] == "relayed-once", (response.status, body)
            assert own.calls == [("POST", "/checkout?relayed-under-steal")] and not peer.calls
            # The app counts it for the edge the visitor reached.
            assert own.relayed[-1] == ("/checkout?relayed-under-steal", "1"), own.relayed
            # Selection passed but a new CPU-steal sample landed before the
            # chosen origin's second check. A dispatched write cannot move.
            response, body = request(
                "/checkout?final-write-under-steal", "POST", "local-once",
                port=origin, headers={"X-Vibe-Edge-Last-Lane": "1"},
            )
            assert response.status == 200 and json.loads(body)[2] == "local-once", (response.status, body)
            assert own.calls[-1] == ("POST", "/checkout?final-write-under-steal") and not peer.calls
            own.reason = "v1-db-unavailable"
            response, _ = request(
                "/checkout?final-write-without-writer", "POST", "must-not-run",
                port=origin, headers={"X-Vibe-Edge-Last-Lane": "1"},
            )
            assert response.status == 503 and response.getheader("X-HA-Readiness") == "v1-db-unavailable"
            assert own.calls[-1] == ("POST", "/checkout?final-write-under-steal") and not peer.calls
            own.reason = "v1-renderer-cpu-steal"
            peer.ready = False
            response, _ = request("/_ha/admit", port=origin)
            assert response.status == 200 and response.getheader("X-HA-Readiness") == "v1-renderer-cpu-steal-peer-closed"
            time.sleep(2.2)
            peer.calls.clear()
            own.calls.clear()
            response, body = request("/checkout?cpu-steal-peer-drained", "POST", "local-once")
            assert response.status == 200 and json.loads(body)[2] == "local-once", (response.status, body)
            assert own.calls == [("POST", "/checkout?cpu-steal-peer-drained")] and not peer.calls
            peer.ready = True
            own.ready = True
            peer.calls.clear()
            # Allow the active health check to clear the deliberate rejection.
            time.sleep(2.2)
            # The two readiness samples overlap: the local origin's nested
            # peer check still sees 200, but both selectors see CPU-steal 503s.
            own.ready = peer.ready = False
            own.reason = peer.reason = "v1-renderer-cpu-steal"
            peer.steal_check_ready = True
            time.sleep(2.2)
            peer.steal_check_ready = False
            own.reason = peer.reason = "v1-db-unavailable"
            own.calls.clear()
            peer.calls.clear()
            own.probes.clear()
            peer.probes.clear()
            badge_route = "/images/badges/example-light.svg"
            badge_file = work / "public" / badge_route.lstrip("/")
            badge_file.parent.mkdir(parents=True, exist_ok=True)
            badge_file.write_bytes(b'<svg xmlns="http://www.w3.org/2000/svg"/>')
            icon_route = "/images/site-icon-white.png"
            icon_file = work / "public" / icon_route.lstrip("/")
            icon_file.write_bytes(b"\x89PNG\r\n\x1a\n")
            response, body = request(badge_route)
            assert response.status == 200 and body == badge_file.read_bytes()
            assert response.getheader("Content-Type") == "image/svg+xml"
            assert response.getheader("Cache-Control") == "public, max-age=0, must-revalidate"
            response, body = request(badge_route, "HEAD")
            assert response.status == 200 and not body
            response, body = request(icon_route + "?dpl=0123456789abcdef0123456789abcdef01234567")
            assert response.status == 200 and body == icon_file.read_bytes()
            assert response.getheader("Content-Type") == "image/png"
            assert response.getheader("Cache-Control") == "public, max-age=0, must-revalidate"
            assert not own.calls and not peer.calls
            spec_probes = (
                "/v2/api.yaml", "/v1/oas.yaml", "/en-GLOBAL/v2/oas.yaml",
                "/v2/openapi", "/v2/spec.yaml", "/v2/swagger", "/v2/api-docs",
            )
            for port in (s1_ingress, ingress):
                for path in spec_probes:
                    response, _ = request(path, port=port)
                    assert response.status == 404, (path, response.status)
                response, body = request("/v2/spec.yaml", "HEAD", port=port)
                assert response.status == 404 and not body
            assert not own.calls and not peer.calls
            refused, _ = request("/api/en-US/cooldown", "POST", "database-closed")
            assert refused.status == 503 and not own.calls and not peer.calls, (
                refused.status, refused.getheaders(), own.calls, peer.calls,
            )
            peer.ready = True
            for path in ("/en-GLOBAL/docs/api", "/v1/models"):
                response, body = request(path)
                assert response.status == 200 and json.loads(body)[1] == path
            peer.calls.clear()
            response, _ = request("/en-US/cooldown")
            assert response.status == 200 and response.getheader("X-HA-Upstream") == "peer", (
                response.status, response.getheaders(), own.calls, peer.calls,
            )
            # The peer is ready, yet the scheduled check still excludes it.
            peer.scheduled_check_refused = True
            time.sleep(2.2)
            response, body = request("/api/en-US/cooldown", "POST", "signed-once", headers={
                "Authorization": "Bearer fixture-user",
            })
            assert response.status == 200 and json.loads(body) == [
                "POST", "/api/en-US/cooldown", "signed-once", "fixture=1",
            ], (response.status, body, own.calls, peer.calls)
            assert not own.calls and peer.calls == [("GET", "/en-US/cooldown"), ("POST", "/api/en-US/cooldown")]
            peer.scheduled_check_refused = False
            peer.ready = False
            own.ready = True
            preference.touch()
            response, body = request("/api/en-US/cooldown", "POST", "local-once", port=s1_ingress)
            assert response.status == 200 and json.loads(body)[2] == "local-once"
            assert own.calls == [("POST", "/api/en-US/cooldown")]
            own.page_status = 503
            response, body = request("/api/en-US/cooldown", "POST", "do-not-replay", port=s1_ingress)
            assert response.status == 503 and json.loads(body)[2] == "do-not-replay"
            assert own.calls == [("POST", "/api/en-US/cooldown")] * 2
            assert peer.calls == [("GET", "/en-US/cooldown"), ("POST", "/api/en-US/cooldown")]
            assert refused.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            assert refused.getheader("X-HA-Readiness") == "v1-db-unavailable"
            assert refused.getheader("X-HA-Readiness-Detail") == "db-connect-ETIMEDOUT"
            assert own.probes and peer.probes and all(
                method in ("HEAD", "GET") and length in (None, "0") and cookie is None and auth is None
                for method, length, cookie, auth in own.probes + peer.probes
            )
            assert any(method == "HEAD" for method, *_ in own.probes)
            own.page_status = 200
            preference.rename(work / "disabled-prefer-peer.s1")
            peer.ready = True
            time.sleep(2.2)
            assert any(
                '"edge_selection_rechecked":"true"' in line
                and '"/api/en-US/cooldown"' in line and '"status":200' in line
                for line in (work / "caddy.log").read_text().splitlines()
            ), "write must pass fresh admission while both cached upstreams are unavailable"
            print("PASS: after simultaneous CPU-steal refusals, both preferences recheck readiness before dispatching a write once.")
            # Prod 2026-12-26 23:28: selection admitted S1, its dispatch
            # admission refused, and 84 writes got a 503 while S2 was ready.
            peer.dispatch_edge_ids.clear()
            for refusing, taking, port in ((own, peer, s1_ingress), (peer, own, ingress)):
                for payload in ("", "once", "x" * 3_000_000):
                    own.ready = peer.ready = True
                    time.sleep(2.2)
                    own.calls.clear()
                    peer.calls.clear()
                    # The selector's probe is admitted, every later one is not.
                    refusing.admit_budget = 1
                    refusing.dispatch_refused = True
                    response, body = request("/api/en-US/moved-write", "POST", payload, port=port)
                    refusing.admit_budget = None
                    refusing.dispatch_refused = False
                    assert response.status == 200 and json.loads(body)[2] == payload, (response.status, body[:200])
                    assert not refusing.calls and taking.calls == [("POST", "/api/en-US/moved-write")]
            moved = [json.loads(line) for line in (work / "caddy.log").read_text().splitlines()
                     if '"/api/en-US/moved-write"' in line and '"edge_dispatch_refused_by"' in line]
            assert moved and all(
                event["status"] == 200 and event["edge_dispatch_readiness"] == "v1-db-unavailable" for event in moved
            ), moved
            assert {event["edge_ingress_request_id"] for event in moved} <= peer.dispatch_edge_ids, moved
            peer.dispatch_status = 502
            own.calls.clear()
            peer.calls.clear()
            response, body = request("/api/en-US/dispatch-relay-failed", "POST", "untouched")
            peer.dispatch_status = None
            assert response.status == 200 and json.loads(body)[2] == "untouched"
            assert not peer.calls and own.calls == [("POST", "/api/en-US/dispatch-relay-failed")]
            # Both refuse: nobody runs it, the browser may retry, the reason is named.
            time.sleep(2.2)
            own.calls.clear()
            peer.calls.clear()
            own.admit_budget = 1
            peer.dispatch_refused = True
            response, _ = request("/api/en-US/moved-write", "POST", "never-sent", port=s1_ingress)
            assert own.admit_budget == -1, (own.admit_budget, response.status, response.getheaders())
            own.admit_budget = None
            peer.dispatch_refused = False
            assert response.status == 503 and response.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            assert response.getheader("X-HA-Readiness") == "v1-db-unavailable", response.getheaders()
            assert not own.calls and not peer.calls
            response, _ = request("/api/en-US/foreign", "POST", "never-sent", port=foreign_origin)
            assert response.status == 503 and not own.calls
            assert [response.getheader(name) for name in (
                "X-HA-Request-Outcome", "X-HA-Readiness", "X-HA-Readiness-Detail",
            )] == ["pre-dispatch", "v1-admission-unnamed", "foreign-listener-status-503"], response.getheaders()
            for fixture, detail in (
                ("fixture-https-admit", "foreign-listener-status-308-https-admit"),
                ("fixture-other-redirect", "foreign-listener-status-308-other-location"),
                ("fixture-bare-redirect", "foreign-listener-status-308"),
            ):
                response, _ = request(
                    "/api/en-US/foreign", "POST", "never-sent",
                    headers={"X-Vibe-Edge-Request-Id": fixture}, port=foreign_origin,
                )
                assert response.status == 503 and not own.calls
                assert response.getheader("X-HA-Readiness-Detail") == detail, response.getheaders()
                assert response.getheader("Location") is None
            for attempt in range(4):
                own.calls.clear()
                response, body = request("/api/en-US/spoiled", "POST", "sent-once", port=spoiled_origin)
                assert response.status == 200 and json.loads(body)[2] == "sent-once", (attempt, response.getheaders())
                assert own.calls == [("POST", "/api/en-US/spoiled")], (attempt, own.calls)
            # The check and its proof belong to the edges, not to visitors.
            checks = peer.dispatch_checks
            response, _ = request("/_ha/dispatch")
            assert response.status == 404 and peer.dispatch_checks == checks
            time.sleep(2.2)
            own.calls.clear()
            peer.calls.clear()
            print("PASS: a write its first origin refuses before dispatch reaches the other origin once; every refusal is named.")
            own.ready = False
            own.calls.clear()
            peer.calls.clear()
            response, body = request("/_fixture-admission-timeout", "POST", "send-once")
            assert response.status == 200 and json.loads(body)[2] == "send-once", (response.status, body)
            assert not own.calls and peer.calls == [("POST", "/_fixture-admission-timeout")]
            peer.ready = False
            peer.calls.clear()
            response, _ = request("/_fixture-admission-timeout", "POST", "never-send")
            assert response.status == 503 and response.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            assert not own.calls and not peer.calls
            own.ready = True
            response, body = request("/_fixture-admission-disconnect", "POST", "send-once")
            assert response.status == 200 and json.loads(body)[2] == "send-once", (response.status, body)
            assert not peer.calls and own.calls == [("POST", "/_fixture-admission-disconnect")]
            own.ready = False
            peer.ready = True
            own.calls.clear()
            peer.calls.clear()
            for status, reason, disconnected in [
                (404, None, False), (503, None, False),
                (503, "v1-renderer-unavailable", False), (503, "v1-unknown", False),
                (503, None, True),
            ]:
                own.ready, own.failure_status, own.reason, own.probe_disconnect = False, status, reason, disconnected
                own.calls.clear()
                response, body = request("/checkout?fallback", "POST", "once")
                assert response.status == 200 and json.loads(body) == ["POST", "/checkout?fallback", "once", "fixture=1"], (status, reason, response.status, body)
                assert own.calls == [("POST", "/checkout?fallback")] and not peer.calls
            own.ready, own.failure_status, own.reason, own.probe_disconnect = True, 503, "v1-db-unavailable", False
            own.probe_delay = 1.2
            own.calls.clear()
            response, body = request("/checkout?deadline", "POST", "once")
            assert response.status == 200 and json.loads(body)[2] == "once"
            assert own.calls == [("POST", "/checkout?deadline")] and not peer.calls
            own.probe_delay = 0
            # Rolling deploy: the only serving origin fails one GET while the
            # peer is drained (pre-dispatch 503). The edge tries the serving
            # origin once more instead of answering the drained peer's 503.
            own.calls.clear()
            peer.calls.clear()
            own.page_failures, peer.page_status, peer.pre_dispatch = 1, 503, True
            response, body = request("/story?peer-drained")
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app, (response.status, body)
            assert own.calls == [("GET", "/story?peer-drained")] * 2 and peer.calls == [("GET", "/story?peer-drained")]
            # Only the retry after the drained peer refused is the last lane.
            assert own.last_lane[-2:] == [("/story?peer-drained", None), ("/story?peer-drained", "1")], own.last_lane
            own.capacity_retry_after = "5"
            own.page_failures = 1
            own.calls.clear()
            peer.calls.clear()
            response, body = request("/story?capacity-peer-drained")
            assert response.status == 503 and response.getheader("Retry-After") == "5", (response.status, response.getheaders(), body)
            assert response.getheader("X-HA-Readiness") == "v1-anonymous-render-capacity", response.getheaders()
            assert response.getheader("X-HA-Readiness-Detail") == "renderer-capacity-network", response.getheaders()
            assert response.getheader("X-HA-Request-Outcome") is None, response.getheaders()
            assert own.calls == peer.calls == [("GET", "/story?capacity-peer-drained")]
            own.page_failures = 1
            own.calls.clear()
            peer.calls.clear()
            peer.page_status, peer.pre_dispatch = 200, False
            response, body = request("/story?capacity-peer-ready")
            assert response.status == 200 and response.getheader("X-HA-Upstream") == "peer", (response.status, body)
            assert response.getheader("X-HA-Readiness") is None, response.getheaders()
            assert own.calls == peer.calls == [("GET", "/story?capacity-peer-ready")]
            own.capacity_retry_after = None
            print("PASS: a ready peer serves after a capacity refusal. A drained peer preserves its cause and Retry-After without requiring another render.")
            # A peer that ran the request and failed is not retried locally.
            peer.page_status = 503
            own.calls.clear()
            peer.calls.clear()
            own.page_failures = 1
            response, body = request("/story?peer-failed")
            assert response.status == 503 and own.calls == [("GET", "/story?peer-failed")], (response.status, own.calls)
            peer.page_status = 200
            peer.calls.clear()
            own.page_status = 503
            response, body = request("/story")
            assert response.status == 200 and response.getheader("X-HA-Retry-Status") == "503"
            assert response.getheader("X-HA-Upstream") == "peer" and peer.calls == [("GET", "/story")]
            response, body = request("/checkout", "POST", "do-not-repeat")
            assert response.status == 503 and json.loads(body)[2] == "do-not-repeat"
            assert len(peer.calls) == 1
            # A read whose fields travel in a form body is replayed like a GET,
            # with the same body; braces in it are text, not placeholders.
            read_path = "/api/en-US/users/list"
            read_body = "search=%C3%A9+{http.request.host}&page=1"
            read_headers = {
                "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8",
                "X-Http-Method-Override": "GET",
            }
            own_count, peer_count = len(own.calls), len(peer.calls)
            response, body = request(read_path, "POST", read_body, headers=read_headers, port=s1_ingress)
            assert response.status == 200 and response.getheader("X-HA-Retry-Status") == "503", (response.status, response.getheaders())
            assert response.getheader("X-HA-Upstream") == "peer" and json.loads(body)[2] == read_body, body
            assert own.calls[own_count:] == [("POST", read_path)] and peer.calls[peer_count:] == [("POST", read_path)]
            assert own.last_lane[-1] == (read_path, None), own.last_lane
            # Both lanes: the peer refuses before dispatch, this origin is asked
            # once more and gets the body a third time.
            peer.page_status = 503
            peer.pre_dispatch = True
            own.page_status = 200
            own.page_failures = 1
            response, body = request(read_path, "POST", read_body, headers=read_headers, port=s1_ingress)
            peer.page_status = 200
            peer.pre_dispatch = False
            own.page_status = 503
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app, response.status
            assert json.loads(body)[2] == read_body, body
            # Anything that is not exactly such a read stays a write: another
            # content type, no mark, a path outside the API, a large body.
            for path, sent, headers in (
                (read_path, "{}", {**read_headers, "Content-Type": "application/json"}),
                (read_path, read_body, {"Content-Type": read_headers["Content-Type"]}),
                ("/checkout", read_body, read_headers),
                (read_path, "search=" + "a" * 10_000, read_headers),
            ):
                peer_count = len(peer.calls)
                response, body = request(path, "POST", sent, headers=headers, port=s1_ingress)
                assert response.status == 503 and json.loads(body)[2] == sent, (response.status, path)
                assert len(peer.calls) == peer_count, (path, peer.calls)
            # Reads stay on the edge that got them; writes prefer the writer.
            own.page_status = 200
            own_count, peer_count = len(own.calls), len(peer.calls)
            response, _ = request(read_path, "POST", read_body, headers=read_headers)
            assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app
            assert len(own.calls) == own_count + 1 and len(peer.calls) == peer_count
            own.page_status = 503
            peer.calls[:] = [("GET", "/story")]
            print("PASS: a read sent in a form body is replayed on the other origin with its body; every other POST is delivered once.")
            lead_failure_path = "/api/en-GLOBAL/analytics/web-vitals"
            peer.ready = False
            response, _ = request(lead_failure_path, "POST", "do-not-repeat")
            peer.ready = True
            assert response.status == 503
            assert response.getheader("X-HA-Lead-Failure") == "lookup:checkout"
            assert own.calls[-1] == ("POST", lead_failure_path) and len(peer.calls) == 1
            shed_marker = work / "shed.s2"  # the default ingress is the s2 edge
            response, _ = request("/_ha/ready")
            assert response.status == 200 and response.getheader("X-HA-Shed") is None, response.getheaders()
            shed_marker.write_text("")
            response, _ = request("/_ha/ready")
            assert response.status == 200 and response.getheader("X-HA-Shed") == "host-cpu-steal", response.getheaders()
            response, _ = request("/robots.txt")
            assert response.getheader("X-HA-Shed") is None, response.getheaders()
            shed_marker.unlink()
            print("PASS: the steal-shed marker adds X-HA-Shed to readiness only, status unchanged.")
            own.page_status = 200
            for marker in ("shed.s1", "prefer-peer.s1"):
                preference = lost / marker
                preference.touch()
                for method, body in (("GET", None), ("POST", "send-once")):
                    own.calls.clear()
                    path = f"/api/en-US/peer-lost?{marker}"
                    response, answer = request(path, method, body, port=lost_ingress)
                    assert response.status == 200 and response.getheader("X-HA-Upstream") == local_app, (
                        marker, method, response.status, response.getheaders(), answer)
                    assert own.calls == [(method, path)], (marker, method, own.calls)
                own.ready = False
                own.calls.clear()
                response, _ = request(f"/api/en-US/peer-lost?{marker}", "POST", "never-send", port=lost_ingress)
                assert response.status in (502, 503, 504) and not own.calls, (marker, response.status, own.calls)
                own.ready = True
                preference.rename(lost / f"done-{marker}")
                time.sleep(2.2)
            own.page_status = 503
            print("PASS: a peer lane that never answers does not take a ready local origin down with it. Writes are dispatched once.")
            own.ready = False
            response, _ = request("/_ha/ready")
            assert response.status == 503 and response.getheader("X-HA-Upstream") == local_app
            assert response.getheader("X-HA-Readiness-Sample-At") == "2026-12-27T17:20:01.892Z"
            own.probe_delay = 1.25
            response, _ = request("/_ha/ready")
            assert response.status == 503, response.getheaders()
            assert response.getheader("X-HA-Readiness") == "v1-readiness-companion-unreachable", response.getheaders()
            assert response.getheader("X-HA-Error-Class") == "upstream-timeout", response.getheaders()
            own.probe_delay = 0
            own.calls.clear()
            response, body = request("/api/en-US/stream", "POST", "never-dispatched", port=origin)
            assert response.status == 503 and response.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            assert response.getheader("X-HA-Readiness") == "v1-db-unavailable" and not own.calls
            assert response.getheader("X-HA-Readiness-Detail") == "db-connect-ETIMEDOUT"
            assert json.loads(body)["errorType"]["errorCode"] == 503
            response, body = request("/checkout", "POST", "new-write")
            assert response.status == 200 and json.loads(body) == ["POST", "/checkout", "new-write", "fixture=1"]
            own.ready = True
            own.page_status = 200
            for attempt in range(25):
                response, _ = request("/wait-for-local")
                if response.getheader("X-HA-Upstream") == local_app:
                    break
                time.sleep(.1)
            assert response.getheader("X-HA-Upstream") == local_app
            forged_edge_id = "55555555-5555-4555-8555-555555555555"
            try:
                response, body = request(
                    "/fixture-incomplete-response",
                    headers={"X-Vibe-Edge-Request-Id": forged_edge_id},
                )
            except http.client.IncompleteRead:
                pass
            else:
                raise AssertionError((response.status, body[:100]))
            assert own.incomplete_edge_id not in (None, forged_edge_id)
            # The admission check names the request it ran for.
            assert own.incomplete_edge_id in own.probe_edge_ids | peer.probe_edge_ids
            with concurrent.futures.ThreadPoolExecutor() as pool:
                peer.ready = False
                running = pool.submit(request, "/api/en-US/open-stream", "POST", "original")
                assert own.stream_started.wait(timeout=3)
                peer.ready = True
                time.sleep(2.2)
                (work / "s2").touch()
                response, _ = request("/cached-dns")
                assert response.getheader("X-HA-Upstream") == "peer"
                own.calls.clear()
                response, _ = request("/cached-dns-write", "POST", "signed-once")
                assert response.status == 200 and response.getheader("X-HA-Upstream") == "peer"
                assert not own.calls and peer.calls[-1] == ("POST", "/cached-dns-write")
                own.stream_release.set()
                response, body = running.result()
                assert response.status == 200 and body == b"onetwo"
            (work / "s2").rename(work / "drain-finished")
            marker = work / "switchover.pause"
            marker.touch()
            own.calls.clear()
            peer.calls.clear()
            with concurrent.futures.ThreadPoolExecutor() as pool:
                pending = pool.submit(request, "/checkout?id=cut", "POST", "signed-once")
                time.sleep(.3)
                assert not pending.done() and not own.calls and not peer.calls and not warm.calls
                (work / "use-warm").touch()
                (work / "primary-s2").touch()
                ready, _ = request("/_ha/ready")
                assert ready.status == 200 and ready.getheader("X-HA-App-Instance") == address(warm.server_port)
                marker.rename(work / "pause-ended")
                response, body = pending.result()
            assert response.status == 200 and json.loads(body) == ["POST", "/checkout?id=cut", "signed-once", "fixture=1"], (response.status, body, response.getheaders(), own.calls, peer.calls, warm.calls, (work / "caddy.log").read_text()[-4000:])
            assert response.getheader("X-HA-Upstream") == local_app
            assert warm.calls == [("POST", "/checkout?id=cut")] and not own.calls and not peer.calls
            peer.ready = True
            response, _ = request("/from-cached-s1", port=s1_ingress)
            assert response.status == 200 and peer.calls == [("GET", "/from-cached-s1")]
            peer.calls.clear()
            legal_path = "/en-US/story/terms-of-service"
            doc = work / "public" / (legal_path.lstrip("/") + ".html")
            doc.parent.mkdir(parents=True)
            doc.write_bytes(b"<h1>Released fixture</h1>")
            request_headers = {"Accept": "text/html"}
            response, body = request(legal_path, headers=request_headers)
            assert response.status == 200 and json.loads(body)[1] == legal_path
            warm.ready = False
            response, body = request(legal_path, headers=request_headers)
            assert response.status == 200 and response.getheader("X-HA-Read-Only") == "public-document" and body == doc.read_bytes()
            response, _ = request(legal_path, headers={**request_headers, "RSC": "1"})
            assert response.status == 503 and not response.getheader("X-HA-Read-Only")
            warm.ready = True
            warm.calls.clear()
            gate.terminate()
            gate.wait(timeout=3)
            marker.touch()
            asset_path = "/_next/static/chunks/abcd1234.js"
            asset = work / "public" / asset_path.lstrip("/")
            asset.parent.mkdir(parents=True)
            asset_bytes = b"const releaseAsset = 'cached fixture';\n" * 256
            asset.write_bytes(asset_bytes)
            # The stager writes .gz/.zst sidecars; Caddy serves them (or the
            # plain file) with a Content-Length, never chunked re-encoding.
            asset.with_name(asset.name + ".gz").write_bytes(gzip.compress(asset_bytes, 9, mtime=0))
            has_zstd = shutil.which("zstd") is not None
            if has_zstd:
                subprocess.run(["zstd", "-q", "-f", "-15", str(asset)], check=True)
            for port in (s1_ingress, ingress):
                for accepted, expected in [("zstd, gzip", "zstd" if has_zstd else "gzip"),
                                           ("gzip", "gzip"), ("identity", None)]:
                    response, body = request(asset_path, headers={"Accept-Encoding": accepted}, port=port)
                    assert response.status == 200 and response.getheader("Content-Encoding") == expected, (
                        accepted, response.getheaders())
                    assert response.getheader("Content-Length") == str(len(body)), response.getheaders()
                    assert "immutable" in response.getheader("Cache-Control")
                    assert response.getheader("Access-Control-Allow-Origin") == "*"
                    assert response.getheader("Timing-Allow-Origin") == "*"
                    if expected is None:
                        assert body == asset_bytes
                    else:
                        assert "accept-encoding" in response.getheader("Vary", "").lower()
                        assert 0 < len(body) < len(asset_bytes)
                        if expected == "gzip":
                            assert gzip.decompress(body) == asset_bytes
                        else:
                            assert body.startswith(b"\x28\xb5\x2f\xfd")
            old_release, new_release, unknown_release = ("a" * 40, "b" * 40, "c" * 40)
            # Reproduce an S2-only roll: both edges miss until only S2's
            # local cache is published. S1 then serves S2's exact bytes by relay.
            for port in (ingress, s1_ingress):
                response, _ = request(f"{asset_path}?dpl={new_release}", port=port)
                assert response.status == 404
            for edge, release, content in (
                ("public", old_release, b"old runtime bytes"),
                ("peer-public", new_release, b"new runtime bytes"),
            ):
                released = work / edge / "releases" / release / asset_path.lstrip("/")
                released.parent.mkdir(parents=True, exist_ok=True)
                released.write_bytes(content)
            response, body = request(f"{asset_path}?dpl={old_release}")
            assert response.status == 200 and body == b"old runtime bytes"
            for port in (ingress, s1_ingress):
                response, body = request(f"{asset_path}?dpl={new_release}", port=port)
                assert response.status == 200 and body == b"new runtime bytes"
            response, _ = request(f"{asset_path}?dpl={unknown_release}")
            assert response.status == 404
            response, _ = request(f"{asset_path}?dpl=..%2fprivate")
            assert response.status == 404
            # Builds without a deployment ID request stable URLs (no ?dpl=).
            # During a rolling deploy each edge serves the union of both
            # builds: a chunk only the peer's build has is fetched from the
            # peer edge while the local origin runs the other build (404).
            statuses = (own.page_status, peer.page_status, warm.page_status)
            own.page_status = peer.page_status = warm.page_status = 404
            skew_path = "/_next/static/chunks/app/page-0f1e2d3c4b5a6978.js"
            skew = work / "peer-public" / skew_path.lstrip("/")
            skew.parent.mkdir(parents=True, exist_ok=True)
            skew.write_bytes(b"peer build bytes")
            for port in (ingress, s1_ingress):
                response, body = request(skew_path, port=port)
                assert response.status == 200 and body == b"peer build bytes", (port, response.status, body)
            # Missing on both builds: the browser gets the 404 that triggers
            # the chunk-load reload recovery, never a cached error.
            response, _ = request("/_next/static/chunks/app/page-1f1e2d3c4b5a6978.js")
            assert response.status == 404 and "immutable" not in (response.getheader("Cache-Control") or "")
            own.page_status, peer.page_status, warm.page_status = statuses
            # A drained peer edge answers a relayed miss with 404 without
            # dialing its own app (the deploy may be recreating it, prod
            # 2026-12-18 r1218l); this edge then serves its own app's copy.
            drained_miss = "/_next/static/chunks/app/page-2f1e2d3c4b5a6978.js"
            (work / "s1").touch()
            own.calls.clear()
            peer.calls.clear()
            response, _ = request(drained_miss)
            assert response.status == 200 and response.getheader("X-HA-Upstream") == "own", (
                response.status, response.getheader("X-HA-Upstream"))
            assert ("GET", drained_miss) in own.calls and not peer.calls, (own.calls, peer.calls)
            (work / "s1").rename(work / "peer-asset-drain-finished")
            # Not drained, the peer edge still asks its own app first.
            response, _ = request(drained_miss)
            assert response.status == 200 and response.getheader("X-HA-Upstream") == "peer"
            for server in (own, peer, warm):
                server.calls.clear()
            response, _ = request(asset_path, port=peer_ingress, headers={
                "X-HA-Relay": "1", "Proxy-Authorization": "Bearer invalid",
            })
            assert response.status == 403
            # Previous-release App Router, dynamic, locale and font files come
            # from the edge cache, not the origin (which only has its own build).
            for staged, requested in [
                ("chunks/app/[locale]/(auth)/signup/page-30a0cd9e8840ace5.js",
                 "chunks/app/%5Blocale%5D/(auth)/signup/page-30a0cd9e8840ace5.js"),
                ("chunks/app/[locale]/threads/[...path]/page-e007b32e8ceb0f18.js",
                 "chunks/app/%5Blocale%5D/threads/%5B...path%5D/page-e007b32e8ceb0f18.js"),
                ("chunks/108786.e1fe03db148c379e.js",) * 2,
                ("chunks/locales/PnzglcMe8Q45TzoCU5dNW/500920.js",) * 2,
                ("media/inter-cyrillic-wght-normal.491cbc05.woff2",) * 2,
            ]:
                cached = work / "public" / "_next" / "static" / staged
                cached.parent.mkdir(parents=True, exist_ok=True)
                cached.write_bytes(b"previous release")
                own.calls.clear()
                response, body = request("/_next/static/" + requested)
                assert response.status == 200 and body == b"previous release", (requested, response.status, body)
                assert "immutable" in response.getheader("Cache-Control") and not own.calls and not warm.calls
            # Cached assets come from staged sidecars with a Content-Length,
            # never chunked on-the-fly encoding (a cut transfer must fail).
            sidecar_chunk = work / "public" / "_next" / "static" / "chunks/108786.e1fe03db148c379e.js"
            (sidecar_chunk.parent / (sidecar_chunk.name + ".gz")).write_bytes(
                gzip.compress(b"previous release", mtime=0))
            response, body = request("/_next/static/chunks/108786.e1fe03db148c379e.js",
                                     headers={"Accept-Encoding": "zstd, gzip"})
            assert response.status == 200 and response.getheader("Content-Encoding") == "gzip", response.getheaders()
            assert int(response.getheader("Content-Length")) == len(body) and gzip.decompress(body) == b"previous release"
            response, body = request("/_next/static/chunks/108786.e1fe03db148c379e.js",
                                     headers={"Accept-Encoding": "zstd"})
            assert response.getheader("Content-Encoding") is None and body == b"previous release"
            assert response.getheader("Content-Length") == str(len(b"previous release")), response.getheaders()
            print("PASS: cached assets are served from staged .gz/.zst sidecars or plain, always with a Content-Length.")
            response, _ = request(asset_path, "POST", "write")
            assert response.status == 503 and not own.calls
            response, _ = request("/payment", "POST", "never-dispatched")
            assert response.status == 503 and response.getheader("Retry-After") == "1"
            assert not warm.calls and not own.calls and not peer.calls
            api_request_id = "00000000-0000-4000-8000-000000000004"
            headers = {"X-Request-Id": api_request_id}
            response, _ = request("/api/en-US/trace", "POST", headers=headers)
            assert response.status == 503
            response, _ = request("/trace", "POST", headers=headers)
            assert response.status == 503
            response, _ = request("/api/en-US/trace", "POST", headers={"X-Request-Id": "invalid-id"})
            assert response.status == 503
            api_read_id = "00000000-0000-4000-8000-000000000005"
            response, _ = request("/api/en-US/trace", headers={"X-Request-Id": api_read_id})
            api_read_status = response.status
            assert not warm.calls and not own.calls and not peer.calls
            # Every page without a connection asks this every few seconds.
            for _ in range(20):
                response, _ = request("/ws/events?lp=1&streamId=line-check")
                assert response.status == 503
            peer_drain = work / "s1"
            peer_drain.touch()
            relay = {"X-HA-Relay": "1", "Proxy-Authorization": "Bearer fixture"}
            drained_ws = "00000000-0000-4000-8000-000000000003"
            response, _ = request(
                f"/ws?requestId={drained_ws}", port=peer_ingress,
                headers={**ws_headers, **relay},
            )
            assert response.status == 503
            drained_frame = "00000000-0000-4000-8000-000000000008"
            response, _ = request(
                f"/ws/events?requestId={drained_frame}", "POST", '["{}"]',
                port=peer_ingress, headers=relay,
            )
            assert response.status == 503
            tagged_relay = {**relay, "X-HA-Admission-Health": "1"}
            response, _ = request("/_ha/admit?fixture=health", port=peer_ingress, headers=tagged_relay)
            assert response.status == 204
            response, _ = request("/_ha/admit?fixture=selection", port=peer_ingress, headers=relay)
            assert response.status == 503
            assert response.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            selection_relay = {**relay, "X-HA-Admission-Selection": "1"}
            response, _ = request("/_ha/admit?fixture=tagged-selection", port=peer_ingress, headers=selection_relay)
            assert response.status == 204
            response, _ = request("/_ha/ready?fixture=tagged-ready-selection", port=peer_ingress, headers=selection_relay)
            assert response.status == 204
            response, _ = request("/_ha/ready?fixture=untagged-ready", port=peer_ingress, headers=relay)
            assert response.status == 503 and response.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            response, _ = request("/_ha/admit?fixture=tagged-write", "POST", port=peer_ingress, headers=selection_relay)
            assert response.status == 503 and response.getheader("X-HA-Request-Outcome") == "pre-dispatch"
            response, _ = request("/payment?fixture=other-path", port=peer_ingress, headers=tagged_relay)
            assert response.status == 503
            response, _ = request("/_ha/admit?fixture=forged", port=peer_ingress, headers={
                **tagged_relay, "Proxy-Authorization": "Bearer invalid",
            })
            assert response.status == 403
            peer_drain.rename(work / "peer-drain-finished")
            warm.ready = False
            response, _ = request("/_ha/admit?fixture=readiness-failed", port=peer_ingress, headers=tagged_relay)
            assert response.status == 503
            assert response.getheader("X-HA-Readiness") == "v1-db-unavailable"
            response, _ = request("/_ha/admit?fixture=selection-failed", port=peer_ingress, headers=selection_relay)
            assert response.status == 503
            assert response.getheader("X-HA-Readiness") == "v1-db-unavailable"
            warm.ready = True
            response, body = request("/_ha/admit?fixture=readiness-recovered", port=peer_ingress, headers=tagged_relay)
            assert response.status == 200 and body == b""
            # Abrupt HTTP/2 client disconnect with pending request bodies must
            # not be reported as 502/503 edge failures (reclassified to 499).
            raw, tls = h2_connect()
            for idx in range(12):
                send_h2_post(tls, 1 + idx * 2, "/api/en-US/stalled-body", 1029)
            time.sleep(0.25)
            tls.close()
            raw.close()
            time.sleep(0.25)

            # Abrupt HTTP/1.1 client TCP reset mid-upload produces
            # `readfrom tcp ...: read tcp ...: connection reset by peer`
            # (`client-body-read`), which must also answer 499 (never 503).
            for _ in range(4):
                h1_raw = socket.create_connection(("127.0.0.1", h2_ingress), timeout=5)
                h1_raw.setsockopt(
                    socket.SOL_SOCKET, socket.SO_LINGER, struct.pack("ii", 1, 0)
                )
                h1_ctx = ssl._create_unverified_context()
                h1_ctx.set_alpn_protocols(["http/1.1"])
                h1_tls = h1_ctx.wrap_socket(h1_raw, server_hostname="localhost")
                h1_tls.sendall(
                    b"POST /api/en-US/stalled-h1-body HTTP/1.1\r\n"
                    b"Host: localhost\r\n"
                    b"Content-Type: application/json\r\n"
                    b"Content-Length: 1048576\r\n\r\n"
                    + (b"x" * 16384)
                )
                time.sleep(0.05)
                h1_tls.close()
                h1_raw.close()
            time.sleep(0.25)

            # A real upstream TCP reset mid-upload must still return 503 with
            # edge_error_status 502.
            raw, tls = h2_connect()
            send_h2_post(tls, 1, "/api/en-US/upstream-rst", 1048576)
            chunk = b"y" * 16384
            for _ in range(10):
                try:
                    tls.sendall(struct.pack("!I", len(chunk))[1:] + bytes([0x00, 0x00]) + struct.pack("!I", 1) + chunk)
                    time.sleep(0.02)
                except OSError:
                    break
            tls.settimeout(0.5)
            try:
                tls.recv(4096)
            except OSError:
                pass
            tls.close()
            raw.close()
            time.sleep(0.25)

            events = list(map(json.loads, (work / "caddy.log").read_text().splitlines()))
            access = [
                event for event in events
                if event.get("logger", "").startswith("http.log.access")
            ]
            incomplete = [
                event for event in events
                if event.get("msg") == "aborting with incomplete response"
                and event.get("request", {}).get("uri") == "/fixture-incomplete-response"
            ]
            assert len(incomplete) == 2, incomplete
            trace_ids = {
                tuple(event["request"]["headers"].get("X-Vibe-Edge-Request-Id", []))
                for event in incomplete
            }
            assert len(trace_ids) == 1, trace_ids
            ((ingress_id,),) = trace_ids
            assert ingress_id == own.incomplete_edge_id and len(ingress_id) == 36
            peer_asset_receipts = [
                event for event in access
                if event.get("request", {}).get("uri") == f"{asset_path}?dpl={new_release}"
                and event["status"] == 200 and "edge_ingress_request_id" in event
            ]
            receipts_by_request = collections.Counter(
                event["edge_ingress_request_id"] for event in peer_asset_receipts
            )
            # One local cache hit and one relayed hit with a shared receipt ID.
            assert sorted(receipts_by_request.values()) == [1, 2], peer_asset_receipts
            line_checks = [event for event in events if "line-check" in json.dumps(event)]
            assert not line_checks, line_checks[:2]
            print("PASS: pages asking whether the hub answers leave no log lines while it is down.")
            websocket_access = {
                event["ws_request_id"]: event
                for event in access
                if event["logger"] == "http.log.access.unbottled_websocket"
            }
            assert {
                request_id: (event["status"], event["level"], event["edge_phase"])
                for request_id, event in websocket_access.items()
            } == {
                upgraded_ws: (101, "info", "local-first-selection"),
                rejected_ws: (401, "info", "local-first-selection"),
                event_stream_ws: (200, "info", "local-first-selection"),
                canceled_event_stream_ws: (0, "info", "local-first-selection"),
                drained_ws: (503, "error", "drained-peer-admission"),
                drained_frame: (503, "error", "drained-peer-admission"),
            }, websocket_access
            assert websocket_access[event_stream_ws]["edge_method"] == "GET", websocket_access[event_stream_ws]
            assert websocket_access[drained_frame]["edge_method"] == "POST", websocket_access[drained_frame]
            assert websocket_access[drained_frame]["edge_request_outcome"] == "pre-dispatch", websocket_access[drained_frame]
            for event in websocket_access.values():
                assert not {"request", "resp_headers", "user_id", "upstream"} & event.keys(), event
                assert "fixture-only" not in json.dumps(event), event
                assert event["ws_http_protocol"] == "HTTP/1.1", event
                assert 0 < int(event["ws_transport_peer_port"]) <= 65535, event
                assert "ws_connect" not in event, event
            api_access = [
                (event["api_request_id"], event["status"], event["level"])
                for event in access
                if event.get("api_request_id") == api_request_id
                and event["logger"] == "http.log.access.unbottled_failures"
            ]
            assert api_access == [(api_request_id, 503, "error")], api_access
            assert any(
                event.get("status") == 503
                and event.get("request", {}).get("uri") == lead_failure_path
                and event.get("upstream_lead_failure") == "lookup:checkout"
                for event in access
            ), access
            # Every traced API write also lands in its own redacted log, so a
            # write that lost its response still leaves edge evidence.
            api_writes = [
                event for event in access
                if event["logger"] == "http.log.access.unbottled_api_write"
            ]
            assert [
                (event.get("api_request_id"), event["status"], event.get("api_method"), event.get("api_path"))
                for event in api_writes
            ] == [(api_request_id, 503, "POST", "/api/en-US/trace")], api_writes
            for event in api_writes:
                assert not {"request", "resp_headers", "user_id", "upstream"} & event.keys(), event
                assert "bytes_read" in event and "duration" in event, event
            # Traced API reads get their own redacted receipt, so an inner hop's
            # broken writer can be matched to the public hop that ended cleanly.
            api_reads = [
                event for event in access
                if event["logger"] == "http.log.access.unbottled_api_read"
            ]
            assert [
                (event.get("api_request_id"), event["status"], event.get("api_method"))
                for event in api_reads
            ] == [(api_read_id, api_read_status, "GET")], api_reads
            for event in api_reads:
                assert not {"request", "resp_headers", "user_id", "upstream"} & event.keys(), event
                assert event.get("edge_ingress_request_id"), event
            # Every other read leaves the edge's ids and status, never its path.
            page_reads = [
                event for event in access
                if event["logger"] == "http.log.access.unbottled_page_read"
            ]
            # A file the edge answers itself never reaches an inner hop and has no ids.
            forwarded = [event for event in page_reads if event.get("edge_ingress_request_id")]
            assert len(forwarded) > 10, page_reads
            # The section of the route, never the path or an id in it.
            areas = {event["page_area"] for event in page_reads if "page_area" in event}
            assert areas and all(area.replace("-", "").isalpha() for area in areas), areas
            page_ids = {event["edge_request_id"] for event in forwarded}
            assert not page_ids & {event.get("edge_request_id") for event in api_reads + api_writes}, forwarded
            for event in page_reads:
                assert not {
                    "request", "resp_headers", "user_id", "upstream", "edge_path", "api_request_id", "ws_request_id",
                } & event.keys(), event
                assert "status" in event, event
            evidence = [
                (event.get("status"), event.get("edge_phase"),
                 event.get("edge_first_failure_status"), event.get("edge_replayed"),
                 event.get("edge_error_status"), event.get("upstream_readiness"))
                for event in access
            ]
            assert any(
                event.get("status") == 200 and event.get("edge_phase") == "local-first-selection"
                and str(event.get("edge_first_failure_status")) == "503"
                and event.get("edge_replayed") in (True, "true")
                for event in access
            ), evidence
            assert any(
                event.get("status") == 503 and event.get("edge_phase") == "local-first-selection"
                and str(event.get("edge_first_failure_status")) == "503"
                and event.get("edge_replayed") not in (True, "true")
                for event in access
            ), evidence
            assert any(
                event.get("status") == 503 and event.get("edge_phase") == "readiness"
                and event.get("upstream_readiness") == "v1-db-unavailable"
                and event.get("upstream_readiness_detail") == "db-connect-ETIMEDOUT"
                and event.get("readiness_sample_at") == "2026-12-27T17:20:01.892Z"
                for event in access
            ), evidence
            assert any(
                event.get("status") == 503 and event.get("edge_phase") == "readiness"
                and event.get("upstream_readiness") == "v1-readiness-companion-unreachable"
                and event.get("upstream_error_class") == "upstream-timeout"
                for event in access
            ), evidence
            assert any(
                event.get("status") == 503
                and event.get("request", {}).get("uri") == "/story?capacity-peer-drained"
                and event.get("upstream_readiness") == "v1-anonymous-render-capacity"
                and event.get("upstream_readiness_detail") == "renderer-capacity-network"
                for event in access
            ), evidence
            assert any(
                event.get("status") == 503 and str(event.get("edge_error_status")) == "502"
                for event in access
            ), evidence
            classified = {
                event["request"]["uri"]: event.get("surface")
                for event in access
                if "?fixture=" in event.get("request", {}).get("uri", "")
            }
            assert classified == {
                "/_ha/admit?fixture=health": "ha-admission-health",
                "/_ha/admit?fixture=selection": None,
                "/_ha/admit?fixture=tagged-selection": None,
                "/_ha/ready?fixture=tagged-ready-selection": None,
                "/_ha/ready?fixture=untagged-ready": None,
                "/_ha/admit?fixture=tagged-write": None,
                "/_ha/admit?fixture=selection-failed": None,
                "/payment?fixture=other-path": None,
                "/_ha/admit?fixture=forged": None,
                "/_ha/admit?fixture=readiness-failed": "ha-admission-health",
                "/_ha/admit?fixture=readiness-recovered": "ha-admission-health",
            }, classified
            stalled_body_events = [
                (event.get("status"), event.get("level"), event.get("edge_error_status"))
                for event in access
                if event.get("request", {}).get("uri") == "/api/en-US/stalled-body"
            ]
            assert len(stalled_body_events) == 12, stalled_body_events
            assert all(status in (0, 499) and level != "error" for status, level, _ in stalled_body_events), stalled_body_events
            for event in access:
                if (
                    event.get("request", {}).get("uri") != "/api/en-US/stalled-body"
                    or event.get("status") != 499
                ):
                    continue
                if event.get("edge_error_status") is None:
                    # Caddy can return 499 directly when the request context
                    # cancels before the proxy's 502/504 handler runs.
                    assert event["bytes_read"] < 1029, event
                else:
                    assert event.get("edge_error_class") == "client-body-aborted", event
            stalled_h1_events = [
                (event.get("status"), event.get("level"), event.get("edge_error_class"))
                for event in access
                if event.get("request", {}).get("uri") == "/api/en-US/stalled-h1-body"
            ]
            assert len(stalled_h1_events) == 4, stalled_h1_events
            assert all(status in (0, 499) and level != "error" for status, level, _ in stalled_h1_events), stalled_h1_events
            for event in access:
                if (
                    event.get("request", {}).get("uri") != "/api/en-US/stalled-h1-body"
                    or event.get("status") != 499
                    or event.get("edge_error_status") is None
                ):
                    continue
                assert event.get("edge_error_class") in ("client-body-read", "client-body-aborted"), event
            upstream_rst_events = [
                (event.get("status"), event.get("level"), str(event.get("edge_error_status")),
                 event.get("edge_error_class"), event.get("edge_error_elapsed_ms"))
                for event in access
                if event.get("request", {}).get("uri") == "/api/en-US/upstream-rst"
            ]
            # The origin break is named without raw error text (prod d3586283:
            # a 502 answered as 503 left no cause in the log).
            assert any(
                status == 503 and level == "error" and err_status == "502"
                and err_class in ("upstream-body-write", "upstream-connection-break")
                and isinstance(elapsed, (int, float))
                for status, level, err_status, err_class, elapsed in upstream_rst_events
            ), upstream_rst_events
            # Caddy's opaque error ID can contain "tcp" by chance. Match Go
            # network error text, including its operation and address separator.
            raw_socket_errors = [
                event for event in access
                if "edge_error_class" in event
                and any(
                    f"{operation} tcp" in json.dumps(event)
                    for operation in ("dial", "read", "write")
                )
            ]
            assert not raw_socket_errors, raw_socket_errors
            print("PASS: client cancellations keep their short-body receipt or abort class; upstream resets mid-upload remain 503 with their cause and elapsed time.")
            print("PASS: traced API writes and reads are kept in redacted write and read logs next to the 5xx failure log.")
            print("PASS: paused POST waits across the origin switch and reaches the warm instance exactly once; readiness bypasses the pause; a missing gate returns retryable 503.")
            print("PASS: S1 forwards to the selected S2, released public document and immutable asset remain readable; RSC and writes keep admission.")
            print("PASS: original POST body, cookie and URI; local 503 GET replay; ambiguous POST delivered once; pre-dispatch 503 is JSON; drained ingress prefers a serving peer.")
            print("PASS: a stream admitted before the drain finishes while new requests use the peer.")
            print("PASS: a failed GET whose replay hits a drained peer is retried once on the serving origin; a relayed request is admitted under CPU steal.")
            print("PASS: identical asset URLs resolve by release; cache misses fetch from the authenticated peer and an unknown release ends with a 404; stable (no ?dpl=) URLs serve the union of both builds.")
            print("PASS: only a tagged admission GET from the authenticated peer is marked as a scheduled health check.")
            print("PASS: completed and rejected WebSocket upgrades log a validated ID with request, response and upstream addresses redacted.")
            # S2 loses the writer tunnel while both public edges can still
            # reach S1. Keep S1's peer preference enabled during the drill.
            marker.rename(work / "pause-drill-finished")
            (work / "primary-s2").rename(work / "handoff-drill-finished")
            (work / "use-warm").rename(work / "warm-drill-finished")
            preference.touch()
            for port, standby, writer in ((s1_ingress, peer, own), (ingress, own, peer)):
                standby.ready = False
                for method, path, payload in (
                    ("POST", "/api/en-US/v1/chat/completions?db-path-loss", "once"),
                    ("GET", "/en-US?db-path-loss", None),
                ):
                    own.calls.clear()
                    peer.calls.clear()
                    response, body = request(path, method, payload, port=port)
                    assert response.status == 200 and not standby.calls, (port, method, response.status, body, standby.calls)
                    if method == "POST":
                        assert json.loads(body)[2] == payload
                    assert writer.calls == [(method, path)], writer.calls
                standby.ready = True
                # The two ingress fixtures share the upstream health cache.
                time.sleep(2.2)
            print("PASS: both public edges serve reads and dispatch writes once while the standby has no database path.")
        finally:
            rst_stop.set()
            rst_srv.close()
            hang_srv.close()
            for conn in hang_conns:
                try:
                    conn.close()
                except OSError:
                    pass
            gate.terminate()
            gate.wait(timeout=3)
            process.terminate()
            process.wait(timeout=5)
            own.server_close()
            peer.server_close()
            warm.server_close()


with tempfile.TemporaryDirectory(dir=Path.home() / ".cache") as tmp:
    run(sys.argv[1], Path(tmp))

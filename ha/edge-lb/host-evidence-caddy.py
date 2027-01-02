"""Classify redacted Caddy receipts and ACME failures."""
import ipaddress
import re
from urllib.parse import urlsplit


MEDIA_EXTENSIONS = (".wav", ".mp3", ".mp4", ".webm", ".ogg", ".m4a", ".pcm")


LOCALE_PREFIX = re.compile(r"^/[a-z]{2}(?:-[A-Za-z]{2,6})?(?=/|$)")


PAGE_SECTIONS = {
    "chat": "chat",
    "threads": "chat",
    "create": "studio",
    "media-studio": "studio",
    "story": "story",
    "tools": "tools",
}


AI_DIAGNOSTIC_PATH = re.compile(
    r"^/api/[a-z]{2}(?:-[A-Za-z]{2,6})?/vibe/agent/"
    r"(?:text-to-speech|image-generation|ai-stream/stream)$"
)


ACME_ISSUERS = {
    "acme-v02.api.letsencrypt.org": "letsencrypt",
    "acme-staging-v02.api.letsencrypt.org": "letsencrypt-staging",
    "acme.zerossl.com": "zerossl",
    "dv.acme-v02.api.pki.goog": "google-trust-services",
}


ACME_PHASES = {
    "acct": "account",
    "authz": "authorization",
    "cert": "certificate",
    "chall": "challenge",
    "finalize": "finalize",
    "new-acct": "new-account",
    "new-nonce": "nonce",
    "new-order": "new-order",
    "order": "order",
}


ACME_HTTP_FAILURES = (
    ("context canceled", "canceled"),
    ("deadline exceeded", "timeout"),
    ("timeout", "timeout"),
    ("no such host", "dns"),
    ("connection refused", "connection-refused"),
    ("connection reset", "connection-reset"),
    ("x509:", "server-tls"),
    ("eof", "eof"),
)


ACME_OUTCOME_MESSAGES = {
    "served key authentication": "Caddy served HTTP-01 challenge response",
    "authorization finalized": "Caddy certificate authorization finalized",
    # Says which box had an order open when a lookup had no answer.
    "trying to solve challenge": "Caddy started an HTTP-01 certificate challenge",
}


ACME_CHALLENGE_PATH = "/.well-known/acme-challenge/"


# RFC 8555: a token is base64url with at least 128 bits. Anything else on this
# path was not made by a certificate issuer.
ACME_TOKEN = re.compile(r"[A-Za-z0-9_-]{22,128}")


ACME_FAILURE_MESSAGES = (
    "challenge failed",
    "validating authorization",
    "could not get certificate from issuer",
)


# The names both boxes hold a certificate of their own for.
ACME_SITE_PREFIXES = {"apex": "", "www": "www."}


def acme_site(identifier, domain):
    if not isinstance(identifier, str) or not domain:
        return None
    name = identifier.lower()
    if name == domain:
        return "apex"
    if name == "www." + domain:
        return "www"
    if name in ("s1." + domain, "s2." + domain):
        return "origin"
    if name.endswith("." + domain):
        return "subdomain"
    return None


def acme_outcome_receipt(event):
    message = event.get("msg")
    if not isinstance(message, str) or message not in ACME_OUTCOME_MESSAGES:
        return None
    # CertMagic's HTTP-01 solver logs "challenge". Older receipts used
    # "challenge_type"; accept both without widening which successes qualify.
    challenge = event.get("challenge", event.get("challenge_type"))
    if message == "served key authentication" and challenge == "http-01":
        details = {"acmeChallenge": "http-01"}
        if type(event.get("distributed")) is bool:
            details["acmeDistributed"] = event["distributed"]
        if event.get("blind") is True:
            details["acmeBlind"] = True
        return ACME_OUTCOME_MESSAGES[message], details
    if message == "trying to solve challenge" and challenge == "http-01":
        return ACME_OUTCOME_MESSAGES[message], {"acmeChallenge": "http-01"}
    if message == "authorization finalized" and event.get("authz_status") == "valid":
        return ACME_OUTCOME_MESSAGES[message], {"acmeAuthorization": "valid"}
    return None


def acme_lookup_details(event, domain):
    """Who asked for an unknown token, as fixed words. The token and the
    address stay out."""
    details = {}
    error = event.get("error")
    if isinstance(error, str) and "no information found" in error.lower():
        details["caddyCause"] = "no-challenge-info"
    site = acme_site(event.get("identifier"), domain)
    if site:
        details["acmeSite"] = site
    uri = event.get("uri")
    if isinstance(uri, str):
        path = uri.partition("?")[0]
        if not path.startswith(ACME_CHALLENGE_PATH):
            details["acmeToken"] = "other-path"
        elif ACME_TOKEN.fullmatch(path.removeprefix(ACME_CHALLENGE_PATH)):
            details["acmeToken"] = "issuer-format"
        else:
            details["acmeToken"] = "not-issuer-format"
    agent = event.get("user_agent")
    if isinstance(agent, str):
        details["acmeCaller"] = (
            "names-itself-letsencrypt"
            if "let's encrypt validation server" in agent.lower()
            else "other"
        )
    return details


# How a request failed inside Caddy. Its error log puts the raw Go error into
# "msg" (addresses, URLs), so only these words leave the box.
CADDY_REQUEST_ERRORS = (
    ("no upstreams available", "no-upstream-available"),
    ("connection refused", "connection-refused"),
    ("connection reset by peer", "connection-reset"),
    ("broken pipe", "broken-pipe"),
    ("context canceled", "request-canceled"),
    ("client disconnected", "request-canceled"),
    ("no such host", "dns"),
    ("too many open files", "too-many-open-files"),
    ("request body too large", "request-body-too-large"),
    ("context deadline exceeded", "timeout"),
    ("timeout", "timeout"),
    ("eof", "eof"),
)


# Caddy's own messages are constant words. A dot, digit or slash could be a
# name, an address or a path.
CADDY_CONSTANT_MESSAGE = re.compile(r"[A-Za-z][A-Za-z ,;'()-]{3,90}")


def caddy_request_error(event, message):
    """The error log of one failed request (logger http.log.error.*)."""
    details = {}
    first = event.get("first_error")
    first = first if isinstance(first, dict) else {}
    page_failed = message == "error handling handler error"
    text = " ".join(
        value
        for value in (message, event.get("error"), first.get("msg"))
        if isinstance(value, str)
    ).lower()
    details["requestError"] = next(
        (label for marker, label in CADDY_REQUEST_ERRORS if marker in text), "other"
    )
    status = first.get("status", event.get("status"))
    if type(status) is int and 100 <= status < 600:
        details["httpStatus"] = str(status)
    title = (
        "could not deliver its own error page"
        if page_failed
        else "request failed without an error page"
    )
    return title, details


def acme_failure_details(event, domain, env):
    """Why the authority refused a certificate, as fixed words: which name,
    which answer it got and from which box. Token, order and address stay out."""
    problem = event.get("problem")
    problem = problem if isinstance(problem, dict) else {}
    text = " ".join(
        value
        for value in (problem.get("type"), problem.get("detail"), event.get("error"))
        if isinstance(value, str)
    )
    details = {}
    name = event.get("identifier")
    if not isinstance(name, str):
        # CertMagic's retry line names the certificate only as "[name] Renew:".
        named = re.match(r"\[([^\]\s]+)\]|([^\s:]+): ", text)
        name = (named[1] or named[2]) if named else None
    site = acme_site(name, domain)
    if site:
        details["acmeSite"] = site
        if site in ACME_SITE_PREFIXES:
            details["certificateName"] = ACME_SITE_PREFIXES[site] + domain
    kind = re.search(r"\burn:ietf:params:acme:error:([A-Za-z]{1,40})\b", text)
    if kind:
        details["acmeError"] = kind[1]
    status = re.search(r"\bHTTP ([1-5]\d\d) urn:", text)
    if status:
        details["acmeHttpStatus"] = status[1]
    if "secondary validation" in text.lower():
        details["acmeValidation"] = "secondary"
    refused = re.search(
        r"([0-9a-fA-F:.]{3,45}): Invalid response from \S+: ([1-5]\d\d)\b", text
    )
    if refused:
        # The box that gave the authority the wrong answer, often not the one
        # that ordered the certificate.
        details["acmeAnswerStatus"] = refused[2]
        details["acmeAnsweredBy"] = {
            (env or {}).get("HA_SELF_PUBLIC"): "this-node",
            (env or {}).get("HA_PEER_PUBLIC"): "peer-node",
        }.get(refused[1], "other-address")
    where = " ".join(
        value
        for value in (event.get("order"), event.get("issuer"), event.get("error"))
        if isinstance(value, str)
    )
    authority = re.search(r"\bacme-(staging-)?v02\.api\.letsencrypt\.org\b", where)
    if authority:
        details["acmeAuthority"] = "staging" if authority[1] else "production"
    for source, target in (("attempt", "acmeAttempt"), ("retrying_in", "acmeRetryInSeconds")):
        value = event.get(source)
        if type(value) in (int, float) and 0 <= value <= 2592000:
            details[target] = str(int(value))
    return details


def acme_http_retry_details(event):
    details = {"caddyCause": "http-client-retrying"}
    url = event.get("url")
    if isinstance(url, str):
        try:
            parsed = urlsplit(url)
            issuer = ACME_ISSUERS.get(parsed.hostname)
        except ValueError:
            issuer = None
        if issuer and parsed.scheme == "https":
            details["acmeIssuer"] = issuer
            endpoint = parsed.path.removeprefix("/acme/").partition("/")[0]
            phase = ACME_PHASES.get(endpoint.removesuffix("-v3"))
            if phase:
                details["acmePhase"] = phase
    error = event.get("error")
    if isinstance(error, str):
        lower = error.casefold()
        for marker, label in ACME_HTTP_FAILURES:
            if marker in lower:
                details["httpRetryFailure"] = label
                break
    return details


def sanitize_edge_path(value):
    if not isinstance(value, str):
        return None
    path = value.split("?", 1)[0]
    if path in ("/_ha/admit", "/_ha/dispatch", "/_ha/ready") or AI_DIAGNOSTIC_PATH.fullmatch(path):
        return path
    return None


def classify_upstream_target(upstream):
    if not isinstance(upstream, str) or not upstream:
        return None
    if upstream in ("127.0.0.1:19381", "[::1]:19381"):
        return "origin-loopback"
    if upstream in ("127.0.0.1:19382", "[::1]:19382"):
        return "peer-loopback"
    # Caddy logs the configured dial placeholder. Fresh admission chooses
    # between the local and peer loopback listeners, including its shed fallback.
    if upstream in (
        "{http.vars.edge_first_lane}",
        "{http.vars.edge_other_lane}",
        "{http.vars.edge_shed_lane}",
    ):
        return "selected-loopback"
    if upstream.endswith(":443"):
        return "peer-edge"
    if upstream.endswith(":3000"):
        return "app-origin"
    if upstream.endswith(":3099"):
        return "readiness-origin"
    return "other"


def incomplete_response_details(event, error_lower):
    details = {}
    if error_lower.startswith("writing:"):
        details["responsePhase"] = "writing"
    elif error_lower.startswith("reading:"):
        details["responsePhase"] = "reading"
    target = classify_upstream_target(event.get("upstream"))
    if target:
        details["targetClass"] = target
    request = event.get("request")
    if not isinstance(request, dict):
        return details
    protocol = request.get("proto")
    if protocol in ("HTTP/1.0", "HTTP/1.1", "HTTP/2.0", "HTTP/3.0"):
        details["httpProtocol"] = protocol
    method = request.get("method") if isinstance(request.get("method"), str) else ""
    headers = request.get("headers")
    hdrs = (
        {k.lower(): v for k, v in headers.items() if isinstance(k, str)}
        if isinstance(headers, dict)
        else {}
    )
    remote_ip = request.get("remote_ip")
    if isinstance(remote_ip, str):
        try:
            peer = ipaddress.ip_address(remote_ip)
        except ValueError:
            peer = None
        if isinstance(peer, ipaddress.IPv6Address) and peer.ipv4_mapped:
            peer = peer.ipv4_mapped
        if peer is not None:
            if peer.is_loopback:
                details["edgeHop"] = "internal-loopback"
            elif hdrs.get("x-ha-relay") == ["1"]:
                details["edgeHop"] = "peer-relay-in"
            else:
                details["edgeHop"] = "public-edge"
    raw_uri = request.get("uri")
    path = raw_uri.split("?", 1)[0] if isinstance(raw_uri, str) else ""
    dest = next(
        (v.lower() for v in (hdrs.get("sec-fetch-dest") or []) if isinstance(v, str)),
        "",
    )
    if path in ("/_ha/admit", "/_ha/dispatch", "/_ha/ready"):
        req_class = "admission-probe"
    elif hdrs.get("range") and (
        dest in ("audio", "video") or path.lower().endswith(MEDIA_EXTENSIONS)
    ):
        req_class = "media-range"
    elif hdrs.get("rsc") == ["1"] and (
        hdrs.get("next-router-prefetch") == ["1"]
        or hdrs.get("next-router-segment-prefetch")
    ):
        req_class = "rsc-prefetch"
    elif hdrs.get("rsc") == ["1"]:
        req_class = "rsc-navigation"
    elif path == "/ws/events" and "streamId=line-check" in raw_uri:
        # The page's question whether the hub answers (line-check.ts).
        req_class = "line-check"
    elif path.startswith("/ws"):
        req_class = "websocket"
    elif path.startswith("/_next/"):
        req_class = "next-asset"
    elif path.startswith("/api/"):
        req_class = "api"
    elif method in ("GET", "HEAD"):
        req_class = "page"
    else:
        req_class = "other"
    details["requestClass"] = req_class
    if (
        method == "GET"
        and dest == "document"
        and hdrs.get("sec-fetch-mode") == ["navigate"]
        and hdrs.get("sec-fetch-user") == ["?1"]
    ):
        # This describes the start of the request. The abort can still be a
        # network failure, so this signal has no effect on severity.
        details["requestTrigger"] = "user-activated-navigation"
    agent = next(
        (v.lower() for v in (hdrs.get("user-agent") or []) if isinstance(v, str)), ""
    )
    details["clientClass"] = (
        "none"
        if not agent
        else "automated"
        if re.search(r"bot|crawl|spider|slurp|curl|wget|python|go-http|java/|okhttp|headless|preview", agent)
        else "browser"
        if agent.startswith("mozilla/")
        else "other"
    )
    # Evidence for "old open tabs" vs current clients and for server-attributable
    # slowness: the client's build (Next deployment id, first 10 hex chars) and a
    # duration bucket. Bounded values only, so reports still group.
    deployment = next(
        (v for v in (hdrs.get("x-deployment-id") or []) if isinstance(v, str)), ""
    )
    details["clientBuild"] = (
        deployment[:10] if re.fullmatch(r"[0-9a-f]{10,64}", deployment) else "none"
    )
    duration = event.get("duration")
    if isinstance(duration, (int, float)) and not isinstance(duration, bool):
        details["durationBucket"] = (
            "under-100ms" if duration < 0.1 else "100-500ms" if duration < 0.5 else "over-500ms"
        )
    if path and req_class in ("page", "rsc-prefetch", "rsc-navigation"):
        localized_path = LOCALE_PREFIX.sub("", path, count=1)
        section = localized_path.removeprefix("/").partition("/")[0]
        details["pageSection"] = PAGE_SECTIONS.get(section, "other" if section else "home")
    return details

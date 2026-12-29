#!/usr/bin/env python3
"""Private stdin/stdout adapter for the outreach tools. The probe never submits DATA."""
import email
import email.policy
import fcntl
import imaplib
import json
import os
import re
import smtplib
import ssl
import sys
import time
from datetime import date

FREE_MAIL = (
    "aim.", "aol.", "gmail.", "googlemail.", "live.", "outlook.", "hotmail.",
    "yahoo.", "proton.", "protonmail.", "icloud.", "me.com", "mac.com", "gmx.",
    "web.de", "wp.pl", "o2.pl", "onet.", "interia.", "seznam.cz", "centrum.cz",
    "azet.sk", "tutanota.com",
)


LEGACY_WAVES = {b"send_batch.py", b"send_followups.py"}
LEGACY_DELIVERY = {b"send_outreach.py", b"send_reply.py"}
DISPATCH = re.compile(r"\[dispatch=([a-f0-9-]+)\]$")
PENDING = {"pending-cold": "sent", "pending-followup": "sent-followup"}


def process_start(pid):
    with open(f"/proc/{pid}/stat", encoding="utf-8") as stat:
        return stat.read().rsplit(")", 1)[1].split()[19]


def register_wave(directory):
    """Call from the wave entry point before it can read or send any draft."""
    markers = os.path.join(directory, ".compat-waves")
    os.makedirs(markers, mode=0o700, exist_ok=True)
    pid = os.getpid()
    path = os.path.join(markers, str(pid))
    temporary = path + ".tmp"
    with open(temporary, "w", encoding="utf-8") as marker:
        marker.write(process_start(pid))
    os.replace(temporary, path)
    return path


def unchecked_legacy(directory):
    """An old code image may still be between its stale read and its lock."""
    for entry in os.scandir("/proc"):
        if not entry.name.isdecimal():
            continue
        pid = entry.name
        try:
            if entry.stat().st_uid != os.geteuid():
                continue
            with open(f"/proc/{pid}/cmdline", "rb") as command:
                args = command.read().split(b"\0")
            if not args or b"python" not in os.path.basename(args[0]):
                continue
            scripts = {os.path.basename(arg) for arg in args[1:]}
            if scripts & LEGACY_DELIVERY:
                return True
            if scripts & LEGACY_WAVES and b"--dry" not in args[1:]:
                try:
                    path = os.path.join(directory, ".compat-waves", pid)
                    with open(path, encoding="utf-8") as marker:
                        start = marker.read()
                except FileNotFoundError:
                    return True
                if start != process_start(pid):
                    return True
        except (FileNotFoundError, ProcessLookupError):
            continue
    return False


def lock(path, live=False):
    fd = os.open(path, os.O_CREAT | os.O_RDWR | os.O_NOFOLLOW, 0o600)
    with os.fdopen(fd, "r+") as handle:
        flags = fcntl.LOCK_EX | (fcntl.LOCK_NB if live else 0)
        try:
            fcntl.flock(handle, flags)
        except BlockingIOError:
            print("busy", flush=True)
            return
        if live and unchecked_legacy(os.path.dirname(path)):
            print("busy", flush=True)
            return
        print("locked", flush=True)
        sys.stdin.buffer.read()


def dispatch_rows(log):
    for line in log.splitlines():
        fields = line.replace("\\t", "\t").split("\t")
        if len(fields) >= 6 and fields[0].strip() and fields[2].strip():
            yield line, fields[0].strip(), fields[1], fields[2].strip().lower(), fields[-1].strip().lower()


def dispatch_key(note, address):
    match = DISPATCH.search(note)
    return (address, match[1]) if match else None


def dispatch_state(log):
    """Count only unresolved reservations, and retain every ordinary ledger line."""
    records = list(dispatch_rows(log))
    finalized, released = {}, set()
    for _, _, note, address, status in records:
        key = dispatch_key(note, address)
        if key and status in PENDING.values():
            finalized.setdefault(key, set()).add(status)
        if key and status == "dispatch-released":
            released.add(key)
    pending = []
    ignored = set()
    for line, day, note, address, status in records:
        key = dispatch_key(note, address)
        if status == "dispatch-released" and key in released:
            ignored.add(line)
        if status in PENDING:
            if key and (key in released or PENDING[status] in finalized.get(key, ())):
                ignored.add(line)
            else:
                pending.append((day, address, status))
    return pending, "\n".join(line for line in log.splitlines() if line not in ignored)


FOLLOWUP_BLOCKING = frozenset({
    "ack", "acknowledged", "auto-ack", "auto-reply", "closed", "declined", "deferred-dec",
    "handoff", "newsletter", "ooo", "opt-out", "opted-out", "paid", "pending-payment",
    "quote", "reaction", "received", "replied", "replied-by-them", "replied-paid",
    "sent-followup", "sent-reply",
})
REPLY_NOTE = re.compile(r"^(reply|followup|bounce)\b|\breply\b", re.I)
REPLY_SUBJECT = re.compile(r"^(re|aw|odp|sv|fw|fwd|wg|tr)\s*:", re.I)


def followup_eligible(log, address, day, deferred, overdue):
    for line in log.splitlines():
        bounce = re.match(r"^BOUNCE \S+ (\S+)", line)
        if bounce and bounce[1].lower() == address:
            return False
    first = set()
    for line, sent_day, note, recipient, status in dispatch_rows(log):
        if recipient != address:
            continue
        if status in FOLLOWUP_BLOCKING or status.startswith("bounced"):
            return False
        if status == "sent":
            subject = line.replace("\\t", "\t").split("\t")[4].strip()
            if REPLY_NOTE.search(note) or REPLY_SUBJECT.search(subject):
                return False
            first.add((sent_day, subject))
    if len(first) != 1:
        return False
    first_day, _ = next(iter(first))
    try:
        age = (date.fromisoformat(day) - date.fromisoformat(first_day)).days
    except ValueError:
        return False
    return age in (3, 4) or (age == 5 and (deferred or first_day == overdue))


def dispatch_decision(kind, address, log, opt_outs, archive="", day=None, deferred=False, overdue=None):
    address = address.strip().lower()
    domain = address.rsplit("@", 1)[-1]
    for line in opt_outs.splitlines():
        entry = line.split("\t", 1)[0].strip().lower()
        if entry and not entry.startswith("#") and (
            entry == address or ("@" not in entry and (domain == entry or domain.endswith("." + entry)))
        ):
            return "optOut"
    pending, corpus = dispatch_state(log)
    if any(recipient == address for _, recipient, _ in pending):
        return "pending"
    if kind == "cold" and address in (corpus + "\n" + archive).lower():
        return "duplicate"
    if kind == "followup" and (day is None or not followup_eligible(log, address, day, deferred, overdue)):
        return "ineligible"
    return "open"

def probe(data):
    with smtplib.SMTP(timeout=12) as smtp:
        smtp.connect(data["host"], 25)
        # Pin the validated public IP while using the MX hostname for STARTTLS.
        smtp._host = data["hostname"]
        smtp.ehlo(data["identity"])
        if smtp.has_extn("starttls"):
            smtp.starttls(context=ssl.create_default_context())
            smtp.ehlo(data["identity"])
        code, _ = smtp.mail(data["sender"])
        if code != 250:
            return {"status": "inconclusive"}
        code, detail = smtp.rcpt(data["address"])
        if code in (250, 251):
            control, response = smtp.rcpt(data["control"])
            if control in (250, 251):
                return {"status": "catchAll"}
            return {"status": "accepted" if rejected(control, response) else "inconclusive"}
        return {"status": "rejected" if rejected(code, detail) else "inconclusive"}


def rejected(code, response):
    missing = rb"5\.1\.[1-6]|user unknown|no such|not exist|unknown user|invalid (mail|recipient|address)|mailbox (unavailable|not found)|recipient (not found|rejected)|address rejected|disabled|inactive"
    policy = rb"spam|block|blacklist|denied|policy|reputation|ip "
    return code >= 500 and re.search(missing, response, re.I) and not re.search(policy, response, re.I)


def quote(value):
    return '"' + value.replace("\\", "\\\\").replace('"', '\\"') + '"'


def search(imap, *args):
    status, result = imap.uid("SEARCH", None, *args)
    if status != "OK":
        raise RuntimeError("IMAP SEARCH failed")
    return (result[0] or b"").split()


def headers(imap, uid, names):
    status, results = imap.uid("FETCH", uid, f"(INTERNALDATE BODY.PEEK[HEADER.FIELDS ({names})])")
    if status != "OK":
        raise RuntimeError("IMAP FETCH failed")
    for result in results:
        if isinstance(result, tuple):
            return result[0], email.message_from_bytes(result[1], policy=email.policy.default)
    raise RuntimeError("IMAP response missing requested headers")


def find_original(imap, address, parent):
    originals = []
    for uid in search(imap, "HEADER", "Message-ID", quote(parent)):
        metadata, message = headers(imap, uid, "MESSAGE-ID TO REFERENCES")
        if str(message.get("Message-ID", "")).strip() != parent:
            continue
        recipients = email.utils.getaddresses(message.get_all("To", []))
        if [value.lower() for _, value in recipients] != [address]:
            continue
        timestamp = imaplib.Internaldate2tuple(metadata)
        if timestamp is None:
            raise RuntimeError("IMAP response missing INTERNALDATE")
        references = re.findall(r"<[^<>\s]+>", str(message.get("References", "")))
        originals.append((int(time.mktime(timestamp)) * 1000, references))
    return max(originals, key=lambda original: original[0]) if originals else None


def mailbox(data):
    return imaplib.IMAP4_SSL(data["host"], data["port"], ssl_context=ssl.create_default_context(), timeout=20)


def originals(data):
    with mailbox(data) as imap:
        imap.login(data["username"], data["password"])
        if imap.select("Sent", readonly=True)[0] != "OK":
            raise RuntimeError("IMAP Sent folder unavailable")
        result = []
        seen = set()
        for draft in data["drafts"]:
            address = draft["address"]
            parent = draft["parent"]
            key = (address, parent)
            if key not in seen:
                seen.add(key)
                match = find_original(imap, address, parent)
                if match is not None:
                    result.append((address, parent, match[0]))
        return result


def inspect(data):
    with mailbox(data) as imap:
        imap.login(data["username"], data["password"])
        if imap.select("Sent", readonly=True)[0] != "OK":
            return {"status": "unavailable"}
        address = data["address"]
        domain = address.rsplit("@", 1)[1]
        parent = data["parent"]
        original = find_original(imap, address, parent)
        if original is None:
            return {"status": "missing"}
        if search(imap, "HEADER", "In-Reply-To", quote(parent)) or search(imap, "HEADER", "References", quote(parent)):
            return {"status": "answered"}
        for folder in ("INBOX", "Junk", "Archive", "Trash"):
            if imap.select(folder, readonly=True)[0] != "OK":
                return {"status": "unavailable"}
            if any(search(imap, *args) for args in (
                ("HEADER", "In-Reply-To", quote(parent)),
                ("HEADER", "References", quote(parent)),
                ("FROM", quote(address)),
                ("BODY", quote(address)),
            )):
                return {"status": "answered"}
            if not domain.startswith(FREE_MAIL):
                for uid in search(imap, "FROM", quote("@" + domain)):
                    _, message = headers(imap, uid, "FROM")
                    if not re.search(r"no[-_]?reply", str(message.get("From", "")), re.I):
                        return {"status": "answered"}
        sent_at, references = original
        return {"status": "clear", "sentAt": sent_at, "references": references}


def main():
    operation = sys.argv[1]
    if operation in ("lock", "lock-live"):
        lock(sys.argv[2], live=operation == "lock-live")
        return
    data = json.load(sys.stdin)
    if operation == "gate":
        result = dispatch_decision(data["kind"], data["address"], data["log"], data["optOuts"], data["archive"],
                                   data.get("day"), data.get("deferred", False), data.get("overdue"))
    elif operation == "probe":
        result = probe(data)
    elif operation == "inspect":
        result = inspect(data)
    elif operation == "originals":
        result = originals(data)
    else:
        return
    print(json.dumps(result))


if __name__ == "__main__":
    try:
        main()
    except Exception:
        # SMTP and IMAP errors can embed addresses, content and credentials.
        sys.exit(1)

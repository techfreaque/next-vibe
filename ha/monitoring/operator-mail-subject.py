"""Route operator notices by stable subject tags across every rendering locale."""
import re
import unicodedata

REPLY_PREFIX = re.compile(
    r"^(?:(?:re|aw|sv|antw|odp|wg|fwd|fw|tr)\s*:\s*|(?:回复|回覆|转发)[：:]\s*)+"
)
OPERATOR_PREFIX = re.compile(
    r"^\[(unbottled(?: [^\]]+)?|finance|risk(?: review)?|#?t-\d+)\]"
)


def classify(subject):
    key = " ".join(unicodedata.normalize("NFKC", subject).casefold().split())
    key = REPLY_PREFIX.sub("", key)
    match = OPERATOR_PREFIX.match(key)
    if not match:
        return None
    tag = match[1]
    if tag == "risk review":
        detail = key[match.end():].lstrip()
        if detail.startswith("[issuer-flag]"):
            return "issuer-flag"
        if detail.startswith("[clear-score]"):
            return "clear-score"
        return "risk-review"
    if tag.startswith("unbottled ha"):
        return "ha"
    if tag.startswith(("t-", "#t-")):
        return "ticket"
    if tag == "unbottled payments":
        return "payment-anomaly"
    return tag.replace(" ", "-")

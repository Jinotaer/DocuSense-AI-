import json
import urllib.error
import urllib.parse
import urllib.request
from flask import current_app


def verify_turnstile_token(token: str | None, remote_ip: str | None = None) -> tuple[bool, str | None]:
    """Verify a Cloudflare Turnstile response token via Cloudflare Siteverify API."""
    if not current_app.config.get("TURNSTILE_ENABLED", False):
        return True, None

    cleaned = (token or "").strip()
    if not cleaned:
        return False, "Please complete the Cloudflare Turnstile verification."

    secret = current_app.config.get("TURNSTILE_SECRET_KEY", "").strip()
    verify_url = current_app.config.get("TURNSTILE_VERIFY_URL", "").strip()
    if not secret or not verify_url:
        return False, "Turnstile is enabled but server keys are not configured."

    payload = {
        "secret": secret,
        "response": cleaned,
    }
    if remote_ip:
        payload["remoteip"] = remote_ip

    encoded = urllib.parse.urlencode(payload).encode("utf-8")
    req = urllib.request.Request(
        verify_url,
        data=encoded,
        headers={"Content-Type": "application/x-www-form-urlencoded"},
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=5) as resp:
            result = json.loads(resp.read().decode("utf-8"))
    except (urllib.error.URLError, TimeoutError, ValueError):
        return False, "Unable to reach Cloudflare Turnstile verification service. Please try again."

    if result.get("success") is True:
        return True, None

    return False, "Human verification failed or expired. Please try again."

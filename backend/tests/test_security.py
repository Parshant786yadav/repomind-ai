import hashlib
import hmac

from app.core.security import (
    create_access_token,
    decode_access_token,
    decrypt_secret,
    encrypt_secret,
    verify_github_webhook_signature,
)


def test_jwt_roundtrip():
    token = create_access_token(subject="user-123")
    payload = decode_access_token(token)
    assert payload["sub"] == "user-123"


def test_secret_encryption_roundtrip():
    original = "gho_super_secret_oauth_token"
    encrypted = encrypt_secret(original)
    assert encrypted != original
    assert decrypt_secret(encrypted) == original


def test_github_webhook_signature_verification():
    secret = "test_webhook_secret"
    body = b'{"ref":"refs/heads/main"}'
    mac = hmac.new(secret.encode("utf-8"), body, hashlib.sha256).hexdigest()
    assert verify_github_webhook_signature(body, f"sha256={mac}", webhook_secret=secret) is True
    assert verify_github_webhook_signature(body, "sha256=invalid", webhook_secret=secret) is False
    assert verify_github_webhook_signature(body, None, webhook_secret=secret) is False

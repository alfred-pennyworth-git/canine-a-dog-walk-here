"""Web Push for the trial server: VAPID (RFC 8292) and aes128gcm encryption (RFC 8291). Mirrors push.js.

Needs only the `cryptography` package. Checked against the RFC 8291 example in test_push.py.
"""
import base64, json, os, time, urllib.error, urllib.request
from urllib.parse import urlsplit

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import decode_dss_signature
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF


def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def ub64(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def raw_public(key):
    return key.public_key().public_bytes(serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)


def _hkdf(salt, ikm, info, n):
    return HKDF(hashes.SHA256(), n, salt, info).derive(ikm)


def encrypt(data, p256dh, auth, salt=None, as_key=None):
    """One encrypted message body for one subscription. salt/as_key are fixed only in the RFC test."""
    ua_pub = ub64(p256dh)
    as_key = as_key or ec.generate_private_key(ec.SECP256R1())
    as_pub = raw_public(as_key)
    shared = as_key.exchange(ec.ECDH(), ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), ua_pub))
    ikm = _hkdf(ub64(auth), shared, b"WebPush: info\x00" + ua_pub + as_pub, 32)
    salt = salt or os.urandom(16)
    cek = _hkdf(salt, ikm, b"Content-Encoding: aes128gcm\x00", 16)
    nonce = _hkdf(salt, ikm, b"Content-Encoding: nonce\x00", 12)
    return salt + (4096).to_bytes(4, "big") + bytes([65]) + as_pub + AESGCM(cek).encrypt(nonce, data + b"\x02", None)


def decrypt(body, ua_key, auth):
    """The phone's side, for tests only."""
    salt, idlen = body[:16], body[20]
    as_pub, sealed = body[21:21 + idlen], body[21 + idlen:]
    ua_pub = raw_public(ua_key)
    shared = ua_key.exchange(ec.ECDH(), ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), as_pub))
    ikm = _hkdf(ub64(auth), shared, b"WebPush: info\x00" + ua_pub + as_pub, 32)
    plain = AESGCM(_hkdf(salt, ikm, b"Content-Encoding: aes128gcm\x00", 16)).decrypt(
        _hkdf(salt, ikm, b"Content-Encoding: nonce\x00", 12), sealed, None)
    return plain.rstrip(b"\x00")[:-1]  # drop the padding delimiter


def load_or_make_key(path):
    """The server's VAPID key, made once and kept private (mode 600)."""
    try:
        return serialization.load_pem_private_key(path.read_bytes(), None)
    except (OSError, ValueError):
        key = ec.generate_private_key(ec.SECP256R1())
        path.parent.mkdir(parents=True, exist_ok=True)
        path.touch(mode=0o600)
        path.write_bytes(key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8, serialization.NoEncryption()))
        return key


def vapid_header(endpoint, key, subject):
    u = urlsplit(endpoint)
    part = lambda o: b64u(json.dumps(o, separators=(",", ":")).encode())
    body = part({"typ": "JWT", "alg": "ES256"}) + "." + part({"aud": f"{u.scheme}://{u.netloc}", "exp": int(time.time()) + 12 * 3600, "sub": subject})
    r, s = decode_dss_signature(key.sign(body.encode(), ec.ECDSA(hashes.SHA256())))
    return f"vapid t={body}.{b64u(r.to_bytes(32, 'big') + s.to_bytes(32, 'big'))}, k={b64u(raw_public(key))}"


def send(sub, message, key, subject):
    """Returns the push service's HTTP status (201 accepted; 404/410 the subscription is gone)."""
    req = urllib.request.Request(sub["endpoint"], method="POST", data=encrypt(json.dumps(message).encode(), sub["p256dh"], sub["auth"]), headers={
        "Authorization": vapid_header(sub["endpoint"], key, subject), "Content-Encoding": "aes128gcm",
        "Content-Type": "application/octet-stream", "TTL": "43200", "Urgency": "normal"})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            return r.status
    except urllib.error.HTTPError as e:
        return e.code
    except OSError:
        return 0

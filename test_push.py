#!/usr/bin/env python3
"""Checks webpush.py against the worked example in RFC 8291 (Appendix A), plus a VAPID signature round trip.

Run: python3 test_push.py   (push.js is checked the same way in a browser; see README, Alerts)
"""
import base64, json

from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.asymmetric.utils import encode_dss_signature

import webpush as wp

RFC = {  # RFC 8291 Appendix A
    "plaintext": b"When I grow up, I want to be a watermelon",
    "as_private": "yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw",
    "ua_private": "q1dXpw3UpT5VOmu_cf_v6ih07Aems3njxI-JWgLcM94",
    "ua_public": "BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4",
    "salt": "DGv6ra1nlYgDCS1FRnbzlw",
    "auth": "BTBZMqHH6r4Tts7J_aSIgg",
    "body": "DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN",
}


def private(b64):
    return ec.derive_private_key(int.from_bytes(wp.ub64(b64), "big"), ec.SECP256R1())


def main():
    ua = private(RFC["ua_private"])
    assert wp.b64u(wp.raw_public(ua)) == RFC["ua_public"], "user agent public key"
    body = wp.encrypt(RFC["plaintext"], RFC["ua_public"], RFC["auth"], salt=wp.ub64(RFC["salt"]), as_key=private(RFC["as_private"]))
    assert wp.b64u(body) == RFC["body"], "encrypted body differs from RFC 8291"
    assert wp.decrypt(wp.ub64(RFC["body"]), ua, RFC["auth"]) == RFC["plaintext"], "decrypt"
    # random keys round trip
    assert wp.decrypt(wp.encrypt(b'{"title":"t"}', RFC["ua_public"], RFC["auth"]), ua, RFC["auth"]) == b'{"title":"t"}'
    # VAPID: the signature must verify with the public key it names
    key = ec.generate_private_key(ec.SECP256R1())
    hdr = wp.vapid_header("https://fcm.googleapis.com/fcm/send/abc", key, "mailto:test@example.com")
    jwt, k = hdr[len("vapid t="):].split(", k=")
    head, claims, sig = jwt.split(".")
    pub = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), wp.ub64(k))
    raw = wp.ub64(sig)
    pub.verify(encode_dss_signature(int.from_bytes(raw[:32], "big"), int.from_bytes(raw[32:], "big")), f"{head}.{claims}".encode(), ec.ECDSA(hashes.SHA256()))
    assert json.loads(wp.ub64(claims))["aud"] == "https://fcm.googleapis.com"
    print("webpush.py: RFC 8291 example matches; round trip and VAPID signature OK")


if __name__ == "__main__":
    main()

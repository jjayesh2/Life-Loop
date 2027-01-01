"""Razorpay subscription payments. Prices are decided server-side."""
import hashlib, hmac, os
import httpx
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

router = APIRouter(prefix="/api/billing")
PLANS = {"hospital": 2999, "network": 14999}  # INR per month


class OrderIn(BaseModel):
    plan: str


class VerifyIn(BaseModel):
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


def keys():
    k, s = os.getenv("RAZORPAY_KEY_ID"), os.getenv("RAZORPAY_KEY_SECRET")
    if not (k and s):
        raise HTTPException(503, "Payments not configured. Add Razorpay test keys.")
    return k, s


@router.post("/order")
def create_order(body: OrderIn):
    if body.plan not in PLANS:
        raise HTTPException(404, "Unknown plan")
    k, s = keys()
    r = httpx.post("https://api.razorpay.com/v1/orders", auth=(k, s), timeout=10,
                   json={"amount": PLANS[body.plan] * 100, "currency": "INR"})
    if r.status_code != 200:
        raise HTTPException(502, "Razorpay order failed")
    return {"key": k, **r.json()}


@router.post("/verify")
def verify(body: VerifyIn):
    _, s = keys()
    msg = f"{body.razorpay_order_id}|{body.razorpay_payment_id}".encode()
    good = hmac.new(s.encode(), msg, hashlib.sha256).hexdigest()
    if not hmac.compare_digest(good.encode(), body.razorpay_signature.encode()):
        raise HTTPException(400, "Invalid signature")
    return {"verified": True}

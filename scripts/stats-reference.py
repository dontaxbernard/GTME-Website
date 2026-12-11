"""Independent reference for the A/B playground's math (src/lib/stats.js).

Writes scripts/stats-golden.json: for each case, the probabilities and intervals computed here with
high-precision tools (mpmath at 40 digits, scipy), and the verdict from a separate Python copy of the decision
rules. scripts/check-stats.mjs runs the site's own code on the same cases and fails the build on any gap.

Run (needs: pip install mpmath scipy):  python3 scripts/stats-reference.py
Optional engine comparison:  python3 scripts/stats-reference.py --engine ../gtm-platform
  adds, per case, what the GTM Engine's Monte Carlo (40,000 draws) says, for review; it is not enforced.
"""

from __future__ import annotations

import argparse
import json
import math
import sys
from pathlib import Path

import mpmath as mp
from scipy import integrate, optimize, stats

mp.mp.dps = 40
HERE = Path(__file__).resolve().parent

RULES = {
    "tiers": {"low": (0.80, 300), "medium": (0.90, 500), "high": (0.95, 1000)},
    "min_positive": 5,
    "min_delivered_to_call": 300,
    "guardrails": {"bounce": 0.03, "spam": 0.001, "unsub": 0.01},
    "alpha": 0.05,
    "guardrail_min_delivered": 100,
    "extreme": {"spam": (3, 10), "bounce": (10, 3)},
}


def arm(key, delivered, replies, bounces=0, spam=0, unsubs=0):
    return {"key": key, "delivered": delivered, "replies": replies, "bounces": bounces, "spam": spam, "unsubs": unsubs}


# (name, arms, ended)
CASES = [
    ("site defaults, two arms", [arm("A", 600, 12, 6, 0, 3), arm("B", 600, 21, 7, 0, 4)], True),
    ("site defaults, three arms", [arm("A", 600, 12, 6, 0, 3), arm("B", 600, 21, 7, 0, 4), arm("C", 600, 15, 6, 0, 3)], True),
    ("Donta's screenshot 10 Dec", [arm("A", 3000, 30, 6, 0, 3), arm("B", 1210, 0, 7, 0, 4), arm("C", 600, 15, 6, 0, 3)], True),
    ("identical arms", [arm("A", 1000, 20), arm("B", 1000, 20)], True),
    ("nothing sent yet", [arm("A", 0, 0, None, None, None), arm("B", 0, 0, None, None, None)], True),
    ("control has no replies", [arm("A", 800, 0), arm("B", 800, 9)], True),
    ("both zero replies", [arm("A", 900, 0), arm("B", 900, 0)], True),
    ("every email got a reply", [arm("A", 40, 40), arm("B", 40, 38)], True),
    ("tiny counts", [arm("A", 3, 1), arm("B", 4, 3)], True),
    ("huge counts", [arm("A", 10_000_000, 101_000), arm("B", 10_000_000, 102_500)], True),
    ("huge vs small", [arm("A", 2_000_000, 20_000), arm("B", 400, 9)], True),
    ("high confidence win", [arm("A", 2000, 30), arm("B", 2000, 60)], True),
    ("medium win, 500 per arm", [arm("A", 520, 8), arm("B", 520, 19)], True),
    ("near the 90% bar", [arm("A", 1500, 30), arm("B", 1500, 39)], True),
    ("clear loss", [arm("A", 1200, 40), arm("B", 1200, 18)], True),
    ("too early: days", [arm("A", 2000, 30), arm("B", 2000, 60)], False),
    ("too early: 250 delivered", [arm("A", 250, 5), arm("B", 250, 15)], True),
    ("spam breach, clear", [arm("A", 1000, 20, 10, 0, 5), arm("B", 1000, 40, 10, 6, 5)], True),
    ("unsubscribe on watch", [arm("A", 1000, 20, 10, 0, 5), arm("B", 1000, 45, 10, 0, 13)], True),
    ("extreme spam stops early", [arm("A", 80, 2, 1, 0, 0), arm("B", 80, 3, 1, 3, 0)], False),
    ("guardrails not measured", [arm("A", 1500, 20, None, None, None), arm("B", 1500, 45, None, None, None)], True),
    ("control breaches, treatment fine", [arm("A", 1000, 20, 60, 0, 5), arm("B", 1000, 35, 10, 0, 5)], True),
    ("three arms, one breaches", [arm("A", 1000, 20), arm("B", 1000, 45, 10, 8, 2), arm("C", 1000, 38)], True),
    ("three arms, both breach", [arm("A", 1000, 20), arm("B", 1000, 45, 10, 8, 2), arm("C", 1000, 38, 80, 0, 2)], True),
    ("uneven split", [arm("A", 3000, 45), arm("B", 900, 20)], True),
    ("three arms close together", [arm("A", 1500, 30), arm("B", 1500, 33), arm("C", 1500, 31)], True),
]


# ------------------------------------------------------------------------------------------------ #
# Probabilities
# ------------------------------------------------------------------------------------------------ #


def post(a_arm):
    return 1 + a_arm["replies"], 1 + a_arm["delivered"] - a_arm["replies"]


def p_beats(t, c):
    """P(X_t > X_c), X ~ Beta. Exact finite sum when the treatment's alpha is small, else 40-digit quadrature."""
    (at, bt), (ac, bc) = t, c
    if at <= 400:
        lb = mp.log(mp.beta(ac, bc))
        total = mp.mpf(0)
        for i in range(at):
            total += mp.exp(mp.log(mp.beta(ac + i, bc + bt)) - mp.log(bt + i) - mp.log(mp.beta(1 + i, bt)) - lb)
        return float(total)
    dt, dc = stats.beta(at, bt), stats.beta(ac, bc)
    return _squad(lambda x: dt.pdf(x) * dc.cdf(x), [dt, dc])


def _pdf(x, a, b):
    return mp.exp((a - 1) * mp.log(x) + (b - 1) * mp.log1p(-x) - mp.log(mp.beta(a, b))) if 0 < x < 1 else mp.mpf(0)


def _points(params):
    pts = set()
    for a, b in params:
        m = mp.mpf(a) / (a + b)
        sd = mp.sqrt(mp.mpf(a) * b / ((a + b) ** 2 * (a + b + 1)))
        for z in (-40, -20, -10, -6, -4, -2, -1, 0, 1, 2, 4, 6, 10, 20, 40):
            v = m + z * sd
            if 0 < v < 1:
                pts.add(v)
    return [mp.mpf(0)] + sorted(pts) + [mp.mpf(1)]


def _quad(f, params):
    return mp.quad(f, _points(params))


QS = [1e-12, 1e-9, 1e-6, 1e-4, 1e-3, 0.01, 0.05, 0.2, 0.5, 0.8, 0.95, 0.99, 0.999, 1 - 1e-4, 1 - 1e-6, 1 - 1e-9, 1 - 1e-12]


def _squad(f, dists):
    """Double-precision adaptive quadrature over the joint support, split at each distribution's quantiles."""
    lo = min(d.ppf(1e-15) for d in dists)
    hi = max(d.isf(1e-15) for d in dists)
    pts = sorted({float(v) for d in dists for v in d.ppf(QS) if lo < v < hi})
    total = 0.0
    edges = [lo] + pts + [hi]
    for a, b in zip(edges, edges[1:]):
        v, _ = integrate.quad(f, a, b, limit=200, epsabs=1e-14, epsrel=1e-12)
        total += v
    return total


def p_best(params):
    ds = [stats.beta(a, b) for a, b in params]
    out = []
    for j, dj in enumerate(ds):
        others = [d for i, d in enumerate(ds) if i != j]
        out.append(_squad(lambda x, dj=dj, others=others: dj.pdf(x) * math.prod(d.cdf(x) for d in others), ds))
    return out


def lift_quantile(t, c, prob):
    """Quantile of X_t / X_c - 1, by root-finding on P(X_t <= q X_c) computed with scipy quadrature."""
    (at, bt), (ac, bc) = t, c
    dc = stats.beta(ac, bc)
    dt = stats.beta(at, bt)
    lo_c, hi_c = dc.ppf(1e-15), dc.isf(1e-15)
    pts = list(dc.ppf([1e-9, 1e-6, 1e-3, 0.01, 0.1, 0.5, 0.9, 0.99, 0.999, 1 - 1e-6]))

    def cdf(q):
        tp = [v / q for v in dt.ppf([1e-9, 1e-6, 1e-3, 0.01, 0.1, 0.5, 0.9, 0.99, 0.999, 1 - 1e-6]) if lo_c < v / q < hi_c]
        val, _ = integrate.quad(lambda x: dc.pdf(x) * dt.cdf(min(1.0, q * x)), lo_c, hi_c,
                                points=sorted(set(pts + tp)), limit=800, epsabs=1e-13, epsrel=1e-12)
        return val

    g = lambda lq: cdf(math.exp(lq)) - prob
    lo, hi = -1.0, 1.0
    while g(hi) < 0:
        hi *= 2
        if hi > 28:
            return math.inf
    while g(lo) > 0:
        lo *= 2
    return math.exp(optimize.brentq(g, lo, hi, xtol=1e-12, rtol=1e-12)) - 1


# ------------------------------------------------------------------------------------------------ #
# Decision rules (a separate copy of the playground's rules)
# ------------------------------------------------------------------------------------------------ #


def guardrails(a):
    out = {}
    pairs = {
        "bounce": None if a["bounces"] is None else (a["bounces"], a["delivered"] + a["bounces"]),
        "spam": None if a["spam"] is None else (a["spam"], a["delivered"]),
        "unsub": None if a["unsubs"] is None else (a["unsubs"], a["delivered"]),
    }
    for name, pair in pairs.items():
        limit = RULES["guardrails"][name]
        if pair is None:
            out[name] = {"measured": False}
            continue
        events, of = pair
        rate = events / of if of else 0.0
        over = of > 0 and rate > limit
        tail = float(stats.binom.sf(events - 1, of, limit)) if over else 1.0
        breach = over and tail <= RULES["alpha"]
        out[name] = {"measured": True, "events": events, "rate": rate, "tail": tail, "breach": breach, "watch": over and not breach}
    return out


def decide(arms, ended, pbeat):
    k = len(arms) - 1
    bars = {t: 1 - (1 - v[0]) / k for t, v in RULES["tiers"].items()}
    g = [guardrails(a) for a in arms]
    tr = []
    for j in range(1, len(arms)):
        tr.append({
            "key": arms[j]["key"], "j": j, "p": pbeat[arms[j]["key"]],
            "breaches": [n for n, v in g[j].items() if v.get("breach")],
            "watch": [n for n, v in g[j].items() if v.get("watch")],
            "unmeasured": [n for n, v in g[j].items() if not v["measured"]],
        })
    passing = [t for t in tr if not t["breaches"]]
    pool = passing or tr
    chosen = pool[0]
    for t in pool[1:]:
        if t["p"] > chosen["p"]:
            chosen = t
    p = chosen["p"]
    if not passing:
        outcome = "loss"
    elif p >= bars["medium"]:
        outcome = "win"
    elif p <= 1 - bars["medium"]:
        outcome = "loss"
    else:
        outcome = "inconclusive"
    compared = [arms[0], arms[chosen["j"]]]
    min_del = min(a["delivered"] for a in compared)
    min_pos = min(a["replies"] for a in compared)
    certainty = max(p, 1 - p)
    conf = "insufficient"
    if min_pos >= RULES["min_positive"]:
        for tier in ("high", "medium", "low"):
            if certainty >= bars[tier] and min_del >= RULES["tiers"][tier][1]:
                conf = tier
                break
    caps = []
    control_unmeasured = [n for n, v in g[0].items() if not v["measured"]]
    if outcome == "win" and chosen["watch"]:
        caps.append("watch")
    if outcome == "win" and (chosen["unmeasured"] or control_unmeasured):
        caps.append("unmeasured")
    if caps and conf in ("medium", "high"):
        conf = "low"

    blockers = [] if ended else ["days"]
    blockers += [a["key"] for a in arms if a["delivered"] < RULES["min_delivered_to_call"]]

    def may_stop(j):
        br = [n for n, v in g[j].items() if v.get("breach")]
        if not br:
            return False
        if arms[j]["delivered"] >= RULES["guardrail_min_delivered"]:
            return True
        return any(g[j][n]["measured"] and g[j][n]["events"] >= least and g[j][n]["rate"] >= times * RULES["guardrails"][n]
                   for n, (least, times) in RULES["extreme"].items())

    early = all(may_stop(t["j"]) for t in tr)
    callable_ = not blockers or (early and outcome == "loss")
    split_uneven = None
    total = sum(a["delivered"] for a in arms)
    if total and all(a["delivered"] for a in arms):
        chi = stats.chisquare([a["delivered"] for a in arms])
        ratio = max(a["delivered"] for a in arms) / min(a["delivered"] for a in arms)
        split_uneven = bool(chi.pvalue < 0.001 and ratio >= 1.2)
    return {
        "bars": bars, "chosen": chosen["key"], "outcome": outcome, "confidence": conf, "caps": caps,
        "status": outcome if callable_ else "too-early", "split_uneven": split_uneven,
        "guardrails": [{n: {"breach": bool(v.get("breach")), "watch": bool(v.get("watch")), "tail": v.get("tail")} for n, v in x.items()} for x in g],
    }


def engine_view(engine_root, arms):
    sys.path.insert(0, str(engine_root))
    from gtm.experiments import stats as es  # noqa: PLC0415

    counts = {a["key"]: {"delivered": a["delivered"], "positive_replies": a["replies"], "bounces": a["bounces"] or 0,
                         "spam_complaints": a["spam"] or 0, "unsubscribes": a["unsubs"] or 0} for a in arms}
    spec = [{"id": a["key"], "role": "control" if i == 0 else "treatment"} for i, a in enumerate(arms)]
    r = es.analyze(counts, spec, "positive_reply_rate")
    return {"outcome": r["outcome"], "confidence": r["confidence"], "p_beat": {k: v["p_beat"] for k, v in r["treatments"].items()},
            "ci95_relative": {k: v["ci95_relative"] for k, v in r["treatments"].items()}}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--engine", type=Path, help="path to a gtm-platform checkout, to add the engine's view")
    args = ap.parse_args()
    out = []
    for name, arms, ended in CASES:
        params = [post(a) for a in arms]
        pbeat = {arms[j]["key"]: p_beats(params[j], params[0]) for j in range(1, len(arms))}
        lift = {arms[j]["key"]: [lift_quantile(params[j], params[0], 0.025), lift_quantile(params[j], params[0], 0.975)]
                for j in range(1, len(arms))}
        case = {"name": name, "ended": ended, "arms": arms, "p_beat": pbeat, "lift95": lift,
                "p_best": p_best(params) if len(arms) > 2 else None, "expected": decide(arms, ended, pbeat)}
        if args.engine:
            case["engine"] = engine_view(args.engine, arms)
        out.append(case)
        print(f"{name:34s} p_beat={pbeat} -> {case['expected']['status']} / {case['expected']['confidence']}", file=sys.stderr)
    (HERE / "stats-golden.json").write_text(json.dumps(
        {"_note": "Written by scripts/stats-reference.py. Do not edit by hand.", "cases": out}, indent=1, allow_nan=True) + "\n")


if __name__ == "__main__":
    main()

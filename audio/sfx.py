#!/usr/bin/env python3
"""Procedural frame-locked foley & ambience for 'The Emperor Who Was Buried With an Army'."""
import numpy as np
from dsp import SR, TAU, ns, tt, rng, lp, hp, bp, pan, place, fades, smooth_noise, modal, make_ir, convolve_st, phase


def sfx_wind_ambience(dur, r):
    n = ns(dur)
    nz = r.standard_normal(n)
    env = 0.60 + 0.40 * smooth_noise(n, r, 0.65)
    return fades(bp(nz, 180, 1200, 2) * env * 0.22, 0.15, 0.25)


def sfx_chariot_roll(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    # Rolling wooden wheel rumble + periodic horse hoof clops on stone
    rumble = bp(r.standard_normal(n), 75, 420, 2) * (0.65 + 0.35 * np.sin(TAU * 3.8 * t)) * 0.35
    out = rumble
    hoof_t = 0.12
    i = 0
    while hoof_t < dur - 0.12:
        hd = 0.09
        ht = tt(hd)
        clop = modal(hd, [(320 + (i % 3) * 45, 0.9, 0.018), (780, 0.55, 0.010)], r)
        clop += bp(r.standard_normal(len(ht)), 400, 2200, 1) * np.exp(-ht / 0.008) * 0.35
        idx = ns(hoof_t)
        m = min(len(clop), n - idx)
        if m > 0:
            out[idx:idx + m] += clop[:m] * 0.42
        hoof_t += 0.24 + (0.08 if i % 2 else 0.0)
        i += 1
    return fades(out, 0.05, 0.15)


def sfx_whoosh(r, dur=0.45):
    t = tt(dur)
    nz = bp(r.standard_normal(len(t)), 240, 2600, 2)
    env = np.sin(np.pi * np.clip(t / dur, 0, 1)) ** 1.4
    return fades(nz * env * 0.44, 0.02, 0.08)


def sfx_sword_shimmer(r):
    dur = 1.35
    y = modal(dur, [(1180, 0.9, 0.85), (1770, 0.55, 0.62), (2840, 0.35, 0.38)], r)
    t = tt(dur)
    shing = bp(r.standard_normal(len(t)), 2400, 6800, 2) * np.exp(-t / 0.14) * 0.42
    return fades(y * 0.42 + shing, 0.004, 0.12)


def sfx_crossbow_snap(r):
    dur = 0.85
    t = tt(dur)
    snap = hp(r.standard_normal(len(t)), 1600) * np.exp(-t / 0.012) * 0.85
    twang = modal(dur, [(340, 1.0, 0.18), (690, 0.6, 0.10), (1420, 0.35, 0.05)], r)
    thump = np.sin(TAU * (95 * np.exp(-t / 0.05) + 48) * t) * np.exp(-t / 0.14) * 0.65
    return fades(snap + twang * 0.55 + thump, 0.002, 0.08)


def sfx_thunder_rain(dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    rain = bp(r.standard_normal(n), 900, 6800, 2) * 0.32
    crack = hp(r.standard_normal(n), 1200) * np.exp(-t / 0.035) * 0.72
    boom = lp(r.standard_normal(n), 180, 2) * np.exp(-np.maximum(0, t - 0.04) / 0.75) * 1.45
    return fades(rain + crack + boom, 0.005, 0.15)


def sfx_pickaxe_clay_strike(r):
    """Sharp iron pickaxe CLANG against fired terracotta + crumbling earth scatter."""
    dur = 1.25
    t = tt(dur)
    clang = modal(dur, [(720, 0.9, 0.22), (1380, 0.85, 0.14), (2420, 0.55, 0.07), (4100, 0.35, 0.03)], r)
    thud = np.sin(TAU * (130 * np.exp(-t / 0.04) + 52) * t) * np.exp(-t / 0.12) * 0.85
    # Soil clods scattering after impact
    grit = np.zeros_like(t)
    for dt in [0.02, 0.08, 0.14, 0.21, 0.29]:
        idx = ns(dt)
        cl = bp(r.standard_normal(ns(0.12)), 600, 3400, 2) * np.exp(-tt(0.12) / 0.03) * 0.45
        m = min(len(cl), len(grit) - idx)
        if m > 0:
            grit[idx:idx + m] += cl[:m]
    return fades(clang * 0.68 + thud + grit, 0.002, 0.10)


def sfx_gong_chime(r, f0=196.0):
    dur = 1.85
    y = modal(dur, [(f0, 1.0, 1.1), (f0 * 1.48, 0.65, 0.85), (f0 * 2.12, 0.45, 0.60), (f0 * 3.05, 0.25, 0.35)], r)
    return fades(y * 0.52, 0.006, 0.16)


def render_sfx(tl):
    r = rng(21074)
    dur = float(tl["duration_s"])
    fps = tl["fps"]
    ev = tl.get("events", {})
    shots = {s["id"]: s for s in tl["shots"]}
    N = ns(dur)
    dry = np.zeros((2, N))
    wet = np.zeros((2, N))
    cues = []

    def add(sig, t_s, label, gain=1.0, p=0.0, rev=0.24):
        if t_s < 0 or t_s >= dur - 0.02:
            return
        st_sig = pan(sig, p) if sig.ndim == 1 else sig
        place(dry, st_sig, t_s, gain)
        if rev > 0:
            place(wet, st_sig, t_s, gain * rev)
        cues.append((t_s, label, gain, p))

    # Full-length atmospheric bed
    add(sfx_wind_ambience(dur, r), 0.0, "ambience_wind", 0.38, 0.0, 0.22)

    # Shot 1: Rolling Qin chariot + hooves
    s1 = shots[1]
    add(sfx_chariot_roll((s1["b"] - s1["a"]) / fps, r), s1["a"] / fps, "chariot_roll_hooves", 0.62, -0.15, 0.24)

    # Smooth shot transitions
    for sid in sorted(shots)[1:]:
        s = shots[sid]
        if sid not in (5, 6):
            add(sfx_whoosh(r), max(0.0, s["a"] / fps - 0.08), f"shot_{sid}_whoosh", 0.48, 0.0, 0.26)

    # Shot 3: Bronze sword metallic shimmer
    if "F_WEAPONS" in ev:
        add(sfx_sword_shimmer(r), ev["F_WEAPONS"] / fps, "bronze_sword_shimmer", 0.68, 0.22, 0.35)

    # Shot 4: Rigged crossbow tension snap
    if "F_CROSSBOW" in ev:
        add(sfx_crossbow_snap(r), ev["F_CROSSBOW"] / fps, "crossbow_trap_snap", 0.92, -0.18, 0.30)

    # Shot 5: Rain storm & thunder flash (f 635-637)
    s5 = shots[5]
    add(sfx_thunder_rain((s5["b"] - s5["a"]) / fps + 0.15, r), max(0.0, (s5["a"] - 2) / fps), "rain_thunder_storm", 0.95, 0.0, 0.34)

    # Shot 6: Pickaxe strikes clay head in 1974 well!
    if "F_STRIKE" in ev:
        add(sfx_pickaxe_clay_strike(r), ev["F_STRIKE"] / fps, "pickaxe_clay_strike", 1.10, 0.0, 0.28)

    # Shot 7: Sealed tomb gong chime
    if "F_SEALED" in ev:
        add(sfx_gong_chime(r, 174.6), ev["F_SEALED"] / fps, "sealed_tomb_gong", 0.72, 0.24, 0.44)

    ir = make_ir(0.95, seed=31, pre=0.012, hf=1.0, density_lp=5200)
    out = dry + convolve_st(wet, ir) * 0.34
    return fades(out, 0.01, 0.12), cues

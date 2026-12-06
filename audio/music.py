#!/usr/bin/env python3
"""Original procedural Chinese pentatonic orchestral score for 'The Emperor Who Was Buried With an Army'."""
import numpy as np
from dsp import SR, ns, rng, pan, place, make_ir, convolve_st, lp, hp, fades
from instruments import m2f, brass, fife, glock, vibes, musicbox, triangle, snare, snare_roll, cymbal, timpani, brush, pluck, pad

MUSIC_TARGET = {
    "hook": -10.2,
    "pit": -10.6,
    "workshop": -10.5,
    "tomb": -10.4,
    "rain": -10.2,
    "well": -10.6,
    "payoff": -10.0,
}


def build_sections(tl):
    fps = tl["fps"]
    shots = {s["id"]: s for s in tl["shots"]}
    t = lambda sid, k="a": shots[sid][k] / fps
    dur = float(tl["duration_s"])
    return [
        ("hook",     t(1, "a"), t(2, "a")),
        ("pit",      t(2, "a"), t(3, "a")),
        ("workshop", t(3, "a"), t(4, "a")),
        ("tomb",     t(4, "a"), t(5, "a")),
        ("rain",     t(5, "a"), t(6, "a")),
        ("well",     t(6, "a"), t(7, "a")),
        ("payoff",   t(7, "a"), dur),
    ]


def render_music(tl):
    r = rng(210)
    dur = float(tl["duration_s"])
    fps = tl["fps"]
    ev = tl.get("events", {})
    N = ns(dur)
    dry = np.zeros((2, N))
    wet = np.zeros((2, N))

    def add(sig, t_s, gain=1.0, p=0.0, rev=0.28):
        if t_s < 0 or t_s >= dur - 0.02:
            return
        st_sig = pan(sig, p) if sig.ndim == 1 else sig
        place(dry, st_sig, t_s, gain)
        if rev > 0:
            place(wet, st_sig, t_s, gain * rev)

    secs = dict((name, (a, b)) for name, a, b in build_sections(tl))

    # D minor pentatonic: D(50/62/74), F(53/65/77), G(55/67/79), A(57/69/81), C(60/72/84)
    # 1. HOOK (Imperial War March — deep timpani, guzheng pluck, bold dizi flute)
    a, b = secs["hook"]
    beat = 0.44
    mel = [74, 72, 69, 72, 74, 77, 74, 72, 69, 67, 65, 69]
    bass = [38, 45, 38, 45, 41, 45, 43, 45]
    t, i = a + 0.04, 0
    while t < b - 0.10:
        bm = bass[i % len(bass)]
        mm = mel[i % len(mel)]
        add(timpani(m2f(bm), 0.72 if i % 2 == 0 else 0.48, r, dur=0.9), t, 0.56, 0.0, 0.25)
        add(pluck(m2f(bm + 24), 0.70, r, dur=0.55, bright=0.6), t, 0.44, -0.22 if i % 2 else 0.22, 0.24)
        add(pluck(m2f(mm), 0.60, r, dur=0.45, bright=0.75), t + beat * 0.5, 0.34, 0.18 if i % 2 else -0.18, 0.26)
        if i % 2 == 0:
            add(fife(m2f(mm), 0.36, 0.54, r), t, 0.28, -0.15, 0.32)
            add(brass(m2f(bm + 12), 0.26, 0.58, r, kind="tuba"), t, 0.36, 0.15, 0.20)
        t += beat
        i += 1
    add(cymbal(0.62, r, dur=1.4), b - 0.04, 0.30, 0.0, 0.35)

    # 2. PIT (700,000 Workers — rhythmic bustling pentatonic percussion & plucks)
    a, b = secs["pit"]
    beat = 0.38
    p_mel = [69, 72, 74, 72, 69, 67, 65, 67, 69, 74, 77, 74]
    p_bas = [45, 50, 45, 50, 43, 48, 41, 48]
    t, i = a + 0.04, 0
    while t < b - 0.10:
        add(pluck(m2f(p_bas[i % len(p_bas)]), 0.65, r, dur=0.42), t, 0.48, -0.20, 0.20)
        add(vibes(m2f(p_mel[i % len(p_mel)]), 0.55, r, dur=0.65), t, 0.36, 0.24, 0.28)
        if i % 2 == 1:
            add(snare(0.42, r, dur=0.22), t, 0.26, 0.12, 0.14)
        else:
            add(brush(0.38, r, dur=0.16), t, 0.24, -0.12, 0.14)
        t += beat
        i += 1

    # 3. WORKSHOP (Unique Faces & Bronze Weapons — crystalline vibes, chimes & bronze shimmer)
    a, b = secs["workshop"]
    beat = 0.42
    w_mel = [74, 77, 81, 79, 77, 74, 72, 74, 77, 81, 84, 81]
    t, i = a + 0.04, 0
    while t < b - 0.10:
        nm = w_mel[i % len(w_mel)]
        add(vibes(m2f(nm), 0.60, r, dur=0.95), t, 0.42, 0.22 if i % 2 else -0.22, 0.34)
        add(musicbox(m2f(nm + 12), 0.50, r, dur=0.75), t + beat * 0.5, 0.28, -0.24 if i % 2 else 0.24, 0.36)
        if i % 2 == 0:
            add(pluck(m2f(50), 0.58, r, dur=0.55), t, 0.40, 0.0, 0.24)
        t += beat
        i += 1
    if "F_WEAPONS" in ev:
        tw = ev["F_WEAPONS"] / fps
        add(glock(m2f(86), 0.68, r, dur=1.2), tw, 0.42, 0.25, 0.40)
        add(triangle(0.55, r, dur=1.1), tw + 0.05, 0.28, -0.25, 0.38)

    # 4. TOMB (Rigged Crossbows & Mercury Rivers — mysterious eerie pad + deep heartbeat + glass vibes)
    a, b = secs["tomb"]
    add(pad([m2f(50), m2f(57), m2f(65), m2f(69)], max(1.0, b - a - 0.1), 0.56, r, att=0.35, rel=0.45, warm=720), a, 0.52, 0.0, 0.38)
    t, i = a + 0.12, 0
    while t < b - 0.12:
        add(timpani(m2f(38 if i % 2 == 0 else 45), 0.64, r, dur=1.1), t, 0.48, 0.0, 0.30)
        add(vibes(m2f([74, 77, 81, 84][i % 4]), 0.44, r, dur=1.1), t + 0.20, 0.30, 0.28 if i % 2 else -0.28, 0.42)
        t += 0.55
        i += 1

    # 5. RAIN (2,000 Years Vanished — sweeping storm roll + timpani hit)
    a, b = secs["rain"]
    add(pad([m2f(45), m2f(53), m2f(60)], max(0.8, b - a), 0.58, r, att=0.20, rel=0.35, warm=800), a, 0.48, 0.0, 0.36)
    for st_t, vel in snare_roll(a + 0.1, b - 0.25, 0.22, 0.78, r, rate=22.0):
        add(snare(vel, r, dur=0.14, buzz=True), st_t, 0.30, 0.0, 0.18)
    add(timpani(m2f(38), 0.85, r, dur=1.4), a + 0.04, 0.62, 0.0, 0.34)

    # 6. WELL (1974 Farm Discovery — light curious plucks -> big strike sting at F_STRIKE!)
    a, b = secs["well"]
    t_strike = ev.get("F_STRIKE", int((a + 2.8) * fps)) / fps
    beat = 0.40
    t, i = a + 0.06, 0
    q_mel = [69, 72, 74, 72, 67, 69, 72, 74]
    while t < t_strike - 0.12:
        add(pluck(m2f(q_mel[i % len(q_mel)] - 12), 0.62, r, dur=0.45), t, 0.46, -0.18, 0.22)
        add(musicbox(m2f(q_mel[i % len(q_mel)] + 12), 0.48, r, dur=0.60), t + 0.18, 0.32, 0.22, 0.28)
        t += beat
        i += 1
    # Surprise impact chord & cymbal crash right on pickaxe strike!
    add(cymbal(0.75, r, dur=1.6), t_strike, 0.38, 0.0, 0.35)
    add(timpani(m2f(38), 0.85, r, dur=1.4), t_strike, 0.58, 0.0, 0.32)
    add(brass(m2f(50), 0.42, 0.72, r, kind="stab"), t_strike + 0.02, 0.42, -0.2, 0.26)
    add(brass(m2f(57), 0.42, 0.65, r, kind="stab"), t_strike + 0.02, 0.36, 0.2, 0.26)

    # 7. PAYOFF (Exposed Army vs Unopened Tomb — sweeping mystery climax & unresolved chime)
    a, b = secs["payoff"]
    add(pad([m2f(50), m2f(57), m2f(65), m2f(72)], max(1.0, b - a - 0.1), 0.54, r, att=0.30, rel=0.50, warm=880), a, 0.52, 0.0, 0.36)
    beat = 0.46
    fin_mel = [74, 77, 81, 79, 77, 74, 72, 74, 77, 79, 81, 74]
    fin_bas = [38, 45, 41, 45, 43, 45, 38, 45]
    t, i = a + 0.06, 0
    while t < b - 0.65:
        add(timpani(m2f(fin_bas[i % len(fin_bas)]), 0.72, r, dur=0.95), t, 0.48, 0.0, 0.28)
        add(pluck(m2f(fin_mel[i % len(fin_mel)] - 12), 0.65, r, dur=0.55), t, 0.42, -0.2, 0.24)
        add(fife(m2f(fin_mel[i % len(fin_mel)]), 0.38, 0.52, r), t, 0.28, 0.18, 0.34)
        t += beat
        i += 1
    # Haunting final unresolved D5 + A5 chime + deep timpani button at end
    t_end = min(b - 0.45, ev.get("F_END", int((b - 0.5) * fps)) / fps)
    add(timpani(m2f(38), 0.88, r, dur=1.5), t_end, 0.60, 0.0, 0.36)
    add(vibes(m2f(62), 0.68, r, dur=1.4), t_end, 0.42, -0.22, 0.42)
    add(glock(m2f(69), 0.65, r, dur=1.4), t_end + 0.04, 0.36, 0.22, 0.44)

    ir = make_ir(1.05, seed=210, pre=0.014, hf=1.05, density_lp=6000)
    out = dry + 0.34 * convolve_st(wet, ir)
    out = hp(out, 34.0, order=2)
    out = lp(out, 14500.0, order=2)
    return fades(out, 0.015, 0.12)

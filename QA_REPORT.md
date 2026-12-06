# QA Report — The Emperor Who Was Buried With an Army

## Video & Frame QA (`scripts/short_qa.py`)

```
SPECS 720x1280 r=30/1 avg=30/1 (CFR), 1050 frames, 35.000 s [default 720x1280 30fps CFR 33-37s: OK]; audio: aac 48000 Hz 2ch
LOUDNESS I:         -15.1 LUFS | LRA:         2.3 LU | Peak:       -1.2 dBFS
SILENCES none
FRAMES 1050; black []; unplanned white []; frozen spans >=12f []
POPS (unplanned frame-diff spikes > 3x local median): []
MOTION mean diff 5.41; frames with diff<0.3 (held): 0 (0%)

PER SHOT  (luma mean / std / p2 / p98 / saturation mean, medians over the shot)
  shot  1 f0-166: 0.335 / 0.209 / 0.030 / 0.851 / 0.556
  shot  2 f167-347: 0.511 / 0.200 / 0.152 / 0.928 / 0.278
  shot  3 f348-494: 0.289 / 0.188 / 0.010 / 0.699 / 0.703
  shot  4 f495-636: 0.207 / 0.220 / 0.030 / 0.813 / 0.468
  shot  5 f637-704: 0.397 / 0.151 / 0.186 / 0.749 / 0.328
  shot  6 f705-850: 0.567 / 0.194 / 0.054 / 0.900 / 0.350
  shot  7 f851-1049: 0.430 / 0.180 / 0.149 / 0.845 / 0.382
```

## Audio Master Verification (`audio/cues.md`)

- Duration: 35.000 s (1680000 samples @ 48000 Hz stereo 24-bit)
- Integrated Loudness: -15.11 LUFS (target -15.0 LUFS)
- LRA: 2.22 LU | True Peak: -1.20 dBTP | Max Limiter GR: -2.51 dB
- Stems: `voice=-15.30 LUFS`, `music=-25.74 LUFS`, `sfx=-27.17 LUFS`
- Checkpoints inspected: `out/terracotta/qa/sheet_0000.jpg`, `sheet_0360.jpg`, `sheet_0600.jpg`, `sheet_0780.jpg`, `sheet_0960.jpg` (planned flash cuts at frames `635` and `703`).

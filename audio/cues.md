# Audio Mix & Cue Sheet
- Duration: 35.000 s (1680000 samples @ 48000 Hz stereo 24-bit)
- Integrated Loudness: -15.11 LUFS (target -15.0 LUFS)
- LRA: 2.22 LU | True Peak: -1.20 dBTP | Max Limiter GR: -2.51 dB
- Stems: voice=-15.30 LUFS, music=-25.74 LUFS, sfx=-27.17 LUFS

## Music Sections
- `hook`  0.00s -  5.57s (target -10.2 LU rel voice, gain -18.0 dB)
- `pit`  5.57s - 11.60s (target -10.6 LU rel voice, gain -14.5 dB)
- `workshop` 11.60s - 16.50s (target -10.5 LU rel voice, gain -16.7 dB)
- `tomb` 16.50s - 21.23s (target -10.4 LU rel voice, gain -17.5 dB)
- `rain` 21.23s - 23.50s (target -10.2 LU rel voice, gain -20.7 dB)
- `well` 23.50s - 28.37s (target -10.6 LU rel voice, gain -15.7 dB)
- `payoff` 28.37s - 35.00s (target -10.0 LU rel voice, gain -18.8 dB)

## SFX Cues
- `t= 0.000s` (f0000) ambience_wind (gain=0.38, pan=+0.00)
- `t= 0.000s` (f0000) chariot_roll_hooves (gain=0.62, pan=-0.15)
- `t= 5.487s` (f0165) shot_2_whoosh (gain=0.48, pan=+0.00)
- `t=11.520s` (f0346) shot_3_whoosh (gain=0.48, pan=+0.00)
- `t=14.400s` (f0432) bronze_sword_shimmer (gain=0.68, pan=+0.22)
- `t=16.420s` (f0493) shot_4_whoosh (gain=0.48, pan=+0.00)
- `t=17.900s` (f0537) crossbow_trap_snap (gain=0.92, pan=-0.18)
- `t=21.167s` (f0635) rain_thunder_storm (gain=0.95, pan=+0.00)
- `t=26.667s` (f0800) pickaxe_clay_strike (gain=1.10, pan=+0.00)
- `t=28.287s` (f0849) shot_7_whoosh (gain=0.48, pan=+0.00)
- `t=31.600s` (f0948) sealed_tomb_gong (gain=0.72, pan=+0.24)

## FFmpeg EBU R128 Verification
```
Summary:

  Integrated loudness:
    I:         -15.1 LUFS
    Threshold: -25.2 LUFS

  Loudness range:
    LRA:         2.2 LU
    Threshold: -35.1 LUFS
    LRA low:   -16.3 LUFS
    LRA high:  -14.1 LUFS

  True peak:
    Peak:       -1.2 dBFS
```

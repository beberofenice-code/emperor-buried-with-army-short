# The Emperor Who Was Buried With an Army

Vertical 9:16 Hybrid 2.5D animated cartoon short telling the history of Emperor Qin Shi Huang (210 BCE), the construction of the Terracotta Army, the rumored mercury-river inner tomb, and the March 1974 well discovery near Xi'an.

## Final Video Specs

- **Deliverable:** `emperor-buried-with-army-720p.mp4` (also in `out/terracotta/emperor-buried-with-army-720p.mp4`)
- **Resolution & Frame Rate:** `720x1280` @ `30 fps` CFR (`1050` frames, `35.000 s`)
- **Audio:** AAC `48000 Hz` stereo, `-15.1 LUFS` integrated (`LRA 2.3 LU`, Peak `-1.2 dBFS`, `0` silences)
- **Visual Style:** Hybrid 2.5D characters (`rig25d.ts` — oversized oval heads with uniform inverted-hull black outlines, compact pill torsos with imperial/artisan/farmer attire, dark tube limbs) inside Three.js PBR sets with AgX tone mapping, HDR bloom, 7-knot color grade, wet stone reflections, animated liquid mercury shader, and centered lower-third `<PopCaptions>`.

## Shot Breakdown (7 Shots / 35.00 s)

| Shot | Frames | Set | Lighting Preset | Story Beat |
| --- | --- | --- | --- | --- |
| 1 | `0–166` | `parade_dusk` | `dusk_purple_gold` | Emperor Qin Shi Huang riding a bronze clearcoat chariot (`buildQinChariot`) before his terracotta ranks |
| 2 | `167–347` | `pit_day` | `daylight_vivid` | 700,000 laborers excavating and building the underground pit army |
| 3 | `348–494` | `workshop_night` | `night_warm_spill` | Master artisan sculpting faces, bronze weapons, and painted lacquer armor |
| 4 | `495–636` | `tomb_night` | `night_warm_spill` | Sealed inner tomb chamber with rigged crossbow traps and glowing rivers of liquid mercury |
| 5 | `637–704` | `mound_rain` | `rain_overcast` | 2,000 years passing over the rain-lashed burial mound |
| 6 | `705–850` | `well_day` | `daylight_vivid` | March 29, 1974 well dig (`MAR 1974 / 29` calendar) striking a buried terracotta warrior head |
| 7 | `851–1049` | `museum_dusk` | `dusk_purple_gold` | Exposed terracotta army standing guard beside `"EMPEROR QIN TOMB / SEALED 210 BCE"` |

## Project Layout

- `SCRIPT.md` — Fact-checked 7-line narration script (`voice/voice.wav`, 83 words, `eleven_v4`)
- `src/videos/terracotta/` — Three.js + Remotion scene code (`TerracottaShort.tsx`, `story.ts`, `world.ts`, `build.ts`, `rig25d.ts`, `terracotta_props.ts`, `OverlayLayer.tsx`, `words.ts`, lighting/grade/outline modules)
- `audio/` — Procedural D-minor pentatonic score (`music.py`), frame-locked SFX (`sfx.py`), BS.1770-4 loudness-matched mix pipeline (`mix.py`, `dsp.py`), and `cues.md`
- `scripts/` — TTS generation (`gen_voice_v4.py`), timeline export (`export_timeline.mjs`), per-shot headless renderer (`render.mjs`), mux/stitch (`stitch_2k.py`), and QA verification (`short_qa.py`)
- `QA_REPORT.md` — Full `short_qa.py` frame, motion, and loudness report

## Key Pipeline Commands

```bash
# Type-check TypeScript project
npm run typecheck

# Generate narration & word timestamps (ElevenLabs eleven_v4)
python3 scripts/gen_voice_v4.py --script SCRIPT.md --out-dir voice --model eleven_v4 --speed 1.15 --breath-words "Then,In,Today,Every"

# Export frame-locked timeline and QA shot metadata
node scripts/export_timeline.mjs src/videos/terracotta/story.ts out/terracotta

# Build procedural music + SFX mix mastered to -15 LUFS
python3 audio/mix.py --timeline out/terracotta/timeline.json --out audio/mix.wav

# Run automated video & audio QA checks
python3 scripts/short_qa.py out/terracotta/emperor-buried-with-army-720p.mp4 out/terracotta/qa out/terracotta/shots_qa.json
```

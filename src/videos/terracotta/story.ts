// Master timeline for "The Emperor Who Was Buried With an Army" (720x1280, 35s, 30fps CFR).
// IMPORTANT: Keep ONLY `import type` here so scripts/export_timeline.mjs can compile story.ts standalone.
// Every shot boundary, camera move, flash, kick, DOF cue, and beat locks 2-3 frames ahead of voice/words.json.
import type { LightMode } from "./lights";

export type WordTiming = { w: string; s: number; e: number; speaker?: string };
export const FPS = 30;
export const TOTAL = 1050; // 35.00 s @ 30 fps CFR (voice ends 34.37 s = f1031 + crisp ending tail)
export type V3 = [number, number, number];

export type SetId =
  | "parade_dusk"
  | "pit_day"
  | "workshop_night"
  | "tomb_night"
  | "mound_rain"
  | "well_day"
  | "museum_dusk";

export type ShotAngle =
  | "through_windshield_quarter"
  | "low_wheel_bumper"
  | "dashboard_pov"
  | "interior_ots"
  | "high_angle"
  | "micro_prop_closeup";

export type ShotDef = {
  id: number;
  a: number;
  b: number;
  light: LightMode;
  set: SetId;
  angle: ShotAngle;
  wet_road?: boolean;
  xfade?: number;
  sunAz?: number;
  sunEl?: number;
};

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => {
  const u = clamp01(x);
  return u * u * (3 - 2 * u);
};
export const easeOut = (u: number) => 1 - (1 - clamp01(u)) ** 4;
export const glide = (u: number) => {
  const x = clamp01(u);
  return x * x * x * (x * (6 * x - 15) + 10);
};

// 7 high-variety shots spanning all 4 named lighting presets and rotating camera grammar every beat
export const SHOTS: ShotDef[] = [
  { id: 1, a: 0, b: 167, light: "dusk_purple_gold", set: "parade_dusk", angle: "low_wheel_bumper", sunAz: 6, sunEl: 9 },
  { id: 2, a: 167, b: 348, light: "daylight_vivid", set: "pit_day", angle: "high_angle", sunAz: 124, sunEl: 46 },
  { id: 3, a: 348, b: 495, light: "night_warm_spill", set: "workshop_night", angle: "micro_prop_closeup", sunAz: 42, sunEl: 28 },
  { id: 4, a: 495, b: 637, light: "night_warm_spill", set: "tomb_night", angle: "interior_ots", xfade: 4, sunAz: 40, sunEl: 26 },
  { id: 5, a: 637, b: 705, light: "rain_overcast", set: "mound_rain", angle: "low_wheel_bumper", wet_road: true, sunAz: 56, sunEl: 34 },
  { id: 6, a: 705, b: 851, light: "daylight_vivid", set: "well_day", angle: "interior_ots", sunAz: 130, sunEl: 42 },
  { id: 7, a: 851, b: TOTAL, light: "dusk_purple_gold", set: "museum_dusk", angle: "through_windshield_quarter", xfade: 6, sunAz: 8, sunEl: 9.5 },
];

export type FlashEvent = { f: number; curve: number[]; color?: string };
export const FLASHES: FlashEvent[] = [
  { f: 635, curve: [0.88, 0.62, 0.30, 0.10], color: "#dcebff" },
  { f: 703, curve: [0.85, 0.55, 0.25, 0.08], color: "#ffffff" },
];

export const flashAt = (f: number): { opacity: number; color: string } => {
  let opacity = 0;
  let color = "#ffffff";
  for (const fl of FLASHES) {
    const k = f - fl.f;
    if (k >= 0 && k < fl.curve.length && fl.curve[k] > opacity) {
      opacity = fl.curve[k];
      color = fl.color ?? "#ffffff";
    }
  }
  return { opacity, color };
};

export const shotAt = (f: number): ShotDef =>
  SHOTS.find((s) => f >= s.a && f < s.b) ?? SHOTS[SHOTS.length - 1];

export const layersAt = (f: number): { id: number; alpha: number }[] => {
  for (const s of SHOTS) {
    const x = s.xfade;
    if (x && f >= s.a - x / 2 && f < s.a + x / 2) {
      return [
        { id: s.id - 1, alpha: 1 },
        { id: s.id, alpha: (f - (s.a - x / 2) + 1) / (x + 1) },
      ];
    }
  }
  return [{ id: shotAt(f).id, alpha: 1 }];
};

// ---------------- story key timings (locked 2-3 frames ahead of voice/words.json) ----------------
export const F_HOOK = 10;
export const F_SOLDIERS = 112;
export const F_PIT_REVEAL = 167;
export const F_WORKERS = 221;
export const F_FACES = 394;
export const F_WEAPONS = 432;
export const F_ARMOR = 472;
export const F_CROSSBOW = 537;
export const F_MERCURY = 582;
export const F_STORM = 637;
export const F_WELL_1974 = 710;
export const F_STRIKE = 800;
export const F_MUSEUM = 855;
export const F_SEALED = 948;
export const F_END = 1034;

// ---------------- camera engine ----------------
export type Cam = { pos: V3; look: V3; fov: number; roll: number };
type ShotCam = Partial<Cam> & { pos: V3; look: V3 };
type Key = { f: number; dur?: number; cut?: boolean; s: (f: number) => ShotCam };

const mixCam = (a: Cam, b: Cam, k: number): Cam => ({
  pos: [
    a.pos[0] + (b.pos[0] - a.pos[0]) * k,
    a.pos[1] + (b.pos[1] - a.pos[1]) * k,
    a.pos[2] + (b.pos[2] - a.pos[2]) * k,
  ],
  look: [
    a.look[0] + (b.look[0] - a.look[0]) * k,
    a.look[1] + (b.look[1] - a.look[1]) * k,
    a.look[2] + (b.look[2] - a.look[2]) * k,
  ],
  fov: a.fov + (b.fov - a.fov) * k,
  roll: a.roll + (b.roll - a.roll) * k,
});
const fullCam = (c: ShotCam): Cam => ({ fov: 42, roll: 0, ...c });
const runKeys = (keys: Key[], f: number): Cam => {
  let cur = fullCam(keys[0].s(f));
  for (let i = 1; i < keys.length; i++) {
    const k = keys[i];
    if (f < k.f) break;
    cur = k.cut ? fullCam(k.s(f)) : mixCam(cur, fullCam(k.s(f)), glide((f - k.f) / (k.dur ?? 24)));
  }
  return cur;
};

/** Continuous creeping push-in so zero frames are static (>= 0.25 %/f) */
const pushK = (f: number, f0: number, rate: number, punch = 0, n = 24) => {
  const x = Math.max(0, f - f0);
  let s = rate * x;
  if (punch > rate) {
    for (let i = 0; i < Math.min(x, n); i++) {
      s += (punch - rate) * Math.max(0, Math.min(1, (i + 0.5) / 8, (n - i - 0.5) / 8));
    }
  }
  return Math.exp(-s);
};
const dolly = (pos: V3, look: V3, k: number, rest: Partial<Cam> = {}): ShotCam => ({
  pos: [
    look[0] + (pos[0] - look[0]) * k,
    look[1] + (pos[1] - look[1]) * k,
    look[2] + (pos[2] - look[2]) * k,
  ],
  look,
  ...rest,
});

const CAMS: Record<number, Key[]> = {
  // Shot 1: Front-quarter low wheel/chariot chase rolling past painted warriors under purple-gold sunset
  1: [
    { f: 0, s: (f) => dolly([2.35, 1.04, 4.65], [0.05, 1.26, 0.15], pushK(f, 0, 0.0020), { fov: 46, roll: -1.1 }) },
    { f: 96, dur: 34, s: (f) => dolly([3.10, 1.46, 6.55], [-0.15, 1.18, 0.35], pushK(f, 96, 0.0024, 0.0038, 20), { fov: 46, roll: 0.9 }) },
  ],
  // Shot 2: Elevated crane angle sweeping across sunlit green rim, smoking kilns, workers & stepped 210 BCE pit
  2: [
    { f: 167, s: (f) => dolly([-5.6, 6.3, -12.2], [0.3, -0.3, 4.6], pushK(f, 167, 0.0022), { fov: 48, roll: 0.9 }) },
    { f: 245, dur: 38, s: (f) => dolly([5.2, 4.8, -10.6], [0.1, -0.4, 5.2], pushK(f, 245, 0.0024), { fov: 46, roll: -0.8 }) },
  ],
  // Shot 3: Tight micro-prop close-up gliding smoothly across all 3 unique painted warriors + gleaming bronze sword
  3: [
    { f: 348, s: (f) => dolly([-0.78, 1.42, 2.72], [-0.72, 1.22, 0.0], pushK(f, 348, 0.0020), { fov: 40, roll: -0.8 }) },
    { f: 394, dur: 44, s: (f) => dolly([0.36, 1.38, 3.85], [0.05, 1.18, 0.05], pushK(f, 394, 0.0022), { fov: 44, roll: 0.7 }) },
  ],
  // Shot 4: Over-the-shoulder past rigged bronze crossbow trap toward shimmering mercury rivers & ornate sarcophagus
  4: [
    { f: 495, s: (f) => dolly([-0.72, 1.24, -4.35], [-0.15, 0.92, -1.2], pushK(f, 495, 0.0020), { fov: 50, roll: -0.7 }) },
    { f: 560, dur: 38, s: (f) => dolly([0.16, 1.98, -1.95], [0.0, 0.85, 7.6], pushK(f, 560, 0.0026), { fov: 50, roll: 0.6 }) },
  ],
  // Shot 5: Low wet-flagstone glide under diagonal rain past glowing lantern streaks toward Mount Li pyramid mound
  5: [
    { f: 637, s: (f) => dolly([-1.35, 1.05, -6.2], [0.15, 2.75, 24.0], pushK(f, 637, 0.0044), { fov: 48, roll: -1.3 }) },
  ],
  // Shot 6: 1974 MAR 29 flip-calendar micro-prop glide into circular dry well -> pickaxe strike & shocked farmers
  6: [
    { f: 705, s: (f) => dolly([-0.58, 0.82, -3.28], [-1.26, 0.42, -2.05], pushK(f, 705, 0.0020), { fov: 40, roll: -0.7 }) },
    { f: 735, dur: 34, s: (f) => dolly([0.32, 1.32, -3.55], [-0.05, 0.35, 0.35], pushK(f, 735, 0.0022), { fov: 48, roll: 0.8 }) },
    { f: 798, dur: 22, s: (f) => dolly([0.18, 0.96, -2.75], [-0.12, 0.22, 0.20], pushK(f, 798, 0.0026, 0.0045, 14), { fov: 45, roll: -1.0 }) },
  ],
  // Shot 7: Through reflective museum glass overlooking exposed Pit 1 -> glide to full SEALED 210 BCE sign & untouched mound
  7: [
    { f: 851, s: (f) => dolly([-2.35, 1.72, -1.65], [-1.25, 1.18, 4.8], pushK(f, 851, 0.0020), { fov: 46, roll: -0.6 }) },
    { f: 944, dur: 34, s: (f) => dolly([4.25, 1.88, 0.85], [6.20, 2.38, 11.5], pushK(f, 944, 0.0024), { fov: 48, roll: 0.6 }) },
  ],
};

export const KICKS: [number, number][] = [
  [F_CROSSBOW, 0.14],
  [F_STORM, 0.22],
  [F_STRIKE, 0.26],
];

export const camAt = (id: number, f: number): Cam => {
  const c = runKeys(CAMS[id] ?? CAMS[1], f);
  let dx = 0, dy = 0, dr = 0;
  for (const [kf, amp] of KICKS) {
    const k = f - kf;
    if (k >= 0 && k < 7) {
      const s = (k % 2 ? -1 : 1) * amp * Math.exp(-k * 0.42);
      dx += s * 0.35;
      dy += s * 0.22;
      dr += s * 3.2;
    }
  }
  return {
    pos: [c.pos[0] + dx, c.pos[1] + dy, c.pos[2]],
    look: [c.look[0] + dx * 0.3, c.look[1] + dy * 0.3, c.look[2]],
    fov: c.fov,
    roll: c.roll + dr,
  };
};

export type Dof = { cInf: number; focus?: (f: number) => V3 };
export const dofAt = (f: number): Dof => {
  if (f < 167) return { cInf: 2.4, focus: () => [0.0, 1.2, 0.35] };
  if (f >= 167 && f < 348) return { cInf: 1.6, focus: () => [0.1, -0.3, 4.8] };
  if (f >= 348 && f < 495) return { cInf: 2.8, focus: () => (f < 394 ? [-0.72, 1.22, 0.0] : [0.05, 1.18, 0.05]) };
  if (f >= 495 && f < 637) return { cInf: 2.2, focus: () => (f < 560 ? [-0.25, 0.95, -2.0] : [0.0, 0.65, 6.2]) };
  if (f >= 637 && f < 705) return { cInf: 1.6, focus: () => [0.0, 1.8, 12.0] };
  if (f >= 705 && f < 851) return { cInf: 2.4, focus: () => (f < 735 ? [-1.26, 0.42, -2.05] : [-0.12, 0.22, 0.20]) };
  if (f >= 851) return { cInf: 2.2, focus: () => (f < 944 ? [-1.25, 1.18, 4.2] : [6.20, 2.38, 10.2]) };
  return { cInf: 2.0 };
};

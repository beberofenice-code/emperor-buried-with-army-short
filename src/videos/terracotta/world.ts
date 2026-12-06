// Unified Three.js scene controller for "The Emperor Who Was Buried With an Army" (Hybrid 2.5D).
import * as THREE from "three";
import { buildAllSets, BuiltSets } from "./build";
import { ctex } from "./paint";
import { LIGHTS, LOOK, LightMode, PresetId, resolveLightMode } from "./lights";
import { getPresetEnvMap } from "./envmap";
import { TONE, CHAR, untone } from "./shade";
import { NOINK } from "./ink";
import { CHAR_CEL_UNIFORMS } from "./rig25d";
import { F_CROSSBOW, F_STRIKE, F_WEAPONS, SHOTS, camAt, clamp01, smooth } from "./story";

const discTex = () =>
  ctex(
    "sunDisc",
    128,
    128,
    (g) => {
      const gr = g.createRadialGradient(64, 64, 48, 64, 64, 64);
      gr.addColorStop(0, "rgba(255,255,255,1)");
      gr.addColorStop(0.84, "rgba(255,244,210,0.92)");
      gr.addColorStop(1, "rgba(255,220,160,0)");
      g.fillStyle = gr;
      g.fillRect(0, 0, 128, 128);
    },
    false
  );

const haloTex = () =>
  ctex(
    "sunHalo",
    256,
    256,
    (g) => {
      const im = g.createImageData(256, 256);
      for (let y = 0; y < 256; y++) {
        for (let x = 0; x < 256; x++) {
          const u = Math.hypot(x - 127.5, y - 127.5) / 128;
          const a =
            (0.60 * Math.exp(-((u / 0.24) ** 2)) + 0.36 * Math.exp(-((u / 0.58) ** 2))) *
            (1 - Math.min(1, Math.max(0, (u - 0.78) / 0.22)));
          const i = (y * 256 + x) * 4;
          im.data[i] = im.data[i + 1] = im.data[i + 2] = 255;
          im.data[i + 3] = Math.round(255 * Math.min(1, a));
        }
      }
      g.putImageData(im, 0, 0);
    },
    false
  );

export class World {
  root = new THREE.Group();
  private sets: BuiltSets;
  private hemi: THREE.HemisphereLight;
  private sun: THREE.DirectionalLight;
  private fill: THREE.DirectionalLight;
  private warmSpill: THREE.PointLight;
  private sky: THREE.Mesh;
  private skyMat: THREE.ShaderMaterial;
  private fog = new THREE.Fog("#9ad0ff", 45, 320);
  private sunDisc: THREE.Sprite;
  private sunHalo: THREE.Sprite;
  private sunCache = new Map<number, THREE.Vector3>();
  private lastPreset: PresetId | null = null;
  private tmpUp = new THREE.Vector3(0, 1, 0);
  private tmpTarget = new THREE.Vector3();

  constructor() {
    const R = this.root;
    this.skyMat = new THREE.ShaderMaterial({
      uniforms: {
        c0: { value: new THREE.Color() },
        c1: { value: new THREE.Color() },
        c2: { value: new THREE.Color() },
        c3: { value: new THREE.Color() },
        c4: { value: new THREE.Color() },
        e: { value: new THREE.Vector4() },
        uGain: { value: 0.94 },
      },
      vertexShader:
        "varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: /* glsl */ `
        uniform vec3 c0, c1, c2, c3, c4;
        uniform vec4 e;
        uniform float uGain;
        varying vec3 vP;
        void main() {
          float el = asin(clamp(normalize(vP).y, -1.0, 1.0));
          vec3 c = mix(c0, c1, smoothstep(-0.04, e.x, el));
          c = mix(c, c2, smoothstep(e.x, e.y, el));
          c = mix(c, c3, smoothstep(e.y, e.z, el));
          c = mix(c, c4, smoothstep(e.z, e.w, el));
          gl_FragColor = vec4(c * uGain, 1.0);
        }
      `,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 48, 24), this.skyMat);
    this.sky.renderOrder = -2;
    this.sky.frustumCulled = false;
    this.sky.layers.set(NOINK);
    R.add(this.sky);

    this.sunDisc = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: discTex(), color: new THREE.Color(4.5, 3.2, 1.8), fog: false, depthWrite: false, toneMapped: false })
    );
    this.sunHalo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: haloTex(),
        color: new THREE.Color(1.4, 0.82, 0.42),
        fog: false,
        depthWrite: false,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
      })
    );
    this.sunDisc.renderOrder = -1;
    this.sunHalo.renderOrder = -0.5;
    for (const m of [this.sunDisc, this.sunHalo]) {
      m.frustumCulled = false;
      m.layers.set(NOINK);
      R.add(m);
    }

    this.hemi = new THREE.HemisphereLight("#bfe0ff", "#5b7d48", 0.85);
    this.sun = new THREE.DirectionalLight("#fff6df", 3.0);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 1.5;
    this.sun.shadow.camera.far = 120;
    this.sun.shadow.camera.left = -22;
    this.sun.shadow.camera.right = 22;
    this.sun.shadow.camera.top = 22;
    this.sun.shadow.camera.bottom = -22;
    this.fill = new THREE.DirectionalLight("#7faeff", 0.55);
    this.warmSpill = new THREE.PointLight("#ff9e3d", 0, 20, 1.4);
    R.add(this.hemi, this.sun, this.sun.target, this.fill, this.fill.target, this.warmSpill);

    this.sets = buildAllSets(R);
  }

  private sunDirFor(id: number): THREE.Vector3 {
    let dir = this.sunCache.get(id);
    if (!dir) {
      const s = SHOTS[id - 1] ?? SHOTS[0];
      const L = LIGHTS[s.light];
      const az = ((s.sunAz ?? L.az) * Math.PI) / 180;
      const el = ((s.sunEl ?? L.el) * Math.PI) / 180;
      const c0 = camAt(id, s.a);
      const fw = new THREE.Vector3(c0.look[0] - c0.pos[0], 0, c0.look[2] - c0.pos[2]).normalize();
      if (fw.lengthSq() < 1e-4) fw.set(0, 0, 1);
      const rt = new THREE.Vector3().crossVectors(fw, this.tmpUp).normalize();
      const horiz = fw.clone().multiplyScalar(Math.cos(az)).addScaledVector(rt, Math.sin(az));
      dir = horiz.multiplyScalar(Math.cos(el)).addScaledVector(this.tmpUp, Math.sin(el)).normalize();
      this.sunCache.set(id, dir);
    }
    return dir;
  }

  private applyLight(light: LightMode, setId: string, sdir: THREE.Vector3, scene: THREE.Scene, gl?: THREE.WebGLRenderer) {
    const preset = resolveLightMode(light);
    const L = LIGHTS[preset];
    const K = LOOK[preset];

    TONE.uLitCol.value.set(...L.lit);
    TONE.uShadeCol.value.set(...L.shade);
    TONE.uShadeLift.value.set(...L.lift);
    TONE.uLambert.value = L.lambert;
    TONE.uSideK.value = L.sideK;
    TONE.uTerm.value = L.term;
    TONE.uBounce.value.set(...K.bounce);
    TONE.uSat.value = K.sat;

    CHAR.uCharTint.value.set(...L.charTint);
    CHAR.uCharShade.value = L.charShade;
    CHAR.uGrad.value = L.charGrad;
    CHAR.uBodyGrad.value = L.bodyGrad;
    CHAR.uSideTint.value.set(...L.sideTint);

    this.hemi.color.set(L.sky);
    this.hemi.groundColor.set(L.ground);
    this.hemi.intensity = L.hemiI;
    this.sun.color.set(L.sunCol);
    this.sun.intensity = L.sunI;
    this.sun.shadow.bias = L.bias;
    this.sun.shadow.normalBias = L.normalBias;
    this.fill.color.set(L.fillCol);
    this.fill.intensity = L.fillI;

    this.warmSpill.color.set(L.warmSpillCol);
    this.warmSpill.intensity =
      preset === "night_warm_spill" ? L.warmSpillI * 2.8 : preset === "rain_overcast" ? 1.5 : 0;
    if (setId === "workshop_night") this.warmSpill.position.set(0.0, 1.9, 1.8);
    else if (setId === "tomb_night") this.warmSpill.position.set(0.0, 2.5, 2.2);
    else this.warmSpill.position.set(0.0, 2.3, -1.2);

    CHAR_CEL_UNIFORMS.uSunDir.value.copy(sdir);
    CHAR_CEL_UNIFORMS.uTint.value.set(...L.charTint);
    CHAR_CEL_UNIFORMS.uShadeCol.value.setRGB(
      Math.min(1, L.shade[0] * 1.9 + 0.25),
      Math.min(1, L.shade[1] * 1.9 + 0.25),
      Math.min(1, L.shade[2] * 1.9 + 0.28)
    );
    CHAR_CEL_UNIFORMS.uRimCol.value.set(L.charRimCol);
    CHAR_CEL_UNIFORMS.uRimStrength.value = L.charRimStrength;
    CHAR_CEL_UNIFORMS.uWarmPos.value.copy(this.warmSpill.position);
    CHAR_CEL_UNIFORMS.uWarmCol.value.set(L.warmSpillCol);
    CHAR_CEL_UNIFORMS.uWarmIntensity.value = preset === "night_warm_spill" ? 2.8 : 0.0;
    CHAR_CEL_UNIFORMS.uExposureGain.value = preset === "daylight_vivid" ? 1.18 : 1.08;

    if (gl && this.lastPreset !== preset) {
      scene.environment = getPresetEnvMap(gl, preset);
      this.lastPreset = preset;
    }
    (scene as unknown as { environmentIntensity?: number }).environmentIntensity = L.envIntensity;

    untone(L.fog, this.fog.color);
    this.fog.near = preset === "dusk_purple_gold" ? 80 : L.fogNear;
    this.fog.far = preset === "dusk_purple_gold" ? 280 : L.fogFar;
    scene.fog = this.fog;

    const u = this.skyMat.uniforms;
    K.sky.c.forEach((hex, idx) => untone(hex, u[`c${idx}`].value));
    u.e.value.set(
      (K.sky.e[1] * Math.PI) / 180,
      (K.sky.e[2] * Math.PI) / 180,
      (K.sky.e[3] * Math.PI) / 180,
      (K.sky.e[4] * Math.PI) / 180
    );
    u.uGain.value = preset === "daylight_vivid" ? 0.86 : preset === "dusk_purple_gold" ? 0.72 : 0.82;
  }

  private animateProps(f: number, setId: string) {
    const d = this.sets.dyn;
    const blink = f % 95 >= 91 ? 1 : 0;

    if (setId === "parade_dusk") {
      const zRoll = -0.7 + clamp01(f / 167) * 2.2;
      d.chariot.group.position.set(0, Math.sin(f * 0.45) * 0.015, zRoll);
      d.chariot.setWheelSpin(f * 0.16);
      d.chariot.setTrot(f * 0.34);
      const [dx, dy, dz] = d.chariot.driverStandPos;
      d.emperor1.pose({
        pos: [dx, dy, dz],
        mode: "stand",
        yaw: 0.48 + Math.sin(f * 0.04) * 0.05,
        headYaw: 0.16 + Math.sin(f * 0.05) * 0.05,
        expr: f > 80 ? "smug" : "stern",
        lookX: 0.15,
        blink,
        handL: [-0.22, 0.78, 0.36],
        handR: [0.22, 0.78, 0.36],
      });
    } else if (setId === "pit_day") {
      d.emperor2.pose({
        pos: [8.4, 0.36, 3.8],
        mode: "stand",
        yaw: -1.45,
        headYaw: -0.15 + Math.sin(f * 0.04) * 0.08,
        expr: "stern",
        blink,
        handL: [-0.22, 0.78, 0.25],
        handR: [0.22, 0.92 + Math.sin(f * 0.06) * 0.04, 0.34],
      });
      const wp = (f * 0.04) % 1;
      d.workers[0].pose({
        pos: [-5.1, -1.6 + Math.sin(f * 0.05) * 0.12, -2.8 + Math.sin(f * 0.03) * 0.6],
        mode: "stand",
        yaw: Math.PI - 0.3,
        expr: "focused",
        sweat: true,
        walkPhase: wp,
        blink,
      });
      d.workers[1].pose({
        pos: [-1.7, -3.0, -3.4 + Math.cos(f * 0.04) * 0.9],
        mode: "stand",
        yaw: Math.PI + 0.35,
        expr: "nervous",
        sweat: true,
        walkPhase: (wp + 0.35) % 1,
        blink,
      });
      d.workers[2].pose({
        pos: [1.7, -3.0, -3.2],
        mode: "stand",
        yaw: Math.PI - 0.45,
        expr: "focused",
        lean: 0.12,
        handL: [-0.18, 0.78, 0.34],
        handR: [0.18, 0.84 + Math.sin(f * 0.22) * 0.06, 0.34],
        blink,
      });
      d.workers[3].pose({
        pos: [8.4, 0.0, -1.2 + Math.sin(f * 0.035) * 1.0],
        mode: "stand",
        yaw: -1.6,
        expr: "pained",
        sweat: true,
        walkPhase: (wp + 0.6) % 1,
        blink,
      });
    } else if (setId === "workshop_night") {
      // Three unique painted warriors tightly composed so all 3 faces + gleaming bronze sword + paint pots read cleanly
      d.heroGeneral.pose({
        pos: [-0.76, 0.24, 0.0],
        mode: "stand",
        yaw: 0.14,
        headYaw: 0.06 + Math.sin(f * 0.035) * 0.04,
        expr: "stern",
        handL: [-0.22, 0.65, 0.18],
        handR: [0.24, 0.68, 0.18],
      });
      d.heroArcher.pose({
        pos: [0.0, 0.24, -0.10],
        mode: "stand",
        yaw: 0.02,
        headYaw: -0.04,
        expr: "focused",
        handL: [-0.20, 0.88, 0.36],
        handR: [0.22, 0.84, 0.28],
      });
      const liftSword = smooth((f - F_WEAPONS + 18) / 28);
      d.heroSwordsman.pose({
        pos: [0.76, 0.24, 0.04],
        mode: "stand",
        yaw: -0.22,
        headYaw: -0.08,
        expr: "smug",
        handL: [-0.20, 0.64, 0.16],
        handR: [0.08, 0.78 + liftSword * 0.22, 0.38],
        propRot: [-0.22, 0.12, 0.44 - liftSword * 0.18],
      });
    } else if (setId === "tomb_night") {
      d.mercury.update(f);
      const tw = f >= F_CROSSBOW && f < F_CROSSBOW + 24 ? Math.sin((f - F_CROSSBOW) * 1.2) * Math.exp(-(f - F_CROSSBOW) * 0.15) : 0;
      d.crossbow.setTwitch(tw * 6.0);
    } else if (setId === "mound_rain") {
      d.rain.update(f);
    } else if (setId === "well_day") {
      const pre = clamp01((f - 765) / 22);
      const hit = clamp01((f - 788) / 12);
      const recoil = f >= F_STRIKE ? smooth((f - F_STRIKE) / 14) : 0;

      const rev = f >= F_STRIKE ? 1.0 : 0.35;
      d.buriedHead.scale.setScalar(0.86 + 0.16 * rev);
      d.buriedHead.position.y = f >= F_STRIKE ? -0.40 : -0.52;

      const dustAge = f - F_STRIKE;
      d.dustPuffs.forEach((p, idx) => {
        if (dustAge >= 0 && dustAge < 24) {
          p.visible = true;
          const u = dustAge / 24;
          const a = (idx / d.dustPuffs.length) * Math.PI * 2;
          p.position.set(0.28 + Math.cos(a) * u * 1.15, -0.20 + Math.sin(u * Math.PI) * 0.65, 0.05 + Math.sin(a) * u * 1.15);
          p.scale.setScalar((1 - u * 0.65) * 1.1);
        } else {
          p.visible = false;
        }
      });

      const swingY = 0.78 + pre * 0.32 - hit * 0.36 + recoil * 0.25;
      const swingPitch = 0.65 - pre * 0.45 + hit * 1.15 - recoil * 0.55;
      d.farmerDig.pose({
        pos: [-0.62, -0.45, 0.35],
        mode: "stand",
        yaw: Math.PI - 0.68,
        lean: 0.16 - recoil * 0.24,
        expr: f >= F_STRIKE ? "shock" : "focused",
        sweat: f >= F_STRIKE - 15,
        lookX: 0.2,
        lookY: -0.25,
        blink,
        handL: [-0.14, swingY - 0.05, 0.36],
        handR: [0.16, swingY, 0.38],
        propRot: [swingPitch, 0, -0.18],
      });
      d.farmerWatch.pose({
        pos: [0.95, 0.0, 1.55],
        mode: "stand",
        yaw: Math.PI + 0.42,
        lean: 0.14,
        expr: f >= F_STRIKE + 4 ? "shock" : "neutral",
        sweat: f >= F_STRIKE + 4,
        blink,
        handL: [-0.24, f >= F_STRIKE + 4 ? 1.05 : 0.66, 0.26],
        handR: [0.24, f >= F_STRIKE + 4 ? 1.05 : 0.66, 0.26],
      });
    } else if (setId === "museum_dusk") {
      d.visitor.pose({
        pos: [-1.55, 0.0, 2.55],
        mode: "stand",
        yaw: Math.PI - 0.38,
        headYaw: 0.20 + Math.sin(f * 0.05) * 0.06,
        expr: "shock",
        lookX: 0.18,
        blink,
        handL: [-0.22, 0.66, 0.18],
        handR: [0.22, 0.88, 0.34],
      });
      const pulse = 0.6 + 0.4 * Math.sin(f * 0.35);
      (d.beacon.material as THREE.MeshBasicMaterial).color.setRGB(5.2 * pulse, 2.1 * pulse, 0.3 * pulse);
    }
  }

  update(id: number, f: number, cam: THREE.PerspectiveCamera, scene: THREE.Scene, gl?: THREE.WebGLRenderer): THREE.Vector3 {
    const s = SHOTS[id - 1] ?? SHOTS[0];
    const preset = resolveLightMode(s.light);
    const L = LIGHTS[preset];

    for (const [k, grp] of Object.entries(this.sets.groups)) {
      grp.visible = k === s.set;
    }

    const c = camAt(id, f);
    cam.position.set(...c.pos);
    cam.fov = c.fov;
    cam.updateProjectionMatrix();
    this.tmpTarget.set(...c.look);
    cam.lookAt(this.tmpTarget);
    if (c.roll) cam.rotateZ((c.roll * Math.PI) / 180);
    cam.updateMatrixWorld();

    const sdir = this.sunDirFor(id);
    this.applyLight(s.light, s.set, sdir, scene, gl);

    this.sun.position.copy(this.tmpTarget).addScaledVector(sdir, 44);
    this.sun.target.position.copy(this.tmpTarget);
    this.sun.target.updateMatrixWorld();
    this.fill.position.copy(this.tmpTarget).addScaledVector(sdir, -28).add(new THREE.Vector3(0, 16, 0));
    this.fill.target.position.copy(this.tmpTarget);
    this.fill.target.updateMatrixWorld();

    this.sky.position.copy(cam.position);
    const hasSun = L.sunDisc !== "#000000" && preset !== "rain_overcast" && preset !== "night_warm_spill";
    this.sunDisc.visible = hasSun;
    this.sunHalo.visible = hasSun;
    if (hasSun) {
      this.sunDisc.position.copy(cam.position).addScaledVector(sdir, 780);
      this.sunDisc.scale.set(L.sunDiscScale * 0.74, L.sunDiscScale * 0.74, 1);
      (this.sunDisc.material as THREE.SpriteMaterial).color
        .set(preset === "dusk_purple_gold" ? "#ffbe68" : L.sunDisc)
        .multiplyScalar(preset === "dusk_purple_gold" ? 2.4 : 2.1);
      this.sunHalo.position.copy(cam.position).addScaledVector(sdir, 720);
      this.sunHalo.scale.set(L.sunHaloScale * 0.90, L.sunHaloScale * 0.90, 1);
      const hm = this.sunHalo.material as THREE.SpriteMaterial;
      hm.color
        .set(preset === "dusk_purple_gold" ? "#ff7d3b" : "#ffeec2")
        .multiplyScalar(preset === "dusk_purple_gold" ? 0.85 : 0.55);
      hm.opacity = preset === "dusk_purple_gold" ? 0.44 : 0.45;
    }

    this.animateProps(f, s.set);
    return this.tmpTarget;
  }
}

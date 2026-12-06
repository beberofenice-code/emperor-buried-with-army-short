// Custom 3D props, vehicles, liquid mercury shaders, and Hybrid 2.5D Terracotta Warrior formations
// for "The Emperor Who Was Buried With an Army".
import * as THREE from "three";
import { NOINK } from "./ink";
import { addOutlineHull, CHAR_INK, makeCelCharMat } from "./rig25d";

export type ChariotHandle = {
  group: THREE.Group;
  driverStandPos: [number, number, number];
  setWheelSpin: (rad: number) => void;
  setTrot: (phase: number) => void;
};

/** Glossy clearcoat black-and-vermilion Qin imperial war chariot with spinning bronze spoked wheels & 2 harnessed horses. */
export function buildQinChariot(): ChariotHandle {
  const group = new THREE.Group();

  const lacquerBlack = new THREE.MeshPhysicalMaterial({
    color: "#1b1922",
    roughness: 0.18,
    metalness: 0.14,
    clearcoat: 1.0,
    clearcoatRoughness: 0.06,
    envMapIntensity: 1.45,
  });
  const lacquerRed = new THREE.MeshPhysicalMaterial({
    color: "#b82524",
    roughness: 0.22,
    metalness: 0.10,
    clearcoat: 1.0,
    clearcoatRoughness: 0.07,
    envMapIntensity: 1.4,
  });
  const bronzeMat = new THREE.MeshStandardMaterial({
    color: "#d49e46",
    metalness: 0.88,
    roughness: 0.22,
    envMapIntensity: 1.6,
  });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#4e2e1d", roughness: 0.72 });

  // Chariot floor deck & curved side panels
  const deck = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.12, 1.32), lacquerBlack);
  deck.position.set(0, 0.62, 0);
  deck.castShadow = true;
  deck.receiveShadow = true;
  group.add(deck);

  // Lacquered railings (front, left, right) + gold trim rail
  const frontWall = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.76, 0.10), lacquerRed);
  frontWall.position.set(0, 1.04, 0.62);
  frontWall.castShadow = true;
  const frontTrim = new THREE.Mesh(new THREE.BoxGeometry(1.54, 0.09, 0.13), bronzeMat);
  frontTrim.position.set(0, 1.43, 0.62);
  group.add(frontWall, frontTrim);

  for (const sx of [-1, 1] as const) {
    const side = new THREE.Mesh(new THREE.BoxGeometry(0.10, 0.68, 1.24), lacquerRed);
    side.position.set(sx * 0.72, 1.00, 0.0);
    side.castShadow = true;
    const sTrim = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.08, 1.28), bronzeMat);
    sTrim.position.set(sx * 0.72, 1.36, 0.0);
    group.add(side, sTrim);
  }

  // Axle & spinning 16-spoke bronze wheels
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 2.08, 12), bronzeMat);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 0.62, 0);
  group.add(axle);

  const wheels: THREE.Group[] = [];
  for (const sx of [-1, 1] as const) {
    const wg = new THREE.Group();
    wg.position.set(sx * 0.96, 0.62, 0);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.60, 0.055, 10, 28), lacquerBlack);
    rim.rotation.y = Math.PI / 2;
    rim.castShadow = true;
    const bronzeBand = new THREE.Mesh(new THREE.TorusGeometry(0.635, 0.025, 8, 28), bronzeMat);
    bronzeBand.rotation.y = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.24, 14), bronzeMat);
    hub.rotation.z = Math.PI / 2;
    wg.add(rim, bronzeBand, hub);
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 1.14, 6), bronzeMat);
      spoke.rotation.x = a;
      spoke.castShadow = true;
      wg.add(spoke);
    }
    group.add(wg);
    wheels.push(wg);
  }

  // Imperial canopy umbrella pole + curved lacquered canopy + warm glowing bronze lanterns
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.35, 10), bronzeMat);
  pole.position.set(0, 1.82, -0.58);
  pole.castShadow = true;
  const canopy = new THREE.Mesh(new THREE.ConeGeometry(1.36, 0.40, 16), lacquerRed);
  canopy.position.set(0, 3.02, -0.44);
  canopy.castShadow = true;
  const canopyRim = new THREE.Mesh(new THREE.TorusGeometry(1.34, 0.04, 8, 24), bronzeMat);
  canopyRim.rotation.x = Math.PI / 2;
  canopyRim.position.set(0, 2.83, -0.44);
  const finial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), bronzeMat);
  finial.position.set(0, 3.25, -0.44);
  group.add(pole, canopy, canopyRim, finial);

  // Twin HDR glowing chariot lanterns (hung cleanly at front corners below Emperor's chin)
  const lanternCoreMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.2, 0.6), toneMapped: false });
  for (const sx of [-1, 1] as const) {
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.05, 0.26), bronzeMat);
    arm.position.set(sx * 0.78, 1.24, 0.72);
    const lBody = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.065, 0.18, 8), lanternCoreMat);
    lBody.position.set(sx * 0.86, 1.10, 0.82);
    lBody.layers.set(NOINK);
    const lCap = new THREE.Mesh(new THREE.ConeGeometry(0.10, 0.06, 8), bronzeMat);
    lCap.position.set(sx * 0.86, 1.21, 0.82);
    group.add(arm, lBody, lCap);
  }

  // Draft pole + crossbar yoke
  const draft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.055, 2.65, 8), lacquerBlack);
  draft.rotation.x = Math.PI / 2;
  draft.position.set(0, 0.84, 1.85);
  const yoke = new THREE.Mesh(new THREE.BoxGeometry(1.68, 0.08, 0.10), bronzeMat);
  yoke.position.set(0, 1.15, 3.05);
  group.add(draft, yoke);

  // Two stylized Hybrid 2.5D Qin Warhorses (glossy bronze/terracotta with crisp black inverted-hull outlines)
  const horseMat = makeCelCharMat({ color: "#8c4a32", shadeMix: 0.28, rimScale: 0.9 });
  const maneMat = makeCelCharMat({ color: "#221a18", shadeMix: 0.3 });
  const legMeshes: THREE.Mesh[] = [];
  for (const hx of [-0.62, 0.62] as const) {
    const hg = new THREE.Group();
    hg.position.set(hx, 0, 2.45);
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.82, 10, 18), horseMat);
    body.rotation.x = Math.PI / 2;
    body.position.set(0, 1.06, 0);
    body.castShadow = true;
    body.layers.set(NOINK);
    addOutlineHull(body, 0.015);

    const neck = new THREE.Mesh(new THREE.CapsuleGeometry(0.15, 0.44, 8, 14), horseMat);
    neck.position.set(0, 1.40, 0.50);
    neck.rotation.x = 0.55;
    neck.castShadow = true;
    neck.layers.set(NOINK);
    addOutlineHull(neck, 0.014);

    const head = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.28, 8, 14), horseMat);
    head.position.set(0, 1.62, 0.78);
    head.rotation.x = 1.15;
    head.castShadow = true;
    head.layers.set(NOINK);
    addOutlineHull(head, 0.014);

    const mane = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.42, 0.12), maneMat);
    mane.position.set(0, 1.48, 0.38);
    mane.rotation.x = 0.55;
    mane.layers.set(NOINK);
    addOutlineHull(mane, 0.01, CHAR_INK, true);

    const bridle = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.018, 6, 14), lacquerRed);
    bridle.position.set(0, 1.61, 0.84);
    bridle.rotation.x = 1.15;
    bridle.layers.set(NOINK);

    hg.add(body, neck, head, mane, bridle);

    for (const [lx, lz] of [[-0.14, 0.38], [0.14, 0.38], [-0.14, -0.38], [0.14, -0.38]] as const) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.038, 0.92, 8), horseMat);
      leg.position.set(lx, 0.46, lz);
      leg.castShadow = true;
      leg.layers.set(NOINK);
      addOutlineHull(leg, 0.011);
      hg.add(leg);
      legMeshes.push(leg);
    }
    group.add(hg);
  }

  return {
    group,
    driverStandPos: [0, 0.68, -0.04],
    setWheelSpin: (rad: number) => {
      for (const w of wheels) w.rotation.x = rad;
    },
    setTrot: (phase: number) => {
      for (let i = 0; i < legMeshes.length; i++) {
        const s = i % 2 === 0 ? 1 : -1;
        legMeshes[i].rotation.x = Math.sin(phase + s * 1.1) * 0.28;
      }
    },
  };
}

/** Fast Hybrid 2.5D Terracotta Warrior formation builder (clay or painted mineral pigments + black inverted-hull outlines). */
export function buildWarriorFormation(opts: {
  positions: [number, number, number, number][]; // [x, y, z, yaw]
  painted?: boolean;
  scale?: number;
  withSpears?: boolean;
  seed?: number;
}): THREE.Group {
  const { positions, painted = false, scale = 0.96, withSpears = true, seed = 42 } = opts;
  const grp = new THREE.Group();

  let s = seed * 9301 + 49297;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  const paintedPalettes = [
    { head: "#d49170", body: "#b8312b", armor: "#252936", bun: "#1e1718" },
    { head: "#cf8c6b", body: "#1d6e5c", armor: "#2b2f3c", bun: "#231a18" },
    { head: "#d69473", body: "#264e8c", armor: "#382b24", bun: "#1c1514" },
    { head: "#cc8665", body: "#8c5b2b", armor: "#26252c", bun: "#241b18" },
  ];
  const clayPalettes = [
    { head: "#bf7454", body: "#9c593e", armor: "#6d3d2c", bun: "#4d2b1f" },
    { head: "#b56c4d", body: "#8e5138", armor: "#5e3526", bun: "#47271c" },
    { head: "#c77d5c", body: "#a66246", armor: "#734230", bun: "#522f22" },
  ];

  // Shared geometries for fast rendering
  const headGeo = new THREE.SphereGeometry(1, 20, 14);
  headGeo.scale(0.31, 0.30, 0.27);
  const torsoGeo = new THREE.CapsuleGeometry(0.185, 0.24, 8, 18);
  torsoGeo.scale(1.06, 1.0, 0.88);
  const bunGeo = new THREE.SphereGeometry(0.105, 10, 8);
  const limbGeo = new THREE.CylinderGeometry(0.023, 0.023, 0.48, 6);
  const shaftGeo = new THREE.CylinderGeometry(0.015, 0.015, 1.62, 6);
  const tipGeo = new THREE.ConeGeometry(0.04, 0.22, 5);
  const limbMat = new THREE.MeshBasicMaterial({ color: CHAR_INK });
  const woodMat = makeCelCharMat({ color: "#4e301d", shadeMix: 0.25 });
  const tipMat = new THREE.MeshStandardMaterial({ color: "#cfa14e", metalness: 0.86, roughness: 0.24 });

  // Face canvas textures (3 variants so every soldier looks subtly distinct)
  const faceMats = [0, 1, 2].map((v) => {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const g = cv.getContext("2d")!;
    g.strokeStyle = CHAR_INK;
    g.fillStyle = CHAR_INK;
    g.lineWidth = 7;
    g.lineCap = "round";
    // Eyes
    if (v === 0) {
      g.beginPath(); g.arc(44, 56, 6, 0, Math.PI); g.fill();
      g.beginPath(); g.arc(84, 56, 6, 0, Math.PI); g.fill();
      g.beginPath(); g.moveTo(32, 46); g.lineTo(54, 50); g.moveTo(74, 50); g.lineTo(96, 46); g.stroke();
    } else if (v === 1) {
      g.beginPath(); g.moveTo(34, 54); g.lineTo(54, 54); g.moveTo(74, 54); g.lineTo(94, 54); g.stroke();
      g.beginPath(); g.moveTo(34, 42); g.lineTo(54, 46); g.moveTo(74, 46); g.lineTo(94, 42); g.stroke();
    } else {
      g.beginPath(); g.ellipse(44, 56, 5, 7, 0, 0, Math.PI * 2); g.ellipse(84, 56, 5, 7, 0, 0, Math.PI * 2); g.fill();
      g.beginPath(); g.moveTo(34, 44); g.lineTo(54, 42); g.moveTo(74, 42); g.lineTo(94, 44); g.stroke();
    }
    // Stoic mouth + optional carved mustache
    g.beginPath(); g.moveTo(52, 82); g.lineTo(76, 80); g.stroke();
    if (v !== 2) {
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(64, 72); g.quadraticCurveTo(46, 70, 42, 84);
      g.moveTo(64, 72); g.quadraticCurveTo(82, 70, 86, 84);
      g.stroke();
    }
    const tx = new THREE.CanvasTexture(cv);
    tx.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthWrite: false });
  });
  const faceGeo = new THREE.SphereGeometry(1, 14, 10, Math.PI / 2 - 0.65, 1.3, Math.PI / 2 - 0.55, 1.1);
  faceGeo.scale(0.316, 0.306, 0.276);

  const palList = painted ? paintedPalettes : clayPalettes;
  const matPairs = palList.map((p) => ({
    head: makeCelCharMat({ color: p.head, shadeMix: 0.22, isHead: true }),
    body: makeCelCharMat({ color: p.body, shadeMix: 0.30 }),
    bun: makeCelCharMat({ color: p.bun, shadeMix: 0.3 }),
  }));

  positions.forEach(([x, y, z, yaw], idx) => {
    const mp = matPairs[idx % matPairs.length];
    const wg = new THREE.Group();
    wg.position.set(x, y, z);
    wg.rotation.y = yaw;
    wg.scale.setScalar(scale * (0.96 + rand() * 0.08));

    const torso = new THREE.Mesh(torsoGeo, mp.body);
    torso.position.y = 0.72;
    torso.castShadow = true;
    torso.layers.set(NOINK);
    addOutlineHull(torso, 0.0155);

    const head = new THREE.Mesh(headGeo, mp.head);
    head.position.y = 1.24;
    head.castShadow = true;
    head.layers.set(NOINK);
    addOutlineHull(head, 0.0165);

    const face = new THREE.Mesh(faceGeo, faceMats[idx % faceMats.length]);
    face.position.y = 1.24;
    face.renderOrder = 2;
    face.layers.set(NOINK);

    const bun = new THREE.Mesh(bunGeo, mp.bun);
    bun.position.set(idx % 3 === 0 ? 0.13 : 0, 1.54, idx % 3 === 0 ? 0.01 : -0.03);
    bun.layers.set(NOINK);
    addOutlineHull(bun, 0.012);

    const legL = new THREE.Mesh(limbGeo, limbMat);
    legL.position.set(-0.09, 0.24, 0);
    legL.layers.set(NOINK);
    const legR = new THREE.Mesh(limbGeo, limbMat);
    legR.position.set(0.09, 0.24, 0);
    legR.layers.set(NOINK);
    const armL = new THREE.Mesh(limbGeo, limbMat);
    armL.position.set(-0.22, 0.68, 0.06);
    armL.rotation.set(-0.18, 0, 0.12);
    armL.layers.set(NOINK);
    const armR = new THREE.Mesh(limbGeo, limbMat);
    armR.position.set(0.22, 0.68, 0.10);
    armR.rotation.set(-0.45, 0, -0.10);
    armR.layers.set(NOINK);

    wg.add(torso, head, face, bun, legL, legR, armL, armR);

    if (withSpears && idx % 2 === 0) {
      const shaft = new THREE.Mesh(shaftGeo, woodMat);
      shaft.position.set(0.26, 0.85, 0.20);
      shaft.rotation.x = 0.08;
      shaft.layers.set(NOINK);
      addOutlineHull(shaft, 0.008, CHAR_INK, true);
      const tip = new THREE.Mesh(tipGeo, tipMat);
      tip.position.set(0.26, 1.72, 0.26);
      tip.rotation.x = 0.08;
      tip.layers.set(NOINK);
      wg.add(shaft, tip);
    }

    grp.add(wg);
  });

  return grp;
}

/** Rigged automatic bronze crossbow trap on stone pedestal (Shot 4 OTS foreground anchor). */
export function buildCrossbowTrap(): { group: THREE.Group; setTwitch: (t: number) => void } {
  const group = new THREE.Group();
  const stoneMat = new THREE.MeshStandardMaterial({ color: "#3d3f4a", roughness: 0.85 });
  const woodMat = new THREE.MeshStandardMaterial({ color: "#522b18", roughness: 0.62 });
  const bronzeMat = new THREE.MeshStandardMaterial({ color: "#d6a044", metalness: 0.88, roughness: 0.18, envMapIntensity: 1.6 });
  const wireMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.2, 1.6, 0.7), toneMapped: false });

  const ped = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.78, 0.56), stoneMat);
  ped.position.y = 0.39;
  ped.castShadow = true;
  ped.receiveShadow = true;
  group.add(ped);

  const turret = new THREE.Group();
  turret.position.set(0, 0.86, 0);
  const stock = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.10, 0.92), woodMat);
  const prod = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.032, 8, 22, Math.PI * 0.72), bronzeMat);
  prod.rotation.x = Math.PI / 2;
  prod.rotation.z = Math.PI * 0.14;
  prod.position.set(0, 0.02, 0.02);
  const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.72, 6), bronzeMat);
  bolt.rotation.x = Math.PI / 2;
  bolt.position.set(0, 0.075, 0.22);
  const tip = new THREE.Mesh(new THREE.ConeGeometry(0.030, 0.10, 4), bronzeMat);
  tip.rotation.x = Math.PI / 2;
  tip.position.set(0, 0.075, 0.60);
  const wireL = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.54, 4), wireMat);
  wireL.rotation.z = Math.PI / 2;
  wireL.rotation.y = 0.52;
  wireL.position.set(-0.22, 0.04, 0.08);
  const wireR = wireL.clone();
  wireR.rotation.y = -0.52;
  wireR.position.x = 0.22;
  turret.add(stock, prod, bolt, tip, wireL, wireR);
  group.add(turret);

  // Taut ground tripwire
  const trip = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 3.6, 4), wireMat);
  trip.rotation.z = Math.PI / 2;
  trip.position.set(1.2, 0.22, 0.25);
  trip.layers.set(NOINK);
  group.add(trip);

  return {
    group,
    setTwitch: (t: number) => {
      turret.rotation.y = Math.sin(t) * 0.045;
      turret.rotation.x = Math.cos(t * 1.4) * 0.02;
    },
  };
}

/** Shimmering, flowing reflective liquid mercury river shader (Shot 4 inner tomb map of China). */
export function buildMercuryRiver(width = 2.6, length = 16): { mesh: THREE.Mesh; update: (frame: number) => void } {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      varying vec2 vUv;
      float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123); }
      float noise(vec2 p) {
        vec2 i = floor(p), f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1,0)), f.x), mix(hash(i + vec2(0,1)), hash(i + vec2(1,1)), f.x), f.y);
      }
      void main() {
        // Winding river mask inside plane
        float meander = sin(vUv.y * 8.5) * 0.16 + cos(vUv.y * 4.2) * 0.08;
        float dist = abs(vUv.x - 0.5 - meander);
        float riverMask = smoothstep(0.32, 0.23, dist);
        if (riverMask < 0.02) discard;

        // Flowing liquid-metal mercury ripples & bright HDR specular filaments
        vec2 flowUv = vec2(vUv.x * 5.0 - meander * 3.0, vUv.y * 12.0 - uTime * 0.85);
        float w1 = noise(flowUv);
        float w2 = noise(flowUv * 2.3 + vec2(uTime * 0.2, -uTime * 1.1));
        float wave = w1 * 0.6 + w2 * 0.4;

        vec3 baseMetal = mix(vec3(0.42, 0.52, 0.66), vec3(0.86, 0.94, 1.05), smoothstep(0.30, 0.72, wave));
        // Warm oil-lamp gold reflection bounce along edges + brilliant white-silver mercury gleam
        float spec = pow(smoothstep(0.62, 0.92, wave), 3.0) * 1.85;
        vec3 warmEdge = vec3(1.15, 0.72, 0.32) * smoothstep(0.18, 0.30, dist) * 0.45;
        vec3 col = baseMetal + vec3(spec * 0.85, spec * 0.95, spec * 1.15) + warmEdge;
        gl_FragColor = vec4(col, riverMask);
      }
    `,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });

  const geo = new THREE.PlaneGeometry(width, length, 1, 1);
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.layers.set(NOINK);
  mesh.renderOrder = 2;
  return {
    mesh,
    update: (f: number) => {
      mat.uniforms.uTime.value = f / 30;
    },
  };
}

/** Wet or dry weathered stone flagstone spirit road for Qin mausoleum / rainy Mount Li mound. */
export function buildFlagstoneRoad(opts: { width?: number; length?: number; wet?: boolean } = {}): THREE.Group {
  const { width = 7.6, length = 85, wet = false } = opts;
  const grp = new THREE.Group();

  const cv = document.createElement("canvas");
  cv.width = 512; cv.height = 512;
  const g = cv.getContext("2d")!;
  g.fillStyle = wet ? "#232a36" : "#6c645a";
  g.fillRect(0, 0, 512, 512);
  const rows = 8, rh = 512 / rows;
  let s = 303;
  const rand = () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
  for (let r = 0; r < rows; r++) {
    let x = (r % 2) * -42;
    while (x < 512) {
      const w = 78 + rand() * 58;
      const v = Math.round((wet ? 44 : 118) + rand() * 34);
      g.fillStyle = wet ? `rgb(${v - 4},${v},${v + 12})` : `rgb(${v + 14},${v + 4},${v - 8})`;
      g.fillRect(x + 3, r * rh + 3, w - 6, rh - 6);
      g.strokeStyle = wet ? "#121720" : "#443d35";
      g.lineWidth = 4;
      g.strokeRect(x + 3, r * rh + 3, w - 6, rh - 6);
      x += w;
    }
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, Math.round(length / 7));

  const mat = wet
    ? new THREE.MeshPhysicalMaterial({
        map: tex,
        roughness: 0.22,
        metalness: 0.14,
        clearcoat: 0.96,
        clearcoatRoughness: 0.08,
        envMapIntensity: 1.55,
      })
    : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.88 });

  const road = new THREE.Mesh(new THREE.PlaneGeometry(width, length).rotateX(-Math.PI / 2), mat);
  road.receiveShadow = true;
  grp.add(road);
  return grp;
}

/** Partially unearthed ochre Terracotta Warrior oval head emerging from 1974 well dirt! */
export function buildBuriedClayHead(): THREE.Group {
  const g = new THREE.Group();
  const clayMat = makeCelCharMat({ color: "#bf7352", shadeMix: 0.24, isHead: true });
  const bunMat = makeCelCharMat({ color: "#5e3626", shadeMix: 0.28 });

  const head = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 20), clayMat);
  head.scale.set(0.28, 0.27, 0.25);
  head.position.set(0, 0.16, 0);
  head.rotation.set(-0.35, 0.25, 0.12);
  head.castShadow = true;
  head.layers.set(NOINK);
  addOutlineHull(head, 0.016);

  const bun = new THREE.Mesh(new THREE.SphereGeometry(0.095, 14, 12), bunMat);
  bun.position.set(0.11, 0.41, -0.09);
  bun.layers.set(NOINK);
  addOutlineHull(bun, 0.012);

  // Carved terracotta eyes & stoic brow
  const cv = document.createElement("canvas");
  cv.width = 256; cv.height = 256;
  const ctx = cv.getContext("2d")!;
  ctx.strokeStyle = CHAR_INK;
  ctx.fillStyle = CHAR_INK;
  ctx.lineWidth = 11;
  ctx.lineCap = "round";
  ctx.beginPath(); ctx.ellipse(90, 122, 10, 13, 0, 0, Math.PI * 2); ctx.ellipse(166, 122, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(64, 96); ctx.lineTo(108, 102); ctx.moveTo(148, 102); ctx.lineTo(192, 96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(106, 168); ctx.lineTo(150, 164); ctx.stroke();
  const fTex = new THREE.CanvasTexture(cv);
  fTex.colorSpace = THREE.SRGBColorSpace;
  const patch = new THREE.Mesh(
    new THREE.SphereGeometry(1, 20, 14, Math.PI / 2 - 0.65, 1.3, Math.PI / 2 - 0.55, 1.1),
    new THREE.MeshBasicMaterial({ map: fTex, transparent: true, depthWrite: false })
  );
  patch.scale.set(0.286, 0.276, 0.256);
  patch.position.copy(head.position);
  patch.rotation.copy(head.rotation);
  patch.renderOrder = 2;
  patch.layers.set(NOINK);

  // Dirt mounds around collar
  const dirtMat = new THREE.MeshStandardMaterial({ color: "#784830", roughness: 0.94 });
  for (const [dx, dz, rx] of [[-0.22, 0.14, 0.22], [0.24, 0.08, 0.20], [0.02, 0.22, 0.25]] as const) {
    const clod = new THREE.Mesh(new THREE.DodecahedronGeometry(rx, 0), dirtMat);
    clod.scale.set(1.2, 0.55, 1.0);
    clod.position.set(dx, 0.04, dz);
    clod.receiveShadow = true;
    g.add(clod);
  }

  g.add(head, bun, patch);
  return g;
}

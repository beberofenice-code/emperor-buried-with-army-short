// Modular 3D set builders for "The Emperor Who Was Buried With an Army" (Hybrid 2.5D style).
import * as THREE from "three";
import { NOINK } from "./ink";
import { HeroRig25D } from "./rig25d";
import { makeWindshieldGlassTex } from "./vehicles";
import {
  addPainterlyTrees,
  addWetLightStreak,
  buildDeskFlipCalendar,
  buildInstancedGrass,
  buildRainStreaks,
  buildRoadSign,
  buildStylizedClouds,
  RainHandle,
} from "./env_props";
import {
  buildBuriedClayHead,
  buildCrossbowTrap,
  buildFlagstoneRoad,
  buildMercuryRiver,
  buildQinChariot,
  buildWarriorFormation,
  ChariotHandle,
} from "./terracotta_props";
import type { SetId } from "./story";

export type BuiltSets = {
  groups: Record<SetId, THREE.Group>;
  dyn: {
    chariot: ChariotHandle;
    emperor1: HeroRig25D;
    emperor2: HeroRig25D;
    workers: HeroRig25D[];
    heroGeneral: HeroRig25D;
    heroArcher: HeroRig25D;
    heroSwordsman: HeroRig25D;
    crossbow: { group: THREE.Group; setTwitch: (t: number) => void };
    mercury: { mesh: THREE.Mesh; update: (frame: number) => void };
    rain: RainHandle;
    farmerDig: HeroRig25D;
    farmerWatch: HeroRig25D;
    buriedHead: THREE.Group;
    dustPuffs: THREE.Mesh[];
    visitor: HeroRig25D;
    beacon: THREE.Mesh;
  };
};

export function buildAllSets(root: THREE.Object3D): BuiltSets {
  const groups = {} as Record<SetId, THREE.Group>;
  const bronzeMat = new THREE.MeshStandardMaterial({ color: "#684e2c", metalness: 0.72, roughness: 0.35 });
  const flameMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.5, 2.1, 0.5), toneMapped: false });
  const timberMat = new THREE.MeshStandardMaterial({ color: "#5c3b24", roughness: 0.84 });

  // ------------------------------------------------------------------
  // 1) parade_dusk (Shot 1 — dusk_purple_gold: Qin chariot + 8,000 painted warriors)
  // ------------------------------------------------------------------
  const gParade = new THREE.Group();
  root.add(gParade);
  groups.parade_dusk = gParade;

  const pGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: "#4c3f34", roughness: 0.94 })
  );
  pGround.rotation.x = -Math.PI / 2;
  pGround.position.y = -0.04;
  pGround.receiveShadow = true;
  pGround.layers.set(NOINK);
  gParade.add(pGround);

  gParade.add(buildFlagstoneRoad({ width: 7.0, length: 140, wet: false }));
  gParade.add(
    buildInstancedGrass({
      count: 750,
      xRange: [-26, 26],
      zRange: [-45, 35],
      excludeX: [-4.0, 4.0],
      baseColors: ["#3c5938", "#4d6b3f", "#2f4733", "#647a44"],
      y: -0.02,
      seed: 111,
    })
  );
  addPainterlyTrees(
    gParade,
    [
      [-11.8, -14, 1.55], [-13.5, -28, 1.78], [-11.5, 4, 1.40],
      [11.8, -12, 1.52], [13.8, -26, 1.82], [11.6, 6, 1.45],
    ],
    "dusk_purple_gold"
  );
  gParade.add(
    buildStylizedClouds("dusk_purple_gold", [
      [-20, 19, -78, 4.1], [22, 22, -85, 4.4], [0, 30, -104, 5.1],
    ])
  );

  // Symmetrical ranks of brightly painted Terracotta Warriors extending cleanly along -Z and +Z
  const paradePos: [number, number, number, number][] = [];
  for (let row = 0; row < 12; row++) {
    const z = -22.0 + row * 2.75;
    for (const colX of [-3.9, -5.4, -6.9, 3.9, 5.4, 6.9]) {
      paradePos.push([colX, 0, z, colX < 0 ? Math.PI * 0.42 : -Math.PI * 0.42]);
    }
  }
  gParade.add(buildWarriorFormation({ positions: paradePos, painted: true, scale: 0.98, withSpears: true, seed: 21 }));

  for (let z = -18; z <= 12; z += 7.5) {
    for (const bx of [-3.35, 3.35]) {
      const stand = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 1.05, 8), bronzeMat);
      stand.position.set(bx, 0.525, z);
      stand.castShadow = true;
      const bowl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.16, 0.24, 10), bronzeMat);
      bowl.position.set(bx, 1.12, z);
      const ember = new THREE.Mesh(new THREE.SphereGeometry(0.20, 10, 8), flameMat);
      ember.position.set(bx, 1.24, z);
      ember.layers.set(NOINK);
      gParade.add(stand, bowl, ember);
    }
  }

  const chariot = buildQinChariot();
  chariot.group.position.set(0, 0, 0);
  gParade.add(chariot.group);

  const emperor1 = new HeroRig25D(chariot.group, {
    outfit: "#1b1922",
    armor: "emperor",
    armorAccent: "#e8be4a",
    belt: "#c92b2b",
    buckleColor: "#f2c84b",
    hat: "qin_crown",
    facialHair: "goatee",
    scale: 0.88,
    outlineScale: 1.18,
  });

  // ------------------------------------------------------------------
  // 2) pit_day (Shot 2 — daylight_vivid: 210 BCE 700,000 workers + stepped clay army pit)
  // ------------------------------------------------------------------
  const gPit = new THREE.Group();
  root.add(gPit);
  groups.pit_day = gPit;

  const rimMat = new THREE.MeshStandardMaterial({ color: "#52a13e", roughness: 0.92 });
  const earthMat = new THREE.MeshStandardMaterial({ color: "#8c6142", roughness: 0.92 });
  const earthDarkMat = new THREE.MeshStandardMaterial({ color: "#68442c", roughness: 0.94 });

  for (const [px, pz, pw, pd] of [
    [-19, 5, 24, 90], [19, 5, 24, 90], [0, -18, 16, 24], [0, 33, 60, 36],
  ] as const) {
    const slab = new THREE.Mesh(new THREE.BoxGeometry(pw, 0.2, pd), rimMat);
    slab.position.set(px, -0.1, pz);
    slab.receiveShadow = true;
    slab.layers.set(NOINK);
    gPit.add(slab);
  }
  gPit.add(
    buildInstancedGrass({
      count: 850,
      xRange: [-24, 24],
      zRange: [-16, 26],
      excludeX: [-7.4, 7.4],
      y: 0.0,
      seed: 202,
    })
  );
  addPainterlyTrees(
    gPit,
    [
      [-10.2, -1, 1.35], [-12.2, 11, 1.55], [-10.8, 21, 1.48],
      [10.2, 0, 1.40], [12.2, 13, 1.62], [10.6, 22, 1.52],
    ],
    "daylight_vivid"
  );
  gPit.add(
    buildStylizedClouds("daylight_vivid", [
      [-18, 20, 68, 3.8], [16, 23, 76, 4.2], [-2, 27, 88, 4.8],
    ])
  );

  const pitFloor = new THREE.Mesh(new THREE.BoxGeometry(14.4, 0.4, 22), earthDarkMat);
  pitFloor.position.set(0, -3.2, 4.5);
  pitFloor.receiveShadow = true;
  gPit.add(pitFloor);

  for (const sx of [-1, 1] as const) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.6, 3.2, 22), earthMat);
    wall.position.set(sx * 7.2, -1.6, 4.5);
    wall.receiveShadow = true;
    gPit.add(wall);
  }
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(14.8, 3.2, 0.8), earthMat);
  backWall.position.set(0, -1.6, 15.4);
  backWall.receiveShadow = true;
  gPit.add(backWall);

  for (const px of [-3.4, 0, 3.4]) {
    const part = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.2, 16.5), earthMat);
    part.position.set(px, -1.9, 5.8);
    part.castShadow = true;
    part.receiveShadow = true;
    gPit.add(part);
  }
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 8.2), timberMat);
  ramp.position.set(-5.2, -1.5, -2.5);
  ramp.rotation.x = 0.36;
  ramp.castShadow = true;
  const dais = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.36, 3.0), timberMat);
  dais.position.set(8.6, 0.18, 3.8);
  dais.castShadow = true;
  gPit.add(ramp, dais);

  // Smoking brick pottery kilns right on far terrace rim
  const brickMat = new THREE.MeshStandardMaterial({ color: "#9c4b34", roughness: 0.86 });
  for (const kx of [-4.6, 4.6]) {
    const dome = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.5, 2.2, 12), brickMat);
    dome.position.set(kx, 1.1, 17.5);
    dome.castShadow = true;
    const chimney = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 1.4, 10), brickMat);
    chimney.position.set(kx, 2.7, 17.5);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.2), flameMat);
    glow.position.set(kx, 0.45, 16.05);
    glow.layers.set(NOINK);
    gPit.add(dome, chimney, glow);
  }

  const pitWarriors: [number, number, number, number][] = [];
  for (let row = 0; row < 5; row++) {
    const z = -0.2 + row * 2.35;
    for (const wx of [-5.2, -1.8, 1.6, 5.1]) {
      pitWarriors.push([wx, -3.0, z, Math.PI]);
    }
  }
  gPit.add(buildWarriorFormation({ positions: pitWarriors, painted: true, scale: 0.92, withSpears: false, seed: 33 }));

  const emperor2 = new HeroRig25D(gPit, {
    outfit: "#1b1922",
    armor: "emperor",
    armorAccent: "#e8be4a",
    hat: "qin_crown",
    facialHair: "goatee",
    scale: 0.92,
  });
  const workers: HeroRig25D[] = [
    new HeroRig25D(gPit, { outfit: "#967452", armor: "tunic", hat: "straw", hatColor: "#e2be68", handProp: { side: "R", kind: "shovel" }, scale: 0.88 }),
    new HeroRig25D(gPit, { outfit: "#62738c", armor: "tunic", hairStyle: "bun", hairColor: "#241b18", scale: 0.88 }),
    new HeroRig25D(gPit, { outfit: "#a86848", armor: "tunic", hat: "straw", hatColor: "#e2be68", scale: 0.88 }),
    new HeroRig25D(gPit, { outfit: "#6a7c58", armor: "tunic", hairStyle: "spiky", hairColor: "#1d1614", scale: 0.88 }),
  ];

  // ------------------------------------------------------------------
  // 3) workshop_night (Shot 3 — night_warm_spill: close-up unique faces, bronze weapons, bright armor)
  // ------------------------------------------------------------------
  const gWork = new THREE.Group();
  root.add(gWork);
  groups.workshop_night = gWork;

  const wFloor = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: "#2d2522", roughness: 0.82 }));
  wFloor.rotation.x = -Math.PI / 2;
  wFloor.receiveShadow = true;
  const wBack = new THREE.Mesh(new THREE.BoxGeometry(12, 5.2, 0.4), new THREE.MeshStandardMaterial({ color: "#543a2e", roughness: 0.86 }));
  wBack.position.set(0, 2.6, -2.2);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 1.6), timberMat);
  plinth.position.set(0, 0.12, 0);
  plinth.receiveShadow = true;
  gWork.add(wFloor, wBack, plinth);

  // Brick kiln arch & warm amber lanterns framing the 3 painted warriors
  const kilnArch = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 2.4, 14), brickMat);
  kilnArch.position.set(0, 1.2, -1.75);
  const archGlow = new THREE.Mesh(new THREE.CircleGeometry(0.62, 16), flameMat);
  archGlow.position.set(0, 0.72, -1.05);
  archGlow.layers.set(NOINK);
  gWork.add(kilnArch, archGlow);

  for (const px of [-2.1, 2.1]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.20, 4.6, 10), timberMat);
    col.position.set(px, 2.3, -1.2);
    const lGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 10), flameMat);
    lGlow.position.set(px * 0.82, 2.15, -0.8);
    lGlow.layers.set(NOINK);
    gWork.add(col, lGlow);
  }

  // Low foreground bench holding pots of vibrant mineral lacquer
  const bench = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.34, 0.55), timberMat);
  bench.position.set(0.05, 0.17, 1.15);
  bench.castShadow = true;
  gWork.add(bench);
  for (const [px, pCol] of [[-0.75, "#d9322c"], [-0.25, "#22a88c"], [0.25, "#6b42c4"], [0.75, "#e8b438"]] as const) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.10, 0.08, 0.15, 12), new THREE.MeshStandardMaterial({ color: "#78533b", roughness: 0.8 }));
    pot.position.set(px, 0.41, 1.14);
    const paint = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 12), new THREE.MeshBasicMaterial({ color: pCol }));
    paint.position.set(px, 0.49, 1.14);
    paint.layers.set(NOINK);
    gWork.add(pot, paint);
  }

  const heroGeneral = new HeroRig25D(gWork, {
    headColor: "#d69272",
    outfit: "#c42e29",
    armor: "general",
    armorAccent: "#e8be4a",
    belt: "#241d22",
    hat: "officer_cap",
    hatColor: "#2e2422",
    facialHair: "mustache",
    scale: 1.00,
    outlineScale: 1.18,
  });
  const heroArcher = new HeroRig25D(gWork, {
    headColor: "#cf8b6a",
    outfit: "#1c7a66",
    armor: "infantry",
    armorAccent: "#f2c144",
    belt: "#221c1e",
    hairStyle: "topknot_side",
    hairColor: "#1d1717",
    scale: 0.94,
    outlineScale: 1.16,
  });
  const heroSwordsman = new HeroRig25D(gWork, {
    headColor: "#d99878",
    outfit: "#2856a3",
    armor: "infantry",
    armorAccent: "#e04838",
    belt: "#201a1d",
    hairStyle: "spiky",
    hairColor: "#1a1516",
    facialHair: "goatee",
    handProp: { side: "R", kind: "sword" },
    scale: 0.96,
    outlineScale: 1.16,
  });

  // ------------------------------------------------------------------
  // 4) tomb_night (Shot 4 — night_warm_spill: rigged crossbow trap + flowing liquid mercury rivers)
  // ------------------------------------------------------------------
  const gTomb = new THREE.Group();
  root.add(gTomb);
  groups.tomb_night = gTomb;

  const tombFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(40, 44),
    new THREE.MeshStandardMaterial({ color: "#192030", roughness: 0.72, metalness: 0.12 })
  );
  tombFloor.rotation.x = -Math.PI / 2;
  tombFloor.receiveShadow = true;
  gTomb.add(tombFloor);

  const chamberMat = new THREE.MeshStandardMaterial({ color: "#1d2438", roughness: 0.85 });
  for (const sx of [-1, 1] as const) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.8, 7.5, 34), chamberMat);
    wall.position.set(sx * 7.4, 3.75, 4);
    gTomb.add(wall);
  }
  const tombBack = new THREE.Mesh(new THREE.BoxGeometry(15.6, 7.5, 0.8), chamberMat);
  tombBack.position.set(0, 3.75, 16);
  gTomb.add(tombBack);

  // Wider constellation stars across ceiling
  const starMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.8, 3.2, 4.0), toneMapped: false });
  for (let i = 0; i < 64; i++) {
    const sx = ((i * 37) % 13) - 6;
    const sz = -1 + ((i * 53) % 15);
    const sy = 4.5 + Math.cos(sx * 0.25) * 0.7;
    const star = new THREE.Mesh(new THREE.SphereGeometry(0.055 + (i % 3) * 0.02, 6, 6), starMat);
    star.position.set(sx, sy, sz);
    star.layers.set(NOINK);
    gTomb.add(star);
  }

  for (const lz of [-0.5, 3.8, 8.6]) {
    for (const lx of [-4.0, 4.0]) {
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 1.35, 10), bronzeMat);
      ped.position.set(lx, 0.675, lz);
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), flameMat);
      flame.position.set(lx, 1.48, lz);
      flame.layers.set(NOINK);
      gTomb.add(ped, flame);
    }
  }

  const mapStone = new THREE.MeshStandardMaterial({ color: "#2d3548", roughness: 0.78 });
  for (const [mx, mz, mw, mh, md] of [
    [-2.4, 4.8, 2.2, 0.35, 11.5], [2.4, 4.8, 2.2, 0.35, 11.5],
    [-1.4, 2.6, 1.2, 0.55, 1.4], [1.5, 7.2, 1.3, 0.65, 1.6],
  ] as const) {
    const mound = new THREE.Mesh(new THREE.BoxGeometry(mw, mh, md), mapStone);
    mound.position.set(mx, mh / 2, mz);
    mound.receiveShadow = true;
    gTomb.add(mound);
  }

  const mercury = buildMercuryRiver(3.4, 15.0);
  mercury.mesh.position.set(0, 0.03, 5.2);
  gTomb.add(mercury.mesh);

  // Ornate stepped jade/crimson/gold Imperial Sarcophagus
  const daisMat = new THREE.MeshStandardMaterial({ color: "#254e45", roughness: 0.45 });
  const goldMat = new THREE.MeshStandardMaterial({ color: "#e8be4a", metalness: 0.90, roughness: 0.18, envMapIntensity: 1.6 });
  const sarcDais = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.42, 4.2), daisMat);
  sarcDais.position.set(0, 0.21, 10.6);
  const sarcStep = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.30, 3.3), goldMat);
  sarcStep.position.set(0, 0.57, 10.6);
  const coffin = new THREE.Mesh(
    new THREE.BoxGeometry(1.42, 0.85, 2.75),
    new THREE.MeshPhysicalMaterial({ color: "#7a1c1c", clearcoat: 1.0, clearcoatRoughness: 0.08, roughness: 0.22 })
  );
  coffin.position.set(0, 1.14, 10.6);
  const coffinLid = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.20, 2.88), goldMat);
  coffinLid.position.set(0, 1.64, 10.6);
  gTomb.add(sarcDais, sarcStep, coffin, coffinLid);

  const crossbow = buildCrossbowTrap();
  crossbow.group.position.set(-0.36, 0, -2.55);
  crossbow.group.rotation.y = 0.24;
  gTomb.add(crossbow.group);

  // ------------------------------------------------------------------
  // 5) mound_rain (Shot 5 — rain_overcast + wet_road: 2,000 years storm over Mount Li mound)
  // ------------------------------------------------------------------
  const gRain = new THREE.Group();
  root.add(gRain);
  groups.mound_rain = gRain;

  const rainGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: "#222e2b", roughness: 0.65 })
  );
  rainGround.rotation.x = -Math.PI / 2;
  rainGround.position.y = -0.04;
  rainGround.receiveShadow = true;
  rainGround.layers.set(NOINK);
  gRain.add(rainGround);

  gRain.add(buildFlagstoneRoad({ width: 7.0, length: 90, wet: true }));
  gRain.add(
    buildInstancedGrass({
      count: 800,
      xRange: [-24, 24],
      zRange: [-10, 48],
      excludeX: [-3.8, 3.8],
      baseColors: ["#2b4a3e", "#385e4c", "#1f3832"],
      y: -0.02,
      seed: 505,
    })
  );
  addPainterlyTrees(gRain, [[-8.2, 8, 1.42], [8.5, 10, 1.48], [-11.5, 22, 1.72], [11.8, 24, 1.78]], "rain_overcast");
  gRain.add(buildStylizedClouds("rain_overcast", [[-16, 18, 72, 4.2], [18, 20, 78, 4.6], [0, 23, 88, 5.2]]));

  // Sleek stepped Mount Li Pyramid Mound visible cleanly beneath storm clouds
  const moundGrassMat = new THREE.MeshStandardMaterial({ color: "#2c4c3f", roughness: 0.88 });
  for (const [rTop, rBot, h, y, z] of [
    [10.5, 14.5, 3.2, 1.6, 36], [7.2, 10.5, 3.0, 4.7, 36], [3.5, 7.2, 2.6, 7.5, 36],
  ] as const) {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 4), moundGrassMat);
    tier.rotation.y = Math.PI / 4;
    tier.position.set(0, y, z);
    tier.receiveShadow = true;
    gRain.add(tier);
  }

  const stoneLanternMat = new THREE.MeshStandardMaterial({ color: "#4e5866", roughness: 0.55 });
  const warmAmberMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 2.5, 0.8), toneMapped: false });
  for (const lz of [1.5, 10.5, 19.5]) {
    for (const lx of [-3.8, 3.8]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.42, 1.45, 0.42), stoneLanternMat);
      post.position.set(lx, 0.725, lz);
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), warmAmberMat);
      box.position.set(lx, 1.62, lz);
      box.layers.set(NOINK);
      const roof = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.28, 4), stoneLanternMat);
      roof.rotation.y = Math.PI / 4;
      roof.position.set(lx, 1.92, lz);
      gRain.add(post, box, roof);
      addWetLightStreak(gRain, {
        x: lx * 0.72,
        z: lz - 3.6,
        width: 1.5,
        length: 7.4,
        color: "#ffaa48",
        intensity: 2.8,
        seed: Math.abs(lx * 7 + lz),
      });
    }
  }

  const rain = buildRainStreaks({ count: 900, center: [0, 3.6, 8.5], spanX: 22, spanY: 12, spanZ: 24, tiltRad: 0.24, opacity: 0.65 });
  gRain.add(rain.mesh);

  // ------------------------------------------------------------------
  // 6) well_day (Shot 6 — daylight_vivid: 1974 farmers digging well uncover clay head!)
  // ------------------------------------------------------------------
  const gWell = new THREE.Group();
  root.add(gWell);
  groups.well_day = gWell;

  const farmLawn = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: "#689e42", roughness: 0.94 })
  );
  farmLawn.rotation.x = -Math.PI / 2;
  farmLawn.position.y = -0.50;
  farmLawn.receiveShadow = true;
  farmLawn.layers.set(NOINK);
  gWell.add(farmLawn);

  // Outer grass terrace ring + sunken red-earth well pit floor at y = -0.45
  const dryDirtMat = new THREE.MeshStandardMaterial({ color: "#9c6240", roughness: 0.95 });
  const pitFloorMesh = new THREE.Mesh(new THREE.CircleGeometry(2.35, 28), new THREE.MeshStandardMaterial({ color: "#78462c", roughness: 0.96 }));
  pitFloorMesh.rotation.x = -Math.PI / 2;
  pitFloorMesh.position.set(0, -0.45, 0.25);
  pitFloorMesh.receiveShadow = true;
  gWell.add(pitFloorMesh);

  // Surrounding dirt collar & grassy farm bank
  const wellRim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.36, 10, 28), dryDirtMat);
  wellRim.rotation.x = Math.PI / 2;
  wellRim.position.set(0, -0.18, 0.25);
  const backLawn = new THREE.Mesh(new THREE.BoxGeometry(40, 0.5, 28), new THREE.MeshStandardMaterial({ color: "#689e42", roughness: 0.94 }));
  backLawn.position.set(0, -0.25, 16.5);
  backLawn.receiveShadow = true;
  backLawn.layers.set(NOINK);
  gWell.add(wellRim, backLawn);

  gWell.add(
    buildInstancedGrass({
      count: 780,
      xRange: [-20, 20],
      zRange: [2.6, 26],
      baseColors: ["#68a63c", "#82b846", "#588c32"],
      y: 0.0,
      seed: 606,
    })
  );
  addPainterlyTrees(
    gWell,
    [[-6.8, 6.2, 1.38], [6.8, 7.2, 1.48], [-10.5, 16, 1.65], [10.5, 17, 1.72]],
    "daylight_vivid"
  );
  gWell.add(buildStylizedClouds("daylight_vivid", [[-18, 22, 76, 3.8], [18, 25, 88, 4.3], [0, 30, 102, 4.8]]));

  // Foreground crate & readable MAR 29 • 1974 flip-calendar FACING camera (-Z)!
  const crate = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.72, 0.72), timberMat);
  crate.position.set(-1.32, 0.36 - 0.45, -2.05);
  crate.castShadow = true;
  gWell.add(crate);

  const cal1974 = buildDeskFlipCalendar({
    month: "MAR 1974",
    day: "29",
    weekday: "XI'AN ORCHARD",
    note: "DRY WELL DIG",
    accent: "#c9342b",
  });
  cal1974.position.set(-1.26, 0.72 - 0.45, -2.05);
  cal1974.rotation.y = Math.PI - 0.48; // front page aims straight at camera!
  cal1974.scale.setScalar(1.42);
  gWell.add(cal1974);

  // Buried clay warrior head facing toward camera!
  const buriedHead = buildBuriedClayHead();
  buriedHead.position.set(0.28, -0.42, 0.05);
  buriedHead.rotation.y = Math.PI - 0.25;
  gWell.add(buriedHead);

  const dustMat = new THREE.MeshBasicMaterial({ color: "#d6a47e", transparent: true, opacity: 0.85 });
  const dustPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 8; i++) {
    const puff = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 0), dustMat);
    puff.visible = false;
    puff.layers.set(NOINK);
    gWell.add(puff);
    dustPuffs.push(puff);
  }

  const farmerDig = new HeroRig25D(gWell, {
    outfit: "#38649e",
    armor: "work_jacket",
    belt: "#242228",
    hat: "straw",
    hatColor: "#e2be68",
    handProp: { side: "R", kind: "pickaxe" },
    scale: 0.90,
    outlineScale: 1.18,
  });
  const farmerWatch = new HeroRig25D(gWell, {
    outfit: "#4e6d52",
    armor: "work_jacket",
    belt: "#242228",
    hat: "cap",
    hatColor: "#324258",
    scale: 0.90,
    outlineScale: 1.18,
  });

  // ------------------------------------------------------------------
  // 7) museum_dusk (Shot 7 — dusk_purple_gold: glass gallery over Pit 1 -> SEALED 210 BCE tomb mound)
  // ------------------------------------------------------------------
  const gMuseum = new THREE.Group();
  root.add(gMuseum);
  groups.museum_dusk = gMuseum;

  const mGround = new THREE.Mesh(
    new THREE.PlaneGeometry(240, 240),
    new THREE.MeshStandardMaterial({ color: "#363844", roughness: 0.88 })
  );
  mGround.rotation.x = -Math.PI / 2;
  mGround.position.y = -0.05;
  mGround.receiveShadow = true;
  mGround.layers.set(NOINK);
  gMuseum.add(mGround);

  const pitBase = new THREE.Mesh(new THREE.BoxGeometry(10.5, 0.25, 22), new THREE.MeshStandardMaterial({ color: "#684e3d", roughness: 0.92 }));
  pitBase.position.set(-2.5, -0.02, 7.5);
  pitBase.receiveShadow = true;
  gMuseum.add(pitBase);

  const museumPos: [number, number, number, number][] = [];
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 4; col++) {
      museumPos.push([-4.8 + col * 1.45, 0.10, 4.2 + row * 2.1, Math.PI]);
    }
  }
  gMuseum.add(buildWarriorFormation({ positions: museumPos, painted: false, scale: 0.92, withSpears: false, seed: 707 }));

  // Glass Observation Balcony Wall in front of visitor & exposed Pit 1 warriors
  const frameMat = new THREE.MeshStandardMaterial({ color: "#222938", metalness: 0.72, roughness: 0.32 });
  const glassTex = makeWindshieldGlassTex({
    key: "museum_gallery_glass",
    tintRgba: "rgba(120, 185, 245, 0.14)",
    streakRgba: "rgba(255, 220, 175, 0.42)",
    reflectionStrength: 0.68,
  });
  const glassMat = new THREE.MeshBasicMaterial({
    map: glassTex,
    transparent: true,
    opacity: 0.34,
    depthWrite: false,
    side: THREE.DoubleSide,
  });
  const glassPane = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.7), glassMat);
  glassPane.position.set(-1.55, 1.40, 1.35);
  glassPane.rotation.y = -0.18;
  glassPane.renderOrder = 6;
  glassPane.layers.set(NOINK);
  const railTop = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.10, 0.12), frameMat);
  railTop.position.set(-1.55, 2.75, 1.35);
  railTop.rotation.y = -0.18;
  const railBot = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.12, 0.12), frameMat);
  railBot.position.set(-1.55, 0.08, 1.35);
  railBot.rotation.y = -0.18;
  gMuseum.add(glassPane, railTop, railBot);

  const visitor = new HeroRig25D(gMuseum, {
    outfit: "#244c8a",
    vest: "#e8a238",
    collar: "#ffffff",
    glassesOnForehead: true,
    hairStyle: "parted",
    hairColor: "#241b18",
    handProp: { side: "R", kind: "clipboard" },
    scale: 0.94,
    outlineScale: 1.18,
  });

  // Exterior plaza & untouched grass-covered Mount Li Pyramid Tomb Mound
  gMuseum.add(
    buildInstancedGrass({
      count: 720,
      xRange: [2.5, 28],
      zRange: [-4, 40],
      baseColors: ["#3d5c3a", "#4f6f42", "#2e4833", "#697d48"],
      y: -0.02,
      seed: 777,
    })
  );
  addPainterlyTrees(gMuseum, [[11.2, 10, 1.48], [13.5, 19, 1.72], [3.6, 19, 1.50]], "dusk_purple_gold");
  gMuseum.add(buildStylizedClouds("dusk_purple_gold", [[-18, 20, 92, 4.2], [22, 23, 98, 4.5], [2, 31, 116, 5.2]]));

  for (const [rTop, rBot, h, y, z] of [
    [10.2, 13.8, 3.0, 1.5, 28], [6.8, 10.2, 2.8, 4.4, 28], [3.2, 6.8, 2.4, 7.0, 28],
  ] as const) {
    const tier = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, 4), new THREE.MeshStandardMaterial({ color: "#3d5e42", roughness: 0.88 }));
    tier.rotation.y = Math.PI / 4;
    tier.position.set(8.2, y, z);
    tier.receiveShadow = true;
    gMuseum.add(tier);
  }

  const sealedSign = buildRoadSign({
    header: "EMPEROR QIN TOMB",
    main: "SEALED 210 BCE",
    sub: "MERCURY HAZARD • DO NOT OPEN",
    bgColor: "#8c1e18",
    width: 3.55,
    height: 1.58,
    gantry: false,
  });
  sealedSign.position.set(6.2, 0, 9.8);
  sealedSign.rotation.y = Math.PI - 0.15;
  gMuseum.add(sealedSign);

  const beacon = new THREE.Mesh(
    new THREE.SphereGeometry(0.16, 12, 10),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(5.2, 2.2, 0.3), toneMapped: false })
  );
  beacon.position.set(6.2, 4.02, 9.7);
  beacon.layers.set(NOINK);
  gMuseum.add(beacon);

  return {
    groups,
    dyn: {
      chariot,
      emperor1,
      emperor2,
      workers,
      heroGeneral,
      heroArcher,
      heroSwordsman,
      crossbow,
      mercury,
      rain,
      farmerDig,
      farmerWatch,
      buriedHead,
      dustPuffs,
      visitor,
      beacon,
    },
  };
}

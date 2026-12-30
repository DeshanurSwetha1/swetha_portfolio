import * as THREE from 'three';
import { LOBBY_DOORS, PROFILE, PROJECTS, SKILLS } from '../data/portfolioData';
import {
  createAboutWallTexture,
  createContactBoardTexture,
  createDiplomaTexture,
  createDoorSignTexture,
  createProjectPlacardTexture,
  createProjectScreenTexture,
  createSkillBoardTexture,
  createSkyGradientTexture,
  createTerrazzoTexture,
  createWoodTexture,
} from './textures';

/**
 * Helper to create a clean Box mesh with shadows enabled.
 */
function box(w, h, d, material, x = 0, y = 0, z = 0, { cast = false, receive = true } = {}) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

/**
 * Builds a minimalist sculptural potted tree (ceramic planter + oak trunk + soft matte sage foliage).
 */
function createTree(mats, { scale = 1, indoor = false } = {}) {
  const group = new THREE.Group();

  if (indoor) {
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.31, 0.72, 20),
      mats.ceramic
    );
    pot.position.y = 0.36;
    pot.castShadow = true;
    pot.receiveShadow = true;
    group.add(pot);

    const soil = new THREE.Mesh(
      new THREE.CylinderGeometry(0.38, 0.38, 0.04, 18),
      mats.soil
    );
    soil.position.y = 0.71;
    group.add(soil);
  } else {
    const ring = new THREE.Mesh(
      new THREE.CylinderGeometry(0.75, 0.85, 0.14, 20),
      mats.stoneTrim
    );
    ring.position.y = 0.07;
    ring.receiveShadow = true;
    group.add(ring);
  }

  const trunkH = indoor ? 1.35 : 2.35;
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.06, 0.11, trunkH, 10),
    mats.woodDark
  );
  trunk.position.y = (indoor ? 0.68 : 0.1) + trunkH / 2;
  trunk.castShadow = true;
  group.add(trunk);

  const canopyBase = (indoor ? 0.7 : 0.1) + trunkH;
  const puffData = indoor
    ? [
        [0, 0.28, 0, 0.56, mats.sageDeep],
        [0.32, 0.05, 0.18, 0.38, mats.sageSoft],
        [-0.28, 0.1, -0.15, 0.42, mats.sageMid],
        [0.05, 0.58, -0.12, 0.34, mats.sageSoft],
      ]
    : [
        [0, 0.45, 0, 1.08, mats.sageMid],
        [-0.75, 0.1, 0.35, 0.78, mats.sageSoft],
        [0.72, 0.12, -0.32, 0.82, mats.sageDeep],
        [0.12, 0.95, 0.18, 0.68, mats.sageSoft],
        [-0.28, 0.72, -0.45, 0.64, mats.sageMid],
      ];

  puffData.forEach(([px, py, pz, r, m]) => {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), m);
    puff.position.set(px, canopyBase + py, pz);
    puff.scale.set(1, 0.88, 1);
    puff.castShadow = true;
    puff.receiveShadow = true;
    group.add(puff);
  });

  group.scale.setScalar(scale);
  return group;
}

/**
 * Builds a serene low-poly architectural bench.
 */
function createBench(mats, width = 2.6, cushionMat = null) {
  const group = new THREE.Group();
  const seat = box(width, 0.16, 0.72, cushionMat || mats.butterSoft, 0, 0.52, 0, {
    cast: true,
  });
  group.add(seat);

  const plinth = box(width - 0.18, 0.1, 0.6, mats.wood, 0, 0.4, 0, { cast: true });
  group.add(plinth);

  [-width / 2 + 0.35, width / 2 - 0.35].forEach((lx) => {
    const leg = box(0.14, 0.38, 0.52, mats.woodDark, lx, 0.19, 0, { cast: true });
    group.add(leg);
  });
  return group;
}

/**
 * Builds the entire 3D Developer Academy campus and returns references for animation & raycasting.
 */
export function buildAcademyScene(scene) {
  const interactables = [];
  const animatedDoors = [];
  const floatingPlacards = [];
  const clouds = [];
  const hoverTargets = [];
  const disposables = [];

  const registerTex = (tex) => {
    disposables.push(tex);
    return tex;
  };

  // ─── Sky Dome & Atmospheric Horizon ───
  const skyTex = registerTex(createSkyGradientTexture());
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(95, 28, 20),
    new THREE.MeshBasicMaterial({ map: skyTex, side: THREE.BackSide, fog: false })
  );
  scene.add(skyDome);

  // ─── Curated Soft Pastel Material Library ───
  const terrazzoFloorTex = registerTex(createTerrazzoTexture(8, 8));
  const woodTex = registerTex(createWoodTexture('#dfc8ae', '#ceb496', 2, 2));
  const woodSlatTex = registerTex(createWoodTexture('#d7bda0', '#c0a283', 1, 3));

  const mats = {
    plaster: new THREE.MeshStandardMaterial({ color: 0xf9f6f0, roughness: 0.9, metalness: 0.0 }),
    plasterWall: new THREE.MeshStandardMaterial({ color: 0xf5f1ea, roughness: 0.92, metalness: 0.0 }),
    ceiling: new THREE.MeshStandardMaterial({ color: 0xfdfbf7, roughness: 0.95, metalness: 0.0 }),
    ivoryWarm: new THREE.MeshStandardMaterial({ color: 0xfdfbf6, roughness: 0.72, metalness: 0.02 }),
    stoneTrim: new THREE.MeshStandardMaterial({ color: 0xe7e1d6, roughness: 0.85, metalness: 0.02 }),
    meadow: new THREE.MeshStandardMaterial({ color: 0xe6ece4, roughness: 0.98, metalness: 0.0 }),
    floor: new THREE.MeshStandardMaterial({ map: terrazzoFloorTex, roughness: 0.78, metalness: 0.02 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.72, metalness: 0.03 }),
    woodDark: new THREE.MeshStandardMaterial({ map: woodSlatTex, roughness: 0.75, metalness: 0.03 }),
    brass: new THREE.MeshStandardMaterial({ color: 0xbda779, roughness: 0.38, metalness: 0.55 }),
    aluminum: new THREE.MeshStandardMaterial({ color: 0xd9d8d4, roughness: 0.42, metalness: 0.35 }),
    charcoalSoft: new THREE.MeshStandardMaterial({ color: 0x3b4240, roughness: 0.65, metalness: 0.05 }),
    ceramic: new THREE.MeshStandardMaterial({ color: 0xebe6dc, roughness: 0.55, metalness: 0.04 }),
    soil: new THREE.MeshStandardMaterial({ color: 0x8f8375, roughness: 0.96, metalness: 0.0 }),
    peachSkin: new THREE.MeshStandardMaterial({ color: 0xf1d5c4, roughness: 0.7, metalness: 0.0 }),
    hairMat: new THREE.MeshStandardMaterial({ color: 0x4f4642, roughness: 0.8, metalness: 0.0 }),
    // Soft pastel architectural accents
    sageSoft: new THREE.MeshStandardMaterial({ color: 0xc9d9c8, roughness: 0.82, metalness: 0.0 }),
    sageMid: new THREE.MeshStandardMaterial({ color: 0xadc2ad, roughness: 0.84, metalness: 0.0 }),
    sageDeep: new THREE.MeshStandardMaterial({ color: 0x8ca690, roughness: 0.8, metalness: 0.02 }),
    sageWall: new THREE.MeshStandardMaterial({ color: 0xe3ebe3, roughness: 0.9, metalness: 0.0 }),
    lavender: new THREE.MeshStandardMaterial({ color: 0xc5bdd6, roughness: 0.8, metalness: 0.0 }),
    lavenderWall: new THREE.MeshStandardMaterial({ color: 0xe8e4f0, roughness: 0.9, metalness: 0.0 }),
    peach: new THREE.MeshStandardMaterial({ color: 0xe8c8b8, roughness: 0.82, metalness: 0.0 }),
    peachWall: new THREE.MeshStandardMaterial({ color: 0xf4e7e0, roughness: 0.9, metalness: 0.0 }),
    butterSoft: new THREE.MeshStandardMaterial({ color: 0xf2e6bc, roughness: 0.82, metalness: 0.0 }),
    mistBlue: new THREE.MeshStandardMaterial({ color: 0xc2d5e2, roughness: 0.8, metalness: 0.0 }),
    mistWall: new THREE.MeshStandardMaterial({ color: 0xe3ecf2, roughness: 0.9, metalness: 0.0 }),
    water: new THREE.MeshPhysicalMaterial({
      color: 0xc6dae5,
      roughness: 0.14,
      metalness: 0.05,
      transparent: true,
      opacity: 0.78,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0xdbe8ee,
      roughness: 0.08,
      metalness: 0.05,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    }),
    frostedGlass: new THREE.MeshPhysicalMaterial({
      color: 0xedf3f6,
      roughness: 0.45,
      metalness: 0.0,
      transparent: true,
      opacity: 0.62,
      depthWrite: false,
    }),
    cloud: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.95,
      metalness: 0.0,
      transparent: true,
      opacity: 0.82,
    }),
  };

  // ─── Ground Plane & Soft Clouds ───
  const ground = new THREE.Mesh(new THREE.CircleGeometry(90, 48), mats.meadow);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.04;
  ground.receiveShadow = true;
  scene.add(ground);

  const cloudPositions = [
    [-26, 22, -24, 1.3],
    [18, 25, -34, 1.5],
    [32, 20, 6, 1.0],
    [-34, 19, 14, 1.1],
    [0, 26, -42, 1.7],
  ];
  cloudPositions.forEach(([cx, cy, cz, sc]) => {
    const cGroup = new THREE.Group();
    [
      [0, 0, 0, 2.2],
      [1.9, -0.35, 0.2, 1.6],
      [-1.9, -0.4, -0.1, 1.5],
      [0.6, 0.7, -0.3, 1.35],
    ].forEach(([ox, oy, oz, r]) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mats.cloud);
      m.position.set(ox, oy, oz);
      m.scale.set(1.25, 0.62, 0.9);
      cGroup.add(m);
    });
    cGroup.position.set(cx, cy, cz);
    cGroup.scale.setScalar(sc);
    cGroup.userData.baseX = cx;
    cGroup.userData.speed = 0.14 + Math.random() * 0.12;
    clouds.push(cGroup);
    scene.add(cGroup);
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 1. EXTERIOR COURTYARD & INSTITUTE FACADE
  // ═══════════════════════════════════════════════════════════════════════
  const entranceGroup = new THREE.Group();
  scene.add(entranceGroup);

  // Courtyard stone terrace
  entranceGroup.add(box(28, 0.14, 24, mats.stoneTrim, 0, -0.02, 21.5));
  // Central stepping walkway
  for (let i = 0; i < 6; i++) {
    entranceGroup.add(box(5.0, 0.08, 2.0, mats.ivoryWarm, 0, 0.08, 12.2 + i * 2.75));
  }

  // Shallow misty-blue reflection pools flanking walkway
  [-7.2, 7.2].forEach((px) => {
    const poolFrame = box(8.2, 0.18, 9.6, mats.ivoryWarm, px, 0.06, 17.6);
    entranceGroup.add(poolFrame);
    const poolWater = box(7.5, 0.08, 8.9, mats.water, px, 0.14, 17.6, { receive: false });
    entranceGroup.add(poolWater);

    // Subtle floating pale-sage lily pads
    [
      [-1.8, 1.5, 0.45],
      [1.4, -1.9, 0.36],
      [-0.5, -2.5, 0.28],
      [2.1, 2.2, 0.42],
    ].forEach(([lx, lz, lr]) => {
      const pad = new THREE.Mesh(
        new THREE.CylinderGeometry(lr, lr, 0.02, 16),
        mats.sageSoft
      );
      pad.position.set(px + lx, 0.19, 17.6 + lz);
      entranceGroup.add(pad);
    });
  });

  // Outdoor architectural trees & hedge planters
  [
    [-12.5, 16.5, 1.15],
    [-13.5, 24.5, 0.95],
    [12.5, 16.5, 1.1],
    [13.4, 24.2, 1.0],
    [-17.2, 10.5, 1.2],
    [17.2, 10.5, 1.18],
  ].forEach(([tx, tz, sc]) => {
    const t = createTree(mats, { scale: sc, indoor: false });
    t.position.set(tx, 0, tz);
    entranceGroup.add(t);
  });

  // Sculptural outdoor low planters flanking steps
  [-4.4, 4.4].forEach((px) => {
    entranceGroup.add(box(2.2, 0.56, 1.35, mats.ivoryWarm, px, 0.28, 11.9, { cast: true }));
    const bush = new THREE.Mesh(new THREE.IcosahedronGeometry(0.58, 2), mats.sageMid);
    bush.position.set(px, 0.85, 11.9);
    bush.scale.set(1.4, 0.72, 0.9);
    bush.castShadow = true;
    entranceGroup.add(bush);
  });

  // Front Cantilevered Modern Canopy & Roof Overhang (z = 10 to 14.2)
  entranceGroup.add(box(26.5, 0.55, 4.4, mats.ivoryWarm, 0, 7.65, 11.8, { cast: true }));
  // Soft sage roof parapet garden strip
  entranceGroup.add(box(25.2, 0.42, 1.2, mats.sageSoft, 0, 8.12, 13.0, { cast: true }));
  // Upper recessed pavilion volume
  entranceGroup.add(box(19.6, 2.35, 14.0, mats.plaster, 0, 8.9, 1.5, { cast: true }));
  entranceGroup.add(box(20.4, 0.36, 14.8, mats.ivoryWarm, 0, 10.18, 1.5, { cast: true }));

  // Vertical warm birch architectural louver slats on upper front facade
  for (let i = -9; i <= 9; i++) {
    if (Math.abs(i) < 3) continue; // keep center clean
    entranceGroup.add(box(0.18, 1.9, 0.32, mats.wood, i * 0.95, 8.9, 8.6, { cast: true }));
  }

  // Side Facade Wing Walls extending left & right around the entrance glazing
  [-11.2, 11.2].forEach((wx) => {
    entranceGroup.add(box(3.8, 7.4, 0.6, mats.plaster, wx, 3.7, 10.1, { cast: true }));
    // Subtle decorative wood fins on exterior pillars
    for (let f = -1.2; f <= 1.2; f += 0.6) {
      entranceGroup.add(box(0.12, 6.2, 0.22, mats.wood, wx + f, 3.6, 10.48, { cast: true }));
    }
  });

  // Entrance Glass Front Wall (with open central doorway x ∈ [-2.4, 2.4])
  entranceGroup.add(box(6.9, 7.4, 0.16, mats.glass, -5.85, 3.7, 10.0, { receive: false }));
  entranceGroup.add(box(6.9, 7.4, 0.16, mats.glass, 5.85, 3.7, 10.0, { receive: false }));
  entranceGroup.add(box(4.8, 3.2, 0.16, mats.glass, 0, 5.8, 10.0, { receive: false }));

  // Slim brass mullions on front glazing
  [-9.3, -5.85, -2.4, 2.4, 5.85, 9.3].forEach((mx) => {
    entranceGroup.add(box(0.14, 7.4, 0.28, mats.brass, mx, 3.7, 10.02, { cast: true }));
  });
  entranceGroup.add(box(4.94, 0.18, 0.34, mats.brass, 0, 4.2, 10.02));

  // Animated Entrance Double Glass Doors (slide open on enter!)
  const entranceDoorLeft = new THREE.Group();
  entranceDoorLeft.position.set(-1.18, 2.1, 10.0);
  entranceDoorLeft.add(box(2.3, 4.1, 0.08, mats.glass, 0, 0, 0, { receive: false }));
  entranceDoorLeft.add(box(2.3, 0.12, 0.12, mats.wood, 0, 2.0, 0));
  entranceDoorLeft.add(box(2.3, 0.18, 0.12, mats.wood, 0, -1.98, 0));
  entranceDoorLeft.add(box(0.12, 4.1, 0.12, mats.wood, -1.1, 0, 0));
  entranceDoorLeft.add(box(0.12, 4.1, 0.12, mats.wood, 1.1, 0, 0));
  entranceDoorLeft.add(box(0.06, 0.9, 0.08, mats.brass, 0.85, -0.1, 0.1));
  scene.add(entranceDoorLeft);

  const entranceDoorRight = new THREE.Group();
  entranceDoorRight.position.set(1.18, 2.1, 10.0);
  entranceDoorRight.add(box(2.3, 4.1, 0.08, mats.glass, 0, 0, 0, { receive: false }));
  entranceDoorRight.add(box(2.3, 0.12, 0.12, mats.wood, 0, 2.0, 0));
  entranceDoorRight.add(box(2.3, 0.18, 0.12, mats.wood, 0, -1.98, 0));
  entranceDoorRight.add(box(0.12, 4.1, 0.12, mats.wood, -1.1, 0, 0));
  entranceDoorRight.add(box(0.12, 4.1, 0.12, mats.wood, 1.1, 0, 0));
  entranceDoorRight.add(box(0.06, 0.9, 0.08, mats.brass, -0.85, -0.1, 0.1));
  scene.add(entranceDoorRight);

  // Make entrance double doors clickable to enter or exit
  [entranceDoorLeft, entranceDoorRight].forEach((d) => {
    d.traverse((c) => {
      if (c.isMesh) {
        c.userData = {
          interactive: true,
          type: 'entranceDoor',
          label: 'Open Door',
          sublabel: 'Step into the Main Lobby',
        };
        interactables.push(c);
      }
    });
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 2. MAIN LOBBY (x: -10..+10, z: -10..+10, ceiling y: 7.4)
  // ═══════════════════════════════════════════════════════════════════════
  const lobbyGroup = new THREE.Group();
  scene.add(lobbyGroup);

  // Floor & Skylight Ceiling
  lobbyGroup.add(box(20.2, 0.18, 20.2, mats.floor, 0, -0.05, 0));
  // Soft recessed ceiling perimeter framing central skylight
  lobbyGroup.add(box(20.4, 0.35, 5.2, mats.ceiling, 0, 7.42, -7.5));
  lobbyGroup.add(box(20.4, 0.35, 5.2, mats.ceiling, 0, 7.42, 7.5));
  lobbyGroup.add(box(5.2, 0.35, 10.2, mats.ceiling, -7.5, 7.42, 0));
  lobbyGroup.add(box(5.2, 0.35, 10.2, mats.ceiling, 7.5, 7.42, 0));
  // Skylight birch beams
  for (let b = -3; b <= 3; b += 2) {
    lobbyGroup.add(box(0.24, 0.42, 10.2, mats.wood, b, 7.22, 0, { cast: true }));
  }
  lobbyGroup.add(box(10.0, 0.08, 10.0, mats.frostedGlass, 0, 7.52, 0, { receive: false }));

  // Lobby Walls WITH clean open doorway portals:
  // West wall (x = -10) with opening z ∈ [-1.65, 1.65], height 3.55
  lobbyGroup.add(box(0.32, 7.4, 8.35, mats.plasterWall, -10.0, 3.7, -5.825));
  lobbyGroup.add(box(0.32, 7.4, 8.35, mats.plasterWall, -10.0, 3.7, 5.825));
  lobbyGroup.add(box(0.32, 3.85, 3.3, mats.plasterWall, -10.0, 5.475, 0));

  // East wall (x = +10) with opening z ∈ [-1.65, 1.65], height 3.55
  lobbyGroup.add(box(0.32, 7.4, 8.35, mats.plasterWall, 10.0, 3.7, -5.825));
  lobbyGroup.add(box(0.32, 7.4, 8.35, mats.plasterWall, 10.0, 3.7, 5.825));
  lobbyGroup.add(box(0.32, 3.85, 3.3, mats.plasterWall, 10.0, 5.475, 0));

  // North wall (z = -10) with two openings: x ∈ [-5.65, -2.75] (Project Lab) and [2.75, 5.65] (About Me)
  lobbyGroup.add(box(4.35, 7.4, 0.32, mats.plasterWall, -7.825, 3.7, -10.0));
  lobbyGroup.add(box(5.5, 7.4, 0.32, mats.plasterWall, 0, 3.7, -10.0));
  lobbyGroup.add(box(4.35, 7.4, 0.32, mats.plasterWall, 7.825, 3.7, -10.0));
  lobbyGroup.add(box(2.9, 3.85, 0.32, mats.plasterWall, -4.2, 5.475, -10.0));
  lobbyGroup.add(box(2.9, 3.85, 0.32, mats.plasterWall, 4.2, 5.475, -10.0));

  // Center acoustic wood slat accent panel on North wall between the two doors
  for (let s = -6; s <= 6; s++) {
    lobbyGroup.add(box(0.11, 5.4, 0.14, mats.wood, s * 0.32, 3.2, -9.78));
  }

  // Subtle decorative round inlaid rug in center of lobby
  const lobbyRug = new THREE.Mesh(
    new THREE.CylinderGeometry(3.4, 3.4, 0.03, 40),
    mats.ivoryWarm
  );
  lobbyRug.position.set(0, 0.06, -1.8);
  lobbyRug.receiveShadow = true;
  lobbyGroup.add(lobbyRug);

  // Curved / Sculpted Reception Desk in center-west-back of lobby
  const deskGroup = new THREE.Group();
  deskGroup.position.set(0, 0, 0.6);
  deskGroup.add(box(3.8, 1.02, 0.92, mats.ivoryWarm, 0, 0.51, 0, { cast: true }));
  deskGroup.add(box(3.92, 0.1, 1.04, mats.wood, 0, 1.06, 0, { cast: true }));
  deskGroup.add(box(3.6, 0.72, 0.08, mats.sageSoft, 0, 0.45, 0.47));
  // Minimal ceramic vase + sage sprig on desk
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, 0.34, 16), mats.ceramic);
  vase.position.set(1.35, 1.28, 0.12);
  vase.castShadow = true;
  deskGroup.add(vase);
  const sprig = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 1), mats.sageMid);
  sprig.position.set(1.35, 1.56, 0.12);
  deskGroup.add(sprig);
  // Reception sleek desk monitor
  deskGroup.add(box(0.75, 0.44, 0.04, mats.charcoalSoft, -0.35, 1.38, -0.1, { cast: true }));
  deskGroup.add(box(0.14, 0.14, 0.06, mats.aluminum, -0.35, 1.15, -0.1));
  lobbyGroup.add(deskGroup);

  // Minimalist Lobby Seating & Potted Trees
  const benchL = createBench(mats, 2.5, mats.butterSoft);
  benchL.position.set(-5.8, 0, 4.6);
  benchL.rotation.y = Math.PI / 2;
  lobbyGroup.add(benchL);

  const benchR = createBench(mats, 2.5, mats.lavender);
  benchR.position.set(5.8, 0, 4.6);
  benchR.rotation.y = -Math.PI / 2;
  lobbyGroup.add(benchR);

  [
    [-8.1, -7.8, 0.96],
    [8.1, -7.8, 0.96],
    [-8.1, 7.6, 0.88],
    [8.1, 7.6, 0.88],
  ].forEach(([tx, tz, sc]) => {
    const t = createTree(mats, { scale: sc, indoor: true });
    t.position.set(tx, 0, tz);
    lobbyGroup.add(t);
  });

  // ─── 4 Clickable Lobby Room Doors with Crisp Overhead Signs ───
  LOBBY_DOORS.forEach((doorCfg) => {
    const doorGroup = new THREE.Group();
    doorGroup.position.set(...doorCfg.position);
    doorGroup.rotation.y = doorCfg.rotationY;

    const frameMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(doorCfg.frameColor),
      roughness: 0.78,
    });
    const leafMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(doorCfg.doorColor),
      roughness: 0.72,
    });

    // Architectural surround frame
    doorGroup.add(box(0.28, 3.65, 0.48, frameMat, -1.5, 1.825, 0));
    doorGroup.add(box(0.28, 3.65, 0.48, frameMat, 1.5, 1.825, 0));
    doorGroup.add(box(3.28, 0.28, 0.5, frameMat, 0, 3.55, 0));

    // Floor welcome mat in matching pastel shade
    doorGroup.add(box(2.7, 0.03, 1.15, frameMat, 0, 0.06, 0.85));

    // Hinged double-style sleek single swing door leaf (opens inward when active/hovered)
    const hingePivot = new THREE.Group();
    hingePivot.position.set(-1.32, 0, 0);
    const leaf = box(2.6, 3.38, 0.12, leafMat, 1.3, 1.69, 0, { cast: true });
    hingePivot.add(leaf);

    // Tall minimalist frosted glass window inset in door
    const windowInset = box(0.9, 1.95, 0.16, mats.frostedGlass, 1.3, 2.05, 0, { receive: false });
    hingePivot.add(windowInset);

    // Brass architectural handle
    const handle = box(0.08, 0.72, 0.12, mats.brass, 2.28, 1.48, 0.12);
    hingePivot.add(handle);

    doorGroup.add(hingePivot);

    // Overhead crisp room sign
    const signTex = registerTex(createDoorSignTexture(doorCfg.label, doorCfg.subtitle, doorCfg.accent));
    const signBacking = box(3.0, 0.88, 0.12, mats.ivoryWarm, 0, doorCfg.signHeight + 0.12, 0.26, {
      cast: true,
    });
    doorGroup.add(signBacking);
    const signFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.88, 0.8),
      new THREE.MeshBasicMaterial({ map: signTex })
    );
    signFace.position.set(0, doorCfg.signHeight + 0.12, 0.33);
    doorGroup.add(signFace);

    // Make door leaf & sign clickable
    const meta = {
      interactive: true,
      type: 'door',
      roomId: doorCfg.roomId,
      label: doorCfg.label,
      sublabel: doorCfg.subtitle,
    };
    [leaf, windowInset, handle, signBacking, signFace].forEach((m) => {
      m.userData = meta;
      interactables.push(m);
    });

    animatedDoors.push({
      roomId: doorCfg.roomId,
      pivot: hingePivot,
      currentAngle: 0,
      targetAngle: 0,
    });

    hoverTargets.push({ roomId: doorCfg.roomId, door: hingePivot });
    lobbyGroup.add(doorGroup);
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 3. SKILLS ROOM — West Wing (x: -26..-10, z: -8.5..+8.5, height: 5.4)
  // ═══════════════════════════════════════════════════════════════════════
  const skillsGroup = new THREE.Group();
  scene.add(skillsGroup);

  skillsGroup.add(box(16.2, 0.18, 17.2, mats.floor, -18.0, -0.05, 0));
  skillsGroup.add(box(16.2, 0.26, 17.2, mats.ceiling, -18.0, 5.55, 0));
  // Subtle ceiling skylight strip
  skillsGroup.add(box(8.5, 0.08, 3.2, mats.frostedGlass, -18.0, 5.4, 0, { receive: false }));

  // Outer walls
  skillsGroup.add(box(0.32, 5.5, 17.0, mats.sageWall, -26.0, 2.75, 0));
  skillsGroup.add(box(16.0, 5.5, 0.32, mats.plasterWall, -18.0, 2.75, -8.5));
  skillsGroup.add(box(16.0, 5.5, 0.32, mats.plasterWall, -18.0, 2.75, 8.5));

  // Center round pale-butter ottoman + small indoor plant
  const ottoman = new THREE.Mesh(
    new THREE.CylinderGeometry(1.15, 1.15, 0.44, 30),
    mats.butterSoft
  );
  ottoman.position.set(-18.0, 0.26, 0);
  ottoman.castShadow = true;
  ottoman.receiveShadow = true;
  skillsGroup.add(ottoman);

  const ottomanBase = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 0.08, 28),
    mats.wood
  );
  ottomanBase.position.set(-18.0, 0.04, 0);
  skillsGroup.add(ottomanBase);

  const skillTree = createTree(mats, { scale: 0.78, indoor: true });
  skillTree.position.set(-13.2, 0, -6.2);
  skillsGroup.add(skillTree);

  const skillTree2 = createTree(mats, { scale: 0.74, indoor: true });
  skillTree2.position.set(-13.2, 0, 6.2);
  skillsGroup.add(skillTree2);

  // 7 Interactive Skill Boards mounted cleanly around the studio walls
  SKILLS.forEach((skill) => {
    const boardGroup = new THREE.Group();
    boardGroup.position.set(...skill.position);
    boardGroup.rotation.y = skill.rotationY;

    const frame = box(3.65, 2.48, 0.14, mats.wood, 0, 0, 0, { cast: true });
    boardGroup.add(frame);

    const tex = registerTex(createSkillBoardTexture(skill));
    const boardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(3.42, 2.27),
      new THREE.MeshBasicMaterial({ map: tex })
    );
    boardFace.position.set(0, 0, 0.08);
    boardGroup.add(boardFace);

    // Subtle brass picture rail accent
    boardGroup.add(box(1.1, 0.06, 0.16, mats.brass, 0, 1.32, 0.1));

    const meta = {
      interactive: true,
      type: 'skill',
      skillId: skill.id,
      label: skill.name,
      sublabel: `${skill.level} · Click to inspect`,
    };
    frame.userData = meta;
    boardFace.userData = meta;
    interactables.push(frame, boardFace);

    skillsGroup.add(boardGroup);
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 4. PROJECT LAB — North-West Wing (x: -13..+0.5, z: -24.5..-10, h: 5.4)
  // ═══════════════════════════════════════════════════════════════════════
  const projectsGroup = new THREE.Group();
  scene.add(projectsGroup);

  projectsGroup.add(box(13.8, 0.18, 14.6, mats.floor, -6.2, -0.05, -17.2));
  projectsGroup.add(box(13.8, 0.26, 14.6, mats.ceiling, -6.2, 5.55, -17.2));
  projectsGroup.add(box(7.4, 0.08, 2.8, mats.frostedGlass, -6.2, 5.4, -17.2, { receive: false }));

  // Outer walls of Lab
  projectsGroup.add(box(0.32, 5.5, 14.6, mats.mistWall, -13.0, 2.75, -17.2));
  projectsGroup.add(box(13.8, 5.5, 0.32, mats.plasterWall, -6.2, 2.75, -24.4));
  // Dividing wall between Project Lab and About Me Room (x = 0.5)
  projectsGroup.add(box(0.32, 5.5, 14.6, mats.plasterWall, 0.5, 2.75, -17.2));

  // Frosted luminous window panel on back wall of Lab
  projectsGroup.add(box(9.6, 2.5, 0.12, mats.frostedGlass, -6.2, 3.25, -24.2, { receive: false }));
  projectsGroup.add(box(9.85, 0.16, 0.24, mats.wood, -6.2, 1.98, -24.16));

  const labPlant = createTree(mats, { scale: 0.72, indoor: true });
  labPlant.position.set(-11.4, 0, -12.8);
  projectsGroup.add(labPlant);

  // 3 Modern Birchwood Developer Workstations with Interactive Screens & Floating Placards
  PROJECTS.forEach((project, idx) => {
    const station = new THREE.Group();
    station.position.set(project.positionX, 0, -20.2);

    // Desk top & sleek legs
    station.add(box(2.55, 0.09, 1.28, mats.wood, 0, 0.86, 0, { cast: true }));
    [
      [-1.12, -0.5],
      [1.12, -0.5],
      [-1.12, 0.5],
      [1.12, 0.5],
    ].forEach(([lx, lz]) => {
      station.add(box(0.08, 0.84, 0.08, mats.ivoryWarm, lx, 0.42, lz, { cast: true }));
    });

    // Widescreen Monitor
    const screenTex = registerTex(createProjectScreenTexture(project));
    const monitorFrame = box(1.56, 0.96, 0.06, mats.aluminum, 0, 1.56, -0.25, { cast: true });
    station.add(monitorFrame);
    const screenPlane = new THREE.Mesh(
      new THREE.PlaneGeometry(1.46, 0.86),
      new THREE.MeshBasicMaterial({ map: screenTex })
    );
    screenPlane.position.set(0, 1.56, -0.215);
    station.add(screenPlane);
    // Stand
    station.add(box(0.14, 0.28, 0.08, mats.aluminum, 0, 1.04, -0.26));
    station.add(box(0.46, 0.03, 0.34, mats.aluminum, 0, 0.91, -0.24));

    // Minimalist Keyboard & Mouse
    station.add(box(0.58, 0.02, 0.2, mats.ivoryWarm, 0, 0.915, 0.22));
    station.add(box(0.08, 0.025, 0.13, mats.ivoryWarm, 0.44, 0.918, 0.22));

    // Desk lamp (muted pastel shade matching project)
    const lampMat = new THREE.MeshStandardMaterial({ color: project.accentSoft, roughness: 0.6 });
    station.add(box(0.04, 0.42, 0.04, mats.brass, -0.98, 1.12, -0.24));
    const lampHead = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.16, 16), lampMat);
    lampHead.position.set(-0.92, 1.32, -0.2);
    lampHead.rotation.z = -0.35;
    station.add(lampHead);

    // Small stack of pastel coding books
    station.add(box(0.32, 0.05, 0.24, mats.sageSoft, 0.92, 0.93, -0.22));
    station.add(box(0.28, 0.05, 0.21, mats.lavender, 0.92, 0.98, -0.22));

    // Modern Ergonomic Ivory & Sage Chair pulled gently back
    const chair = new THREE.Group();
    chair.position.set(0, 0, 1.08);
    chair.add(box(0.62, 0.08, 0.58, mats.ivoryWarm, 0, 0.52, 0, { cast: true }));
    chair.add(box(0.58, 0.52, 0.08, mats.sageSoft, 0, 0.82, 0.26, { cast: true }));
    chair.add(box(0.08, 0.46, 0.08, mats.aluminum, 0, 0.25, 0));
    chair.add(box(0.56, 0.04, 0.08, mats.aluminum, 0, 0.04, 0));
    chair.add(box(0.08, 0.04, 0.56, mats.aluminum, 0, 0.04, 0));
    station.add(chair);

    // Floating Interactive Project Placard directly above the monitor
    const placardTex = registerTex(createProjectPlacardTexture(project));
    const placardGroup = new THREE.Group();
    placardGroup.position.set(0, 2.72, -0.18);
    const placardBacking = box(2.15, 0.7, 0.06, mats.ivoryWarm, 0, 0, 0, { cast: false });
    placardGroup.add(placardBacking);
    const placardFace = new THREE.Mesh(
      new THREE.PlaneGeometry(2.08, 0.66),
      new THREE.MeshBasicMaterial({ map: placardTex, transparent: true })
    );
    placardFace.position.z = 0.036;
    placardGroup.add(placardFace);
    placardGroup.userData = { baseY: 2.72, phase: idx * 1.4 };
    floatingPlacards.push(placardGroup);
    station.add(placardGroup);

    const meta = {
      interactive: true,
      type: 'project',
      projectId: project.id,
      label: project.title,
      sublabel: 'Click to view details & links',
    };
    [monitorFrame, screenPlane, placardBacking, placardFace].forEach((m) => {
      m.userData = meta;
      interactables.push(m);
    });

    projectsGroup.add(station);
  });

  // ═══════════════════════════════════════════════════════════════════════
  // 5. ABOUT ME ROOM — North-East Wing (x: +0.5..+13, z: -24.5..-10, h: 5.4)
  // ═══════════════════════════════════════════════════════════════════════
  const aboutGroup = new THREE.Group();
  scene.add(aboutGroup);

  aboutGroup.add(box(12.8, 0.18, 14.6, mats.floor, 6.75, -0.05, -17.2));
  aboutGroup.add(box(12.8, 0.26, 14.6, mats.ceiling, 6.75, 5.55, -17.2));
  aboutGroup.add(box(6.2, 0.08, 2.8, mats.frostedGlass, 6.75, 5.4, -17.2, { receive: false }));

  aboutGroup.add(box(0.32, 5.5, 14.6, mats.lavenderWall, 13.0, 2.75, -17.2));
  aboutGroup.add(box(12.8, 5.5, 0.32, mats.plasterWall, 6.75, 2.75, -24.4));

  // Grand Profile Wall Board on North Wall
  const aboutTex = registerTex(createAboutWallTexture(PROFILE));
  aboutGroup.add(box(5.9, 4.18, 0.14, mats.wood, 6.4, 2.65, -24.16, { cast: true }));
  const aboutFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.65, 3.96),
    new THREE.MeshBasicMaterial({ map: aboutTex })
  );
  aboutFace.position.set(6.4, 2.65, -24.08);
  aboutGroup.add(aboutFace);

  // Framed Graduation Diploma Plaque on East Wall
  const diplomaTex = registerTex(createDiplomaTexture());
  aboutGroup.add(box(0.14, 1.86, 2.58, mats.brass, 12.78, 2.7, -17.6));
  const diplomaFace = new THREE.Mesh(
    new THREE.PlaneGeometry(2.42, 1.72),
    new THREE.MeshBasicMaterial({ map: diplomaTex })
  );
  diplomaFace.rotation.y = -Math.PI / 2;
  diplomaFace.position.set(12.69, 2.7, -17.6);
  aboutGroup.add(diplomaFace);

  // Tall Built-in Pastel Bookcase on West dividing wall (x = 1.0)
  const shelfGroup = new THREE.Group();
  shelfGroup.position.set(1.15, 0, -17.8);
  shelfGroup.add(box(0.75, 3.8, 3.4, mats.wood, 0, 1.9, 0, { cast: true }));
  const bookMats = [mats.sageSoft, mats.lavender, mats.peach, mats.butterSoft, mats.mistBlue];
  for (let row = 0; row < 4; row++) {
    const sy = 0.65 + row * 0.78;
    shelfGroup.add(box(0.78, 0.08, 3.2, mats.ivoryWarm, 0.04, sy, 0));
    for (let b = 0; b < 8; b++) {
      const bh = 0.36 + ((b + row) % 3) * 0.08;
      shelfGroup.add(
        box(0.32, bh, 0.14, bookMats[(b + row) % bookMats.length], 0.15, sy + 0.04 + bh / 2, -1.2 + b * 0.28)
      );
    }
  }
  aboutGroup.add(shelfGroup);

  // Reading Lounge: Cream boucle armchair + round oak coffee table
  const loungeChair = new THREE.Group();
  loungeChair.position.set(4.5, 0, -16.8);
  loungeChair.rotation.y = 0.65;
  loungeChair.add(box(1.18, 0.34, 1.08, mats.ivoryWarm, 0, 0.36, 0, { cast: true }));
  loungeChair.add(box(1.18, 0.66, 0.24, mats.ivoryWarm, 0, 0.78, -0.44, { cast: true }));
  loungeChair.add(box(0.22, 0.52, 1.02, mats.ivoryWarm, -0.52, 0.56, 0, { cast: true }));
  loungeChair.add(box(0.22, 0.52, 1.02, mats.ivoryWarm, 0.52, 0.56, 0, { cast: true }));
  aboutGroup.add(loungeChair);

  const coffeeTable = new THREE.Mesh(new THREE.CylinderGeometry(0.72, 0.72, 0.08, 28), mats.wood);
  coffeeTable.position.set(6.5, 0.44, -17.1);
  coffeeTable.castShadow = true;
  coffeeTable.receiveShadow = true;
  aboutGroup.add(coffeeTable);
  const ctLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.42, 18), mats.ivoryWarm);
  ctLeg.position.set(6.5, 0.21, -17.1);
  aboutGroup.add(ctLeg);

  const aboutTree = createTree(mats, { scale: 0.85, indoor: true });
  aboutTree.position.set(11.1, 0, -22.2);
  aboutGroup.add(aboutTree);

  // ═══════════════════════════════════════════════════════════════════════
  // 6. CONTACT ROOM — East Wing (x: +10..+26, z: -8.5..+8.5, height: 5.4)
  // ═══════════════════════════════════════════════════════════════════════
  const contactGroup = new THREE.Group();
  scene.add(contactGroup);

  contactGroup.add(box(16.2, 0.18, 17.2, mats.floor, 18.0, -0.05, 0));
  contactGroup.add(box(16.2, 0.26, 17.2, mats.ceiling, 18.0, 5.55, 0));
  contactGroup.add(box(8.0, 0.08, 3.2, mats.frostedGlass, 18.0, 5.4, 0, { receive: false }));

  contactGroup.add(box(0.32, 5.5, 17.0, mats.peachWall, 26.0, 2.75, 0));
  contactGroup.add(box(16.0, 5.5, 0.32, mats.plasterWall, 18.0, 2.75, -8.5));
  contactGroup.add(box(16.0, 5.5, 0.32, mats.plasterWall, 18.0, 2.75, 8.5));

  // Large Connect Directory Board on East Wall
  const contactTex = registerTex(createContactBoardTexture(PROFILE));
  contactGroup.add(box(0.14, 3.65, 5.65, mats.wood, 25.72, 2.65, 0, { cast: true }));
  const contactFace = new THREE.Mesh(
    new THREE.PlaneGeometry(5.42, 3.48),
    new THREE.MeshBasicMaterial({ map: contactTex })
  );
  contactFace.rotation.y = -Math.PI / 2;
  contactFace.position.set(25.62, 2.65, 0);
  contactGroup.add(contactFace);

  // Sculptural round meeting table + 3 pastel chairs
  const meetTop = new THREE.Mesh(new THREE.CylinderGeometry(1.45, 1.45, 0.1, 36), mats.wood);
  meetTop.position.set(18.6, 0.84, 0);
  meetTop.castShadow = true;
  meetTop.receiveShadow = true;
  contactGroup.add(meetTop);
  const meetPed = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.56, 0.82, 24), mats.ivoryWarm);
  meetPed.position.set(18.6, 0.41, 0);
  contactGroup.add(meetPed);

  // Soft warm globe pendant light suspended neatly above meeting table (clear of wall board)
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.9, 8), mats.brass);
  cord.position.set(18.6, 5.05, 0);
  contactGroup.add(cord);
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.32, 20, 20),
    new THREE.MeshStandardMaterial({
      color: 0xfffaf0,
      emissive: 0xf7e6c4,
      emissiveIntensity: 0.45,
      roughness: 0.3,
    })
  );
  globe.position.set(18.6, 4.5, 0);
  contactGroup.add(globe);

  // Minimal ceramic coffee carafe & 2 cups
  const carafe = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.28, 16), mats.ceramic);
  carafe.position.set(18.5, 1.03, -0.15);
  contactGroup.add(carafe);
  [-0.22, 0.24].forEach((cz) => {
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.045, 0.1, 14), mats.peach);
    cup.position.set(18.88, 0.94, cz);
    contactGroup.add(cup);
  });

  // 3 chairs orbiting table
  const chairColors = [mats.peach, mats.butterSoft, mats.sageSoft];
  [0.5, 2.55, 4.6].forEach((ang, i) => {
    const ch = new THREE.Group();
    ch.position.set(18.6 + Math.cos(ang) * 2.0, 0, Math.sin(ang) * 2.0);
    ch.rotation.y = -ang - Math.PI / 2;
    ch.add(box(0.58, 0.09, 0.56, chairColors[i], 0, 0.5, 0, { cast: true }));
    ch.add(box(0.56, 0.48, 0.08, mats.ivoryWarm, 0, 0.78, 0.24, { cast: true }));
    [
      [-0.22, -0.22],
      [0.22, -0.22],
      [-0.22, 0.22],
      [0.22, 0.22],
    ].forEach(([lx, lz]) => ch.add(box(0.06, 0.46, 0.06, mats.woodDark, lx, 0.23, lz)));
    contactGroup.add(ch);
  });

  // Conservatory frosted windows on north & south walls
  [-8.28, 8.28].forEach((wz) => {
    contactGroup.add(box(7.8, 2.8, 0.12, mats.frostedGlass, 18.6, 2.95, wz, { receive: false }));
    contactGroup.add(box(8.05, 0.14, 0.24, mats.wood, 18.6, 1.52, wz));
  });

  const cTree1 = createTree(mats, { scale: 0.9, indoor: true });
  cTree1.position.set(23.8, 0, -6.2);
  contactGroup.add(cTree1);
  const cTree2 = createTree(mats, { scale: 0.85, indoor: true });
  cTree2.position.set(23.8, 0, 6.2);
  contactGroup.add(cTree2);

  return {
    interactables,
    animatedDoors,
    floatingPlacards,
    clouds,
    entranceDoors: { left: entranceDoorLeft, right: entranceDoorRight },
    dispose: () => {
      disposables.forEach((d) => d.dispose?.());
      scene.traverse((obj) => {
        if (obj.isMesh) {
          obj.geometry?.dispose?.();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m?.dispose?.());
          } else {
            obj.material?.dispose?.();
          }
        }
      });
    },
  };
}

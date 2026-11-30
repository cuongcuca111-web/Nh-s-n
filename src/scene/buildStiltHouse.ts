import * as THREE from 'three';
import type { MaterialPartId } from '../data/houseData';
import type { ProceduralTexturePack } from './proceduralTextures';

export interface BuiltStiltHouse {
  root: THREE.Group;
  layers: {
    foundation: THREE.Group;
    columns: THREE.Group;
    underfloor: THREE.Group;
    floor: THREE.Group;
    walls: THREE.Group;
    roof: THREE.Group;
  };
  interactables: THREE.Object3D[];
  dynamicMaterials: {
    interiorGlowMat: THREE.MeshStandardMaterial;
    verandaLampMat: THREE.MeshStandardMaterial;
    underfloorLedMat: THREE.MeshStandardMaterial;
    underfloorConeMat: THREE.MeshBasicMaterial;
    smartSwitchGlowMat: THREE.MeshStandardMaterial;
    sensorLedMat: THREE.MeshStandardMaterial;
  };
  dynamicLights: {
    interiorLight: THREE.PointLight;
    verandaLight: THREE.PointLight;
    underfloorLightA: THREE.PointLight;
    underfloorLightB: THREE.PointLight;
  };
  setSelectedPart: (partId: MaterialPartId | null) => void;
  dispose: () => void;
}

function tagInteractable(
  obj: THREE.Object3D,
  partId: MaterialPartId,
  bucket: THREE.Object3D[],
) {
  obj.userData.partId = partId;
  bucket.push(obj);
}

/**
 * Deterministic highland terrain height function:
 * flat plateau inside r <= 8.5m for the house & courtyard, gently rolling
 * Son La hills rising organically around the perimeter.
 */
export function highlandHeightAt(x: number, z: number): number {
  const dist = Math.hypot(x, z);
  if (dist <= 8.5) return 0;
  const blend = Math.min(1, (dist - 8.5) / 14);
  const smooth = blend * blend * (3 - 2 * blend);
  const ridge =
    Math.sin(x * 0.08 + 0.6) * 2.4 +
    Math.cos(z * 0.075 - 0.5) * 2.2 +
    Math.sin((x + z) * 0.05) * 1.9;
  const perimeterRise = Math.max(0, (dist - 14) * 0.14);
  // Keep front-right camera sightline slightly lower for open vista
  const frontDip = z > 4 ? -0.9 * smooth : 0;
  return Math.max(-0.35, (ridge + perimeterRise + 1.1 + frontDip) * smooth);
}

export function buildStiltHouseScene(
  textures: ProceduralTexturePack,
  isSoftwareGl: boolean,
): BuiltStiltHouse {
  const root = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  // --- Shared Calibrated PBR Materials ---
  const hardwoodMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.woodAlbedo,
      bumpMap: textures.woodBump,
      bumpScale: 0.03,
      roughness: 0.62,
      metalness: 0.05,
    }),
  );

  const darkTimberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x6b4b36,
      map: textures.woodAlbedo,
      bumpMap: textures.woodBump,
      bumpScale: 0.025,
      roughness: 0.58,
      metalness: 0.08,
    }),
  );

  const lightTimberMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd6b084,
      map: textures.woodAlbedo,
      bumpMap: textures.woodBump,
      bumpScale: 0.02,
      roughness: 0.52,
      metalness: 0.04,
    }),
  );

  const bambooMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.bambooAlbedo,
      bumpMap: textures.bambooBump,
      bumpScale: 0.035,
      roughness: 0.68,
      metalness: 0.02,
    }),
  );

  const stoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.stoneAlbedo,
      bumpMap: textures.stoneBump,
      bumpScale: 0.04,
      roughness: 0.86,
      metalness: 0.04,
    }),
  );

  const courtyardMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.courtyardAlbedo,
      bumpMap: textures.courtyardBump,
      bumpScale: 0.03,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );

  const steelMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x26292e,
      roughness: 0.34,
      metalness: 0.82,
    }),
  );

  const bronzeTrimMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x8b6b43,
      roughness: 0.32,
      metalness: 0.78,
    }),
  );

  const roofMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.roofAlbedo,
      bumpMap: textures.roofBump,
      bumpScale: 0.045,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );

  const brocadeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.brocadeAlbedo,
      roughness: 0.82,
      metalness: 0.04,
    }),
  );

  const solarMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.solarAlbedo,
      roughness: 0.34,
      metalness: 0.25,
    }),
  );

  const insulationFoamMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd9a857,
      roughness: 0.85,
      metalness: 0.0,
    }),
  );

  const lowEGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xcbe4eb,
      roughness: 0.08,
      metalness: 0.06,
      transmission: isSoftwareGl ? 0 : 0.62,
      transparent: true,
      opacity: isSoftwareGl ? 0.34 : 0.82,
      ior: 1.52,
      thickness: 0.25,
      clearcoat: 0.9,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const ceramicMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xe7dfd2,
      roughness: 0.22,
      metalness: 0.05,
    }),
  );

  const cushionMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9c3d2d,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  const interiorWallPlasterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xeae1d3,
      roughness: 0.82,
      metalness: 0.0,
    }),
  );

  // Dynamic emissive materials driven by lighting & smart-home states
  const interiorGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff1d6,
      emissive: 0xffb85c,
      emissiveIntensity: 0.25,
      roughness: 0.4,
    }),
  );

  const verandaLampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff5e0,
      emissive: 0xffb347,
      emissiveIntensity: 0.1,
      roughness: 0.3,
    }),
  );

  const underfloorLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff3d4,
      emissive: 0xffb547,
      emissiveIntensity: 0.05,
      roughness: 0.25,
    }),
  );

  const underfloorConeMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xffcc73,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const smartSwitchGlowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1b1e23,
      emissive: 0x38bdf8,
      emissiveIntensity: 0.65,
      roughness: 0.15,
      metalness: 0.2,
    }),
  );

  const sensorLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1f2937,
      emissive: 0x22c55e,
      emissiveIntensity: 0.8,
      roughness: 0.25,
    }),
  );

  // =========================================================================
  // 0. HIGHLAND TERRAIN & NATURAL PERIMETER LANDSCAPE (Never an empty void)
  // =========================================================================
  const landscapeGroup = new THREE.Group();
  root.add(landscapeGroup);

  const terrainGeo = trackGeo(new THREE.PlaneGeometry(140, 140, 56, 56));
  terrainGeo.rotateX(-Math.PI / 2);
  const posAttr = terrainGeo.attributes.position;
  const colors = new Float32Array(posAttr.count * 3);
  const cGrassLow = new THREE.Color(0x557046);
  const cGrassHigh = new THREE.Color(0x3f5737);
  const cEarth = new THREE.Color(0x6e624e);
  const tmpColor = new THREE.Color();

  for (let i = 0; i < posAttr.count; i++) {
    const x = posAttr.getX(i);
    const z = posAttr.getZ(i);
    const y = highlandHeightAt(x, z);
    posAttr.setY(i, y);

    const dist = Math.hypot(x, z);
    if (dist < 7.2) {
      tmpColor.copy(cEarth).lerp(cGrassLow, Math.min(1, dist / 7.2));
    } else {
      const hBlend = Math.min(1, Math.max(0, y / 5.5));
      tmpColor.copy(cGrassLow).lerp(cGrassHigh, hBlend);
    }
    colors[i * 3] = tmpColor.r;
    colors[i * 3 + 1] = tmpColor.g;
    colors[i * 3 + 2] = tmpColor.b;
  }
  terrainGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  terrainGeo.computeVertexNormals();

  const terrainMat = trackMat(
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );
  const terrainMesh = new THREE.Mesh(terrainGeo, terrainMat);
  terrainMesh.receiveShadow = true;
  landscapeGroup.add(terrainMesh);

  // Paved Stone Courtyard directly beneath the house (y = 0.03 to avoid z-fighting)
  const patioGeo = trackGeo(new THREE.BoxGeometry(9.6, 0.06, 7.6));
  const patioMesh = new THREE.Mesh(patioGeo, courtyardMat);
  patioMesh.position.set(0, 0.03, 0.4);
  patioMesh.receiveShadow = true;
  landscapeGroup.add(patioMesh);

  // Stone border curbing around patio
  const curbMat = stoneMat;
  const curbFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.84, 0.1, 0.14)), curbMat);
  curbFront.position.set(0, 0.05, 4.24);
  const curbBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(9.84, 0.1, 0.14)), curbMat);
  curbBack.position.set(0, 0.05, -3.44);
  const curbLeft = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.1, 7.8)), curbMat);
  curbLeft.position.set(-4.85, 0.05, 0.4);
  const curbRight = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.14, 0.1, 7.8)), curbMat);
  curbRight.position.set(4.85, 0.05, 0.4);
  landscapeGroup.add(curbFront, curbBack, curbLeft, curbRight);

  // Stepping stone path leading forward from the stairs
  const stepStoneGeo = trackGeo(new THREE.CylinderGeometry(0.45, 0.5, 0.06, 7));
  const pathPoints: Array<[number, number]> = [
    [2.3, 5.1],
    [2.05, 6.2],
    [1.6, 7.3],
    [0.9, 8.4],
    [0.1, 9.4],
  ];
  for (const [px, pz] of pathPoints) {
    const py = highlandHeightAt(px, pz);
    const stone = new THREE.Mesh(stepStoneGeo, stoneMat);
    stone.position.set(px, py + 0.035, pz);
    stone.rotation.y = px * 0.7;
    stone.receiveShadow = true;
    landscapeGroup.add(stone);
  }

  // Soft contact shadow plane directly beneath the stilt house
  const shadowPlane = new THREE.Mesh(
    trackGeo(new THREE.PlaneGeometry(11.4, 9.2)),
    trackMat(
      new THREE.MeshBasicMaterial({
        map: textures.contactShadow,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      }),
    ),
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, 0.072, 0.2);
  landscapeGroup.add(shadowPlane);

  // Perimeter Highland Trees & Bamboo Groves (Instanced composite 3-part trees)
  // Keep front-right and front-center camera sightlines (z > 6) completely open!
  const treeCoords: Array<[number, number, number]> = [
    [-11.5, -8.5, 1.15],
    [-14.5, -3.2, 1.05],
    [-13.8, 4.8, 0.92],
    [-8.8, -11.5, 1.25],
    [-3.4, -12.5, 1.1],
    [4.6, -12.8, 1.2],
    [10.8, -10.2, 1.05],
    [13.4, -4.5, 1.18],
    [13.8, 3.6, 0.95],
    [16.2, -11.4, 1.3],
    [-17.5, -12.0, 1.35],
    [-18.4, 6.5, 1.05],
    [18.8, -0.5, 1.12],
    [-7.2, -16.8, 1.4],
    [1.5, -18.2, 1.32],
    [9.2, -17.0, 1.28],
    [-21.0, -4.5, 1.45],
    [20.5, -6.0, 1.38],
    [-19.5, 2.2, 1.15],
    [21.2, 3.5, 1.22],
    [-16.5, -18.0, 1.25],
    [16.5, -17.8, 1.28],
    [-24.0, -15.0, 1.5],
    [23.5, -14.5, 1.48],
  ];

  const trunkGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.22, 2.3, 8));
  trunkGeo.translate(0, 1.15, 0);
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x543f2d, roughness: 0.92 }));

  const foliageLowerGeo = trackGeo(new THREE.ConeGeometry(1.65, 2.4, 7));
  foliageLowerGeo.translate(0, 2.55, 0);
  const foliageMidGeo = trackGeo(new THREE.ConeGeometry(1.28, 2.05, 7));
  foliageMidGeo.translate(0, 3.85, 0);
  const foliageUpperGeo = trackGeo(new THREE.ConeGeometry(0.84, 1.65, 7));
  foliageUpperGeo.translate(0, 4.95, 0);
  const foliageMat = trackMat(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, flatShading: true }));

  const trunkInst = new THREE.InstancedMesh(trunkGeo, trunkMat, treeCoords.length);
  const lowerInst = new THREE.InstancedMesh(foliageLowerGeo, foliageMat, treeCoords.length);
  const midInst = new THREE.InstancedMesh(foliageMidGeo, foliageMat, treeCoords.length);
  const upperInst = new THREE.InstancedMesh(foliageUpperGeo, foliageMat, treeCoords.length);
  trunkInst.castShadow = true;
  lowerInst.castShadow = true;
  midInst.castShadow = true;
  upperInst.castShadow = true;

  const dummy = new THREE.Object3D();
  const leafPalette = [
    new THREE.Color(0x365536),
    new THREE.Color(0x42633d),
    new THREE.Color(0x2d4930),
    new THREE.Color(0x4e6f42),
  ];

  treeCoords.forEach(([tx, tz, sc], idx) => {
    const ty = highlandHeightAt(tx, tz) - 0.1;
    dummy.position.set(tx, ty, tz);
    dummy.rotation.set(0, idx * 1.13, 0);
    dummy.scale.set(sc, sc * (0.94 + (idx % 3) * 0.08), sc);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(idx, dummy.matrix);
    lowerInst.setMatrixAt(idx, dummy.matrix);
    midInst.setMatrixAt(idx, dummy.matrix);
    upperInst.setMatrixAt(idx, dummy.matrix);

    lowerInst.setColorAt(idx, leafPalette[idx % leafPalette.length]);
    midInst.setColorAt(idx, leafPalette[(idx + 1) % leafPalette.length]);
    upperInst.setColorAt(idx, leafPalette[(idx + 2) % leafPalette.length]);
  });

  trunkInst.instanceMatrix.needsUpdate = true;
  lowerInst.instanceMatrix.needsUpdate = true;
  midInst.instanceMatrix.needsUpdate = true;
  upperInst.instanceMatrix.needsUpdate = true;
  if (lowerInst.instanceColor) lowerInst.instanceColor.needsUpdate = true;
  if (midInst.instanceColor) midInst.instanceColor.needsUpdate = true;
  if (upperInst.instanceColor) upperInst.instanceColor.needsUpdate = true;
  trunkInst.computeBoundingSphere();
  lowerInst.computeBoundingSphere();
  midInst.computeBoundingSphere();
  upperInst.computeBoundingSphere();
  landscapeGroup.add(trunkInst, lowerInst, midInst, upperInst);

  // Ornamental slender bamboo stalk clusters flanking the rear courtyard corners
  const bambooStalkGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.042, 4.4, 6));
  bambooStalkGeo.translate(0, 2.2, 0);
  const bambooStalkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x627c44, roughness: 0.65 }));
  const bambooClusters: Array<[number, number]> = [
    [-6.2, -3.5],
    [-6.5, -2.9],
    [-5.8, -3.9],
    [6.1, -3.4],
    [6.5, -2.7],
    [5.8, -4.0],
  ];
  for (let i = 0; i < bambooClusters.length; i++) {
    const [bx, bz] = bambooClusters[i];
    const stalk = new THREE.Mesh(bambooStalkGeo, bambooStalkMat);
    stalk.position.set(bx, highlandHeightAt(bx, bz), bz);
    stalk.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.06;
    stalk.rotation.x = 0.04;
    stalk.scale.y = 0.85 + (i % 3) * 0.14;
    landscapeGroup.add(stalk);
  }

  // Decorative highland boulders grounded along edges
  const rockGeo = trackGeo(new THREE.DodecahedronGeometry(0.55, 0));
  const rockPositions: Array<[number, number, number]> = [
    [-6.2, 3.8, 0.9],
    [-6.9, 2.9, 0.65],
    [6.4, 3.5, 0.85],
    [7.0, -2.5, 1.1],
    [-6.8, -4.4, 0.95],
  ];
  for (const [rx, rz, rs] of rockPositions) {
    const ry = highlandHeightAt(rx, rz);
    const rock = new THREE.Mesh(rockGeo, stoneMat);
    rock.position.set(rx, ry + 0.22 * rs, rz);
    rock.scale.set(rs * 1.2, rs * 0.72, rs);
    rock.rotation.set(0.2, rx, 0.15);
    rock.castShadow = true;
    rock.receiveShadow = true;
    landscapeGroup.add(rock);
  }

  // =========================================================================
  // STRUCTURAL LAYERS (Independently separable for Exploded View)
  // =========================================================================
  const foundation = new THREE.Group();
  const columns = new THREE.Group();
  const underfloor = new THREE.Group();
  const floor = new THREE.Group();
  const walls = new THREE.Group();
  const roof = new THREE.Group();

  root.add(foundation, columns, underfloor, floor, walls, roof);

  // 4 x 3 Authentic Thai Stilt Column Grid
  const colXs = [-3.45, -1.15, 1.15, 3.45];
  const colZs = [-2.4, 0.0, 2.4];

  // =========================================================================
  // LAYER 1: FOUNDATION (Chân tảng đá xanh chống ẩm + Bể lọc nước mưa)
  // =========================================================================
  const plinthBaseGeo = trackGeo(new THREE.CylinderGeometry(0.26, 0.34, 0.22, 8));
  const plinthCapGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.25, 0.1, 8));
  const padGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.03, 12));

  for (const cx of colXs) {
    for (const cz of colZs) {
      const plinthGroup = new THREE.Group();
      plinthGroup.position.set(cx, 0.06, cz);

      const base = new THREE.Mesh(plinthBaseGeo, stoneMat);
      base.position.y = 0.11;
      base.castShadow = true;
      base.receiveShadow = true;

      const cap = new THREE.Mesh(plinthCapGeo, stoneMat);
      cap.position.y = 0.27;
      cap.castShadow = true;
      cap.receiveShadow = true;

      const pad = new THREE.Mesh(padGeo, steelMat);
      pad.position.y = 0.335;

      plinthGroup.add(base, cap, pad);
      foundation.add(plinthGroup);
      tagInteractable(base, 'foundation', interactables);
      tagInteractable(cap, 'foundation', interactables);
    }
  }

  // Rear Rainwater Filtration Tank (STEM Environment integration)
  const tankGroup = new THREE.Group();
  tankGroup.position.set(-4.15, 0.06, -2.55);
  const tankBody = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.42, 0.44, 1.15, 16)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3f4f59, roughness: 0.42, metalness: 0.45 })),
  );
  tankBody.position.y = 0.58;
  tankBody.castShadow = true;
  const tankLid = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.45, 0.08, 16)), steelMat);
  tankLid.position.y = 1.18;
  const tankRing = new THREE.Mesh(trackGeo(new THREE.TorusGeometry(0.43, 0.025, 8, 20)), bronzeTrimMat);
  tankRing.rotation.x = Math.PI / 2;
  tankRing.position.y = 0.85;
  tankGroup.add(tankBody, tankLid, tankRing);
  foundation.add(tankGroup);
  tagInteractable(tankBody, 'roof_solar', interactables);

  // =========================================================================
  // LAYER 2: COLUMNS & STRUCTURAL TIMBER FRAME (Cột gỗ & khung thép giả gỗ)
  // =========================================================================
  const colHeight = 2.08;
  const colShaftGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.16, colHeight, 16));
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.175, 0.175, 0.07, 16));
  const conduitGeo = trackGeo(new THREE.BoxGeometry(0.036, colHeight - 0.12, 0.03));

  for (const cx of colXs) {
    for (const cz of colZs) {
      const colUnit = new THREE.Group();
      colUnit.position.set(cx, 0.39, cz);

      const shaft = new THREE.Mesh(colShaftGeo, hardwoodMat);
      shaft.position.y = colHeight / 2;
      shaft.castShadow = true;
      shaft.receiveShadow = true;

      const lowerCollar = new THREE.Mesh(collarGeo, steelMat);
      lowerCollar.position.y = 0.04;

      const upperCollar = new THREE.Mesh(collarGeo, bronzeTrimMat);
      upperCollar.position.y = colHeight - 0.05;

      // Concealed wiring channel tucked neatly along inward-facing edge
      const conduit = new THREE.Mesh(conduitGeo, steelMat);
      conduit.position.set(cx >= 0 ? -0.14 : 0.14, colHeight / 2, 0);

      colUnit.add(shaft, lowerCollar, upperCollar, conduit);
      columns.add(colUnit);
      tagInteractable(shaft, 'columns', interactables);
    }
  }

  // Front veranda support posts (2 lighter timber-steel posts at z = 3.65)
  const verandaPostXs = [-3.45, -1.15, 1.15, 3.45];
  const vPostGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.12, colHeight, 14));
  const vPlinthGeo = trackGeo(new THREE.CylinderGeometry(0.19, 0.24, 0.28, 8));
  for (const vx of verandaPostXs) {
    const vPlinth = new THREE.Mesh(vPlinthGeo, stoneMat);
    vPlinth.position.set(vx, 0.2, 3.62);
    vPlinth.castShadow = true;
    foundation.add(vPlinth);
    tagInteractable(vPlinth, 'foundation', interactables);

    const vPost = new THREE.Mesh(vPostGeo, darkTimberMat);
    vPost.position.set(vx, 0.39 + colHeight / 2, 3.62);
    vPost.castShadow = true;
    columns.add(vPost);
    tagInteractable(vPost, 'columns', interactables);
  }

  // Primary longitudinal & transverse tie beams (xà ngang, xà dọc) under floor
  const longBeamGeo = trackGeo(new THREE.BoxGeometry(7.6, 0.2, 0.18));
  for (const cz of [...colZs, 3.62]) {
    const beam = new THREE.Mesh(longBeamGeo, darkTimberMat);
    beam.position.set(0, 2.38, cz);
    beam.castShadow = true;
    columns.add(beam);
    tagInteractable(beam, 'columns', interactables);
  }

  const crossBeamGeo = trackGeo(new THREE.BoxGeometry(0.18, 0.22, 6.45));
  for (const cx of colXs) {
    const beam = new THREE.Mesh(crossBeamGeo, darkTimberMat);
    beam.position.set(cx, 2.26, 0.6);
    beam.castShadow = true;
    columns.add(beam);
    tagInteractable(beam, 'columns', interactables);
  }

  // Diagonal structural knee braces (kèo giằng chéo) on outer bays
  const braceGeo = trackGeo(new THREE.BoxGeometry(0.09, 0.65, 0.09));
  for (const cx of [-3.45, 3.45]) {
    for (const cz of [-2.4, 2.4]) {
      const brace = new THREE.Mesh(braceGeo, darkTimberMat);
      brace.position.set(cx + (cx < 0 ? 0.26 : -0.26), 2.02, cz);
      brace.rotation.z = cx < 0 ? -Math.PI / 4 : Math.PI / 4;
      columns.add(brace);
    }
  }

  // =========================================================================
  // LAYER 3: MULTI-PURPOSE UNDERFLOOR & MOTION SENSOR LIGHTING (Gầm sàn đa năng)
  // =========================================================================
  // Tea Lounge Area (center-left underfloor bay)
  const loungeGroup = new THREE.Group();
  loungeGroup.position.set(-1.1, 0.06, 0.1);

  // Woven outdoor rug
  const rug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.025, 2.1)), brocadeMat);
  rug.position.y = 0.025;
  loungeGroup.add(rug);

  // Low solid timber tea table
  const teaTableTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.4, 0.07, 0.82)), lightTimberMat);
  teaTableTop.position.y = 0.44;
  teaTableTop.castShadow = true;
  loungeGroup.add(teaTableTop);
  const tableLegGeo = trackGeo(new THREE.BoxGeometry(0.07, 0.42, 0.07));
  for (const lx of [-0.58, 0.58]) {
    for (const lz of [-0.32, 0.32]) {
      const leg = new THREE.Mesh(tableLegGeo, darkTimberMat);
      leg.position.set(lx, 0.21, lz);
      loungeGroup.add(leg);
    }
  }

  // Ceramic tea set on table
  const teapot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 12, 10)), ceramicMat);
  teapot.scale.set(1, 0.78, 1);
  teapot.position.set(-0.12, 0.54, 0.05);
  const cupGeo = trackGeo(new THREE.CylinderGeometry(0.032, 0.025, 0.045, 10));
  for (const [tx, tz] of [
    [0.12, 0.08],
    [0.2, -0.06],
    [0.04, -0.1],
  ]) {
    const cup = new THREE.Mesh(cupGeo, ceramicMat);
    cup.position.set(tx, 0.5, tz);
    loungeGroup.add(cup);
  }
  loungeGroup.add(teapot);

  // 4 Bamboo & Cushion Stools around the tea table
  const stoolBodyGeo = trackGeo(new THREE.CylinderGeometry(0.21, 0.23, 0.32, 12));
  const stoolPadGeo = trackGeo(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 12));
  const stoolOffsets: Array<[number, number]> = [
    [-0.45, 0.72],
    [0.45, 0.72],
    [-0.45, -0.72],
    [0.45, -0.72],
  ];
  for (const [sx, sz] of stoolOffsets) {
    const stool = new THREE.Mesh(stoolBodyGeo, bambooMat);
    stool.position.set(sx, 0.18, sz);
    stool.castShadow = true;
    const pad = new THREE.Mesh(stoolPadGeo, cushionMat);
    pad.position.set(sx, 0.36, sz);
    loungeGroup.add(stool, pad);
    tagInteractable(stool, 'underfloor', interactables);
  }
  tagInteractable(teaTableTop, 'underfloor', interactables);
  underfloor.add(loungeGroup);

  // Parked Electric Bike / Scooter (Khu để xe gầm sàn) in right-rear bay
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(2.25, 0.06, -0.85);
  bikeGroup.rotation.y = -0.35;

  const wheelGeo = trackGeo(new THREE.TorusGeometry(0.28, 0.055, 8, 18));
  const wheelMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x1e2024, roughness: 0.75 }));
  const rimGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.18, 0.04, 12));
  rimGeo.rotateX(Math.PI / 2);

  for (const wx of [-0.55, 0.55]) {
    const wheel = new THREE.Mesh(wheelGeo, wheelMat);
    wheel.position.set(wx, 0.33, 0);
    wheel.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, bronzeTrimMat);
    rim.position.set(wx, 0.33, 0);
    bikeGroup.add(wheel, rim);
  }

  const bikeBodyMat = trackMat(
    new THREE.MeshStandardMaterial({ color: 0x3b6e6c, roughness: 0.28, metalness: 0.55 }),
  );
  const frameMain = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.95, 0.16, 0.16)), bikeBodyMat);
  frameMain.position.set(-0.04, 0.54, 0);
  frameMain.rotation.z = -0.12;
  const stem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.035, 0.04, 0.72, 8)), steelMat);
  stem.position.set(0.44, 0.72, 0);
  stem.rotation.z = 0.25;
  const handlebar = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.56, 8)), steelMat);
  handlebar.rotation.x = Math.PI / 2;
  handlebar.position.set(0.35, 1.03, 0);
  const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.09, 0.2)), darkTimberMat);
  seat.position.set(-0.26, 0.72, 0);
  bikeGroup.add(frameMain, stem, handlebar, seat);
  tagInteractable(frameMain, 'underfloor', interactables);
  underfloor.add(bikeGroup);

  // Ornamental wooden planter boxes along courtyard sides
  const planterGeo = trackGeo(new THREE.BoxGeometry(1.4, 0.42, 0.46));
  const shrubGeo = trackGeo(new THREE.DodecahedronGeometry(0.28, 1));
  const shrubMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x456b3c, roughness: 0.85 }));
  for (const [px, pz, rot] of [
    [-3.95, 1.2, Math.PI / 2],
    [-3.95, -1.2, Math.PI / 2],
    [3.95, -1.2, Math.PI / 2],
  ] as Array<[number, number, number]>) {
    const pGroup = new THREE.Group();
    pGroup.position.set(px, 0.06, pz);
    pGroup.rotation.y = rot;
    const box = new THREE.Mesh(planterGeo, hardwoodMat);
    box.position.y = 0.21;
    box.castShadow = true;
    pGroup.add(box);
    for (const sx of [-0.38, 0, 0.38]) {
      const bush = new THREE.Mesh(shrubGeo, shrubMat);
      bush.position.set(sx, 0.52, 0);
      bush.scale.set(1.1, 0.9, 1.0);
      pGroup.add(bush);
    }
    underfloor.add(pGroup);
  }

  // 6 Recessed Underfloor Motion-Sensor LED Downlights + PIR Sensor Dome
  const ledHousingGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14));
  const ledLensGeo = trackGeo(new THREE.CylinderGeometry(0.08, 0.08, 0.02, 14));
  const coneGeo = trackGeo(new THREE.ConeGeometry(0.95, 2.05, 16, 1, true));
  const ledCoords: Array<[number, number]> = [
    [-2.2, -1.1],
    [0.0, -1.1],
    [2.2, -1.1],
    [-2.2, 1.25],
    [0.0, 1.25],
    [2.2, 1.25],
  ];

  for (const [lx, lz] of ledCoords) {
    const housing = new THREE.Mesh(ledHousingGeo, steelMat);
    housing.position.set(lx, 2.26, lz);
    const lens = new THREE.Mesh(ledLensGeo, underfloorLedMat);
    lens.position.set(lx, 2.24, lz);
    const cone = new THREE.Mesh(coneGeo, underfloorConeMat);
    cone.position.set(lx, 1.18, lz);
    underfloor.add(housing, lens, cone);
    tagInteractable(housing, 'underfloor', interactables);
  }

  // Central PIR motion sensor module mounted cleanly on beam
  const pirModule = new THREE.Mesh(
    trackGeo(new THREE.SphereGeometry(0.075, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2)),
    ceramicMat,
  );
  pirModule.position.set(0, 2.25, 2.38);
  underfloor.add(pirModule);
  tagInteractable(pirModule, 'underfloor', interactables);

  // Underfloor motion-triggered PointLights (initially off, driven dynamically)
  const underfloorLightA = new THREE.PointLight(0xffbd66, 0, 7.5, 1.8);
  underfloorLightA.position.set(-1.6, 2.05, 0.4);
  const underfloorLightB = new THREE.PointLight(0xffbd66, 0, 7.5, 1.8);
  underfloorLightB.position.set(1.8, 2.05, 0.4);
  underfloor.add(underfloorLightA, underfloorLightB);

  // =========================================================================
  // LAYER 4: INSULATED FLOOR, VERANDA & 9-STEP THAI STAIRCASE (Sàn & Cầu thang)
  // =========================================================================
  // Layer 4a: Lower thermal XPS insulation core band (visible from edge / exploded view)
  const floorInsulation = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.72, 0.08, 6.45)),
    insulationFoamMat,
  );
  floorInsulation.position.set(0, 2.46, 0.62);
  floor.add(floorInsulation);

  // Layer 4b: Main laminated bamboo & timber deck floor
  const mainDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.92, 0.12, 6.68)),
    lightTimberMat,
  );
  mainDeck.position.set(0, 2.56, 0.64);
  mainDeck.castShadow = true;
  mainDeck.receiveShadow = true;
  floor.add(mainDeck);
  tagInteractable(mainDeck, 'floor_stairs', interactables);
  tagInteractable(floorInsulation, 'floor_stairs', interactables);

  // Perimeter dark timber floor fascia
  const fasciaFront = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.02, 0.22, 0.09)), darkTimberMat);
  fasciaFront.position.set(0, 2.52, 3.96);
  const fasciaBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(8.02, 0.22, 0.09)), darkTimberMat);
  fasciaBack.position.set(0, 2.52, -2.7);
  floor.add(fasciaFront, fasciaBack);

  // Veranda Balustrade (traditional vertical timber slats + modern black steel top rail)
  // Leave a 1.35m opening on front-right (x = 1.65 .. 3.0) for the 9-step staircase!
  const addRailingSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    slatCount: number,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    const angle = Math.atan2(dx, dz);

    const railGroup = new THREE.Group();
    railGroup.position.set((x1 + x2) / 2, 2.62, (z1 + z2) / 2);
    railGroup.rotation.y = angle;

    const topRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.065, 0.05, len)), darkTimberMat);
    topRail.position.y = 0.88;
    const steelSubRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 0.03, len)), steelMat);
    steelSubRail.position.y = 0.82;
    const botRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.045, 0.04, len)), steelMat);
    botRail.position.y = 0.1;

    railGroup.add(topRail, steelSubRail, botRail);

    const slatGeo = trackGeo(new THREE.BoxGeometry(0.03, 0.72, 0.035));
    for (let i = 0; i <= slatCount; i++) {
      const zPos = -len / 2 + (len * i) / slatCount;
      const slat = new THREE.Mesh(slatGeo, hardwoodMat);
      slat.position.set(0, 0.46, zPos);
      railGroup.add(slat);
    }

    floor.add(railGroup);
    tagInteractable(topRail, 'floor_stairs', interactables);
  };

  // Front veranda left-to-middle railing (x = -3.88 to 1.62)
  addRailingSegment(-3.88, 3.86, 1.62, 3.86, 20);
  // Front veranda far-right railing (x = 3.02 to 3.88)
  addRailingSegment(3.02, 3.86, 3.88, 3.86, 4);
  // Side veranda railings (z = 2.45 to 3.86)
  addRailingSegment(-3.88, 2.45, -3.88, 3.86, 6);
  addRailingSegment(3.88, 2.45, 3.88, 3.86, 6);

  // Authentic 9-Step Thai Wooden Staircase (Cầu thang 9 bậc)
  const stairGroup = new THREE.Group();
  const stairCenterX = 2.32;
  const stepCount = 9;
  const stairRise = 2.56;
  const stairRun = 3.15;
  const stairStartZ = 3.92;
  const stairWidth = 1.24;

  // Dual wooden stringers
  const stringerLen = Math.hypot(stairRise, stairRun) + 0.15;
  const stringerAngle = Math.atan2(stairRise, stairRun);
  const stringerGeo = trackGeo(new THREE.BoxGeometry(0.08, 0.22, stringerLen));

  for (const sx of [-stairWidth / 2 + 0.05, stairWidth / 2 - 0.05]) {
    const stringer = new THREE.Mesh(stringerGeo, darkTimberMat);
    stringer.position.set(
      stairCenterX + sx,
      stairRise / 2 + 0.04,
      stairStartZ + stairRun / 2,
    );
    stringer.rotation.x = stringerAngle;
    stringer.castShadow = true;
    stairGroup.add(stringer);
    tagInteractable(stringer, 'floor_stairs', interactables);

    // Modern steel + timber handrail parallel to stringer
    const handrail = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.055, 0.055, stringerLen + 0.1)),
      hardwoodMat,
    );
    handrail.position.set(
      stairCenterX + sx,
      stairRise / 2 + 0.94,
      stairStartZ + stairRun / 2,
    );
    handrail.rotation.x = stringerAngle;
    stairGroup.add(handrail);

    // Lower & upper newel posts
    const lowerPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 1.05, 0.09)), darkTimberMat);
    lowerPost.position.set(stairCenterX + sx, 0.56, stairStartZ + stairRun + 0.04);
    const upperPost = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.09, 0.95, 0.09)), darkTimberMat);
    upperPost.position.set(stairCenterX + sx, stairRise + 0.45, stairStartZ - 0.04);
    stairGroup.add(lowerPost, upperPost);
  }

  // 9 Individual wooden treads
  const treadGeo = trackGeo(new THREE.BoxGeometry(stairWidth + 0.04, 0.065, 0.34));
  for (let i = 0; i < stepCount; i++) {
    const frac = (i + 0.5) / stepCount;
    const tread = new THREE.Mesh(treadGeo, lightTimberMat);
    tread.position.set(
      stairCenterX,
      stairRise * (1 - frac) + 0.08,
      stairStartZ + stairRun * frac,
    );
    tread.castShadow = true;
    tread.receiveShadow = true;
    stairGroup.add(tread);
    tagInteractable(tread, 'floor_stairs', interactables);
  }

  // Ground stone landing pad at bottom of stairs
  const stairLanding = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.1, 0.72)), stoneMat);
  stairLanding.position.set(stairCenterX, 0.08, stairStartZ + stairRun + 0.25);
  stairLanding.receiveShadow = true;
  foundation.add(stairLanding);

  floor.add(stairGroup);

  // =========================================================================
  // LAYER 5: TRADITIONAL-MODERN WALLS, LOW-E GLASS & SMART INTERIOR
  // =========================================================================
  const wallBaseY = 2.62;
  const wallHeight = 2.62;
  const houseHalfW = 3.68;
  const houseBackZ = -2.55;
  const houseFrontZ = 2.38;

  // Upper corner & intermediate structural posts inside the living floor
  const upperPostGeo = trackGeo(new THREE.BoxGeometry(0.18, wallHeight, 0.18));
  for (const cx of colXs) {
    for (const cz of [houseBackZ + 0.12, houseFrontZ - 0.04]) {
      const post = new THREE.Mesh(upperPostGeo, darkTimberMat);
      post.position.set(cx, wallBaseY + wallHeight / 2, cz);
      post.castShadow = true;
      walls.add(post);
      tagInteractable(post, 'walls_glass', interactables);
    }
  }

  // Rear solid insulated wall (bamboo outer finish + bright plaster inner face)
  const backWallOuter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.36, wallHeight, 0.14)),
    bambooMat,
  );
  backWallOuter.position.set(0, wallBaseY + wallHeight / 2, houseBackZ);
  backWallOuter.castShadow = true;
  backWallOuter.receiveShadow = true;
  walls.add(backWallOuter);
  tagInteractable(backWallOuter, 'walls_glass', interactables);

  // Back interior timber wainscoting & upper light plaster panel
  const backInteriorPanel = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.1, wallHeight - 0.16, 0.04)),
    interiorWallPlasterMat,
  );
  backInteriorPanel.position.set(0, wallBaseY + wallHeight / 2, houseBackZ + 0.1);
  walls.add(backInteriorPanel);

  // Left & Right side walls: traditional woven bamboo + modern panoramic side windows
  for (const side of [-1, 1]) {
    const sx = side * houseHalfW;
    // Lower solid timber dado wall
    const lowerDado = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.15, 0.86, 4.95)),
      hardwoodMat,
    );
    lowerDado.position.set(sx, wallBaseY + 0.43, -0.08);
    lowerDado.castShadow = true;
    walls.add(lowerDado);
    tagInteractable(lowerDado, 'walls_glass', interactables);

    // Rear solid bamboo section on each side
    const rearSideSection = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.15, wallHeight - 0.86, 1.95)),
      bambooMat,
    );
    rearSideSection.position.set(sx, wallBaseY + 0.86 + (wallHeight - 0.86) / 2, -1.55);
    rearSideSection.castShadow = true;
    walls.add(rearSideSection);
    tagInteractable(rearSideSection, 'walls_glass', interactables);

    // Front-side modern Low-E panoramic glass window with dark anodized frame
    const winFrameTop = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.16, 0.12, 2.95)),
      steelMat,
    );
    winFrameTop.position.set(sx, wallBaseY + wallHeight - 0.06, 0.88);
    const winFrameMid = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.14, wallHeight - 0.86, 0.08)),
      steelMat,
    );
    winFrameMid.position.set(sx, wallBaseY + 0.86 + (wallHeight - 0.86) / 2, 0.88);
    const winGlass = new THREE.Mesh(
      trackGeo(new THREE.PlaneGeometry(2.85, wallHeight - 0.98)),
      lowEGlassMat,
    );
    winGlass.rotation.y = Math.PI / 2;
    winGlass.position.set(sx, wallBaseY + 0.86 + (wallHeight - 0.98) / 2, 0.88);
    winGlass.renderOrder = 4;

    walls.add(winFrameTop, winFrameMid, winGlass);
    tagInteractable(winGlass, 'walls_glass', interactables);
  }

  // Front Facade: Expansive Double-Glazed Low-E Sliding Glass Doors + Bamboo Wing Panels
  // Left & right bamboo wing panels
  for (const fx of [-3.02, 3.02]) {
    const wingWall = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(1.3, wallHeight, 0.14)),
      bambooMat,
    );
    wingWall.position.set(fx, wallBaseY + wallHeight / 2, houseFrontZ);
    wingWall.castShadow = true;
    walls.add(wingWall);
    tagInteractable(wingWall, 'walls_glass', interactables);
  }

  // Large central Low-E glass sliding door system (width 4.74m)
  const frontGlassHeader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.85, 0.14, 0.16)),
    steelMat,
  );
  frontGlassHeader.position.set(0, wallBaseY + wallHeight - 0.07, houseFrontZ);
  const frontGlassTrack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.85, 0.06, 0.16)),
    steelMat,
  );
  frontGlassTrack.position.set(0, wallBaseY + 0.03, houseFrontZ);
  walls.add(frontGlassHeader, frontGlassTrack);

  // 4 Glass Door Panels with slender black mullions
  const panelXs = [-1.76, -0.58, 0.58, 1.76];
  const mullionGeo = trackGeo(new THREE.BoxGeometry(0.06, wallHeight - 0.14, 0.09));
  const glassPaneGeo = trackGeo(new THREE.PlaneGeometry(1.14, wallHeight - 0.24));

  for (const px of panelXs) {
    const zOffset = Math.abs(px) < 1 ? -0.03 : 0.03; // Staggered sliding tracks
    const pane = new THREE.Mesh(glassPaneGeo, lowEGlassMat);
    pane.position.set(px, wallBaseY + wallHeight / 2 - 0.02, houseFrontZ + zOffset);
    pane.renderOrder = 5;
    walls.add(pane);
    tagInteractable(pane, 'walls_glass', interactables);
  }
  for (const mx of [-2.35, -1.17, 0.0, 1.17, 2.35]) {
    const mullion = new THREE.Mesh(mullionGeo, steelMat);
    mullion.position.set(mx, wallBaseY + wallHeight / 2 - 0.02, houseFrontZ);
    walls.add(mullion);
  }

  // Traditional Son La Thai Brocade (Thổ cẩm Thái) Decorative Frieze Band clearly visible along facade & veranda fascia
  const friezeY = wallBaseY + wallHeight - 0.16;
  const friezeFront = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.52, 0.28, 0.2)),
    brocadeMat,
  );
  friezeFront.position.set(0, friezeY, houseFrontZ + 0.02);
  const friezeBack = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.52, 0.28, 0.2)),
    brocadeMat,
  );
  friezeBack.position.set(0, friezeY, houseBackZ - 0.02);
  const friezeLeft = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.2, 0.28, 5.14)),
    brocadeMat,
  );
  friezeLeft.position.set(-houseHalfW - 0.02, friezeY, -0.08);
  const friezeRight = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.2, 0.28, 5.14)),
    brocadeMat,
  );
  friezeRight.position.set(houseHalfW + 0.02, friezeY, -0.08);
  walls.add(friezeFront, friezeBack, friezeLeft, friezeRight);
  tagInteractable(friezeFront, 'walls_glass', interactables);

  // Veranda warm architectural wall lanterns
  const lanternGeo = trackGeo(new THREE.CylinderGeometry(0.085, 0.085, 0.28, 12));
  for (const lx of [-3.02, 3.02]) {
    const cap = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12)), steelMat);
    cap.position.set(lx, wallBaseY + 2.02, houseFrontZ + 0.14);
    const lantern = new THREE.Mesh(lanternGeo, verandaLampMat);
    lantern.position.set(lx, wallBaseY + 1.85, houseFrontZ + 0.14);
    walls.add(cap, lantern);
  }

  // --- SMART INTERIOR DETAILS (Concealed tech + warm Thai-modern living room) ---
  // Interior ceiling deck (timber planks) with 4 recessed ceiling speakers (loa âm trần)
  const ceilingDeck = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(7.2, 0.1, 4.82)),
    hardwoodMat,
  );
  ceilingDeck.position.set(0, wallBaseY + wallHeight + 0.04, -0.08);
  walls.add(ceilingDeck);

  // Recessed ceiling speakers (4 circular acoustic grilles flush in wood ceiling)
  const speakerRingGeo = trackGeo(new THREE.TorusGeometry(0.16, 0.018, 8, 18));
  speakerRingGeo.rotateX(Math.PI / 2);
  const speakerGrilleGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.145, 0.02, 16));
  const speakerMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x2c2b29, roughness: 0.7 }));

  for (const [spx, spz] of [
    [-2.0, -1.1],
    [2.0, -1.1],
    [-2.0, 1.0],
    [2.0, 1.0],
  ] as Array<[number, number]>) {
    const ring = new THREE.Mesh(speakerRingGeo, bronzeTrimMat);
    ring.position.set(spx, wallBaseY + wallHeight - 0.015, spz);
    const grille = new THREE.Mesh(speakerGrilleGeo, speakerMat);
    grille.position.set(spx, wallBaseY + wallHeight - 0.02, spz);
    walls.add(ring, grille);
    tagInteractable(grille, 'smart_interior', interactables);
  }

  // Warm recessed ceiling cove light strips
  const coveStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(5.8, 0.04, 0.08)),
    interiorGlowMat,
  );
  coveStrip.position.set(0, wallBaseY + wallHeight - 0.06, houseBackZ + 0.35);
  walls.add(coveStrip);

  // Minimalist wood-finish Automated Air Conditioner (Điều hòa tự động) high on rear wall
  const acUnit = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(1.35, 0.32, 0.24)),
    lightTimberMat,
  );
  acUnit.position.set(0, wallBaseY + 2.18, houseBackZ + 0.25);
  const acVent = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.18, 0.07, 0.05)), steelMat);
  acVent.position.set(0, wallBaseY + 2.06, houseBackZ + 0.36);
  walls.add(acUnit, acVent);
  tagInteractable(acUnit, 'smart_interior', interactables);

  // Flush Glass Touch Smart Switch Panel (Công tắc cảm ứng âm tường) + Temp/Humidity Sensor
  const switchFrame = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.32, 0.44, 0.04)),
    bronzeTrimMat,
  );
  switchFrame.position.set(1.65, wallBaseY + 1.38, houseBackZ + 0.14);
  const switchFace = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.26, 0.38, 0.045)),
    smartSwitchGlowMat,
  );
  switchFace.position.set(1.65, wallBaseY + 1.38, houseBackZ + 0.15);

  const climateSensorBox = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.22, 0.22, 0.05)),
    ceramicMat,
  );
  climateSensorBox.position.set(-1.65, wallBaseY + 1.48, houseBackZ + 0.14);
  const climateSensorScreen = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.14, 0.09, 0.055)),
    sensorLedMat,
  );
  climateSensorScreen.position.set(-1.65, wallBaseY + 1.5, houseBackZ + 0.15);

  walls.add(switchFrame, switchFace, climateSensorBox, climateSensorScreen);
  tagInteractable(switchFace, 'smart_interior', interactables);
  tagInteractable(climateSensorBox, 'smart_interior', interactables);

  // Interior Furniture: Low wooden living sofa, brocade rug & coffee table
  const livingRug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.4, 0.03, 2.3)), brocadeMat);
  livingRug.position.set(0, wallBaseY + 0.025, 0.1);
  const sofaBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.6, 0.32, 0.92)), darkTimberMat);
  sofaBase.position.set(0, wallBaseY + 0.18, -1.25);
  const sofaCushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45, 0.18, 0.82)), cushionMat);
  sofaCushion.position.set(0, wallBaseY + 0.42, -1.22);
  const sofaBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.45, 0.45, 0.18)), cushionMat);
  sofaBack.position.set(0, wallBaseY + 0.65, -1.58);
  const coffeeTable = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.36, 0.8)), lightTimberMat);
  coffeeTable.position.set(0, wallBaseY + 0.2, 0.15);
  const pendantLamp = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.32, 0.26, 14)), interiorGlowMat);
  pendantLamp.position.set(0, wallBaseY + 2.12, 0.15);
  const pendantCord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.012, 0.012, 0.45, 6)), steelMat);
  pendantCord.position.set(0, wallBaseY + 2.42, 0.15);

  walls.add(livingRug, sofaBase, sofaCushion, sofaBack, coffeeTable, pendantLamp, pendantCord);
  tagInteractable(pendantLamp, 'smart_interior', interactables);
  tagInteractable(coffeeTable, 'smart_interior', interactables);

  // Interior & Veranda dynamic point lights
  const interiorLight = new THREE.PointLight(0xffbe6b, 0.4, 10, 1.6);
  interiorLight.position.set(0, wallBaseY + 1.95, 0.2);
  const verandaLight = new THREE.PointLight(0xffb454, 0.0, 8.5, 1.8);
  verandaLight.position.set(0, wallBaseY + 1.95, 3.25);
  walls.add(interiorLight, verandaLight);

  // =========================================================================
  // LAYER 6: TURTLE-SHELL THAI ROOF (MÁI MAI RÙA), KHAU CÚT & SOLAR PANELS
  // =========================================================================
  const roofBaseY = wallBaseY + wallHeight + 0.22; // y = 5.46
  const ridgeY = 2.45; // Roof peak height above eave base (~35 deg slope)
  const eaveHalfX = 5.15;
  const eaveFrontZ = 4.45;
  const eaveBackZ = -3.65;
  const ridgeHalfX = 2.65; // Hipped turtle-shell proportions!
  const ridgeZ = 0.25;

  // Custom hipped Thai turtle-shell roof BufferGeometry (with crisp bevel-like dual pitch)
  const midScale = 0.58;
  const midY = ridgeY * 0.56;
  const midHalfX = THREE.MathUtils.lerp(eaveHalfX, ridgeHalfX, 0.42);
  const midFrontZ = THREE.MathUtils.lerp(eaveFrontZ, ridgeZ, midScale);
  const midBackZ = THREE.MathUtils.lerp(eaveBackZ, ridgeZ, midScale);

  const roofPositions: number[] = [];
  const roofUvs: number[] = [];

  const pushQuad = (
    a: [number, number, number],
    b: [number, number, number],
    c: [number, number, number],
    d: [number, number, number],
    uScale = 1,
    vScale = 1,
  ) => {
    // Two triangles: a-b-c and a-c-d
    roofPositions.push(...a, ...b, ...c, ...a, ...c, ...d);
    roofUvs.push(
      0, 0,
      uScale, 0,
      uScale, vScale,
      0, 0,
      uScale, vScale,
      0, vScale,
    );
  };

  // Eave corners (y = 0 in local roofGroup space)
  const eFL: [number, number, number] = [-eaveHalfX, 0, eaveFrontZ];
  const eFR: [number, number, number] = [eaveHalfX, 0, eaveFrontZ];
  const eBR: [number, number, number] = [eaveHalfX, 0, eaveBackZ];
  const eBL: [number, number, number] = [-eaveHalfX, 0, eaveBackZ];

  // Mid break ring (creates the authentic gently curved Thai turtle-shell silhouette!)
  const mFL: [number, number, number] = [-midHalfX, midY, midFrontZ];
  const mFR: [number, number, number] = [midHalfX, midY, midFrontZ];
  const mBR: [number, number, number] = [midHalfX, midY, midBackZ];
  const mBL: [number, number, number] = [-midHalfX, midY, midBackZ];

  // Ridge endpoints
  const rL: [number, number, number] = [-ridgeHalfX, ridgeY, ridgeZ];
  const rR: [number, number, number] = [ridgeHalfX, ridgeY, ridgeZ];

  // Lower skirt faces (4 sides)
  pushQuad(eFL, eFR, mFR, mFL, 2.2, 0.8); // Front lower
  pushQuad(eBR, eBL, mBL, mBR, 2.2, 0.8); // Back lower
  pushQuad(eBL, eFL, mFL, mBL, 1.8, 0.8); // Left lower
  pushQuad(eFR, eBR, mBR, mFR, 1.8, 0.8); // Right lower

  // Upper steeper slope faces meeting ridge
  pushQuad(mFL, mFR, rR, rL, 1.6, 0.85); // Front upper
  pushQuad(mBR, mBL, rL, rR, 1.6, 0.85); // Back upper

  // Triangular hipped gable ends (Left & Right)
  roofPositions.push(...mBL, ...mFL, ...rL);
  roofUvs.push(0, 0, 1.2, 0, 0.6, 0.85);
  roofPositions.push(...mFR, ...mBR, ...rR);
  roofUvs.push(0, 0, 1.2, 0, 0.6, 0.85);

  const roofShellGeo = trackGeo(new THREE.BufferGeometry());
  roofShellGeo.setAttribute('position', new THREE.Float32BufferAttribute(roofPositions, 3));
  roofShellGeo.setAttribute('uv', new THREE.Float32BufferAttribute(roofUvs, 2));
  roofShellGeo.computeVertexNormals();

  // Make roof double-sided with dark timber soffit underside
  const roofShell = new THREE.Mesh(roofShellGeo, roofMat);
  roofShell.position.y = roofBaseY;
  roofShell.castShadow = true;
  roofShell.receiveShadow = true;
  roof.add(roofShell);
  tagInteractable(roofShell, 'roof_solar', interactables);

  // Dark wood underside soffit & thermal insulation layer directly beneath roof eave
  const soffitSlab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(eaveHalfX * 1.96, 0.14, eaveFrontZ - eaveBackZ - 0.12)),
    darkTimberMat,
  );
  soffitSlab.position.set(0, roofBaseY - 0.04, (eaveFrontZ + eaveBackZ) / 2);
  roof.add(soffitSlab);

  // Sculpted Roof Ridge Beam (Nóc mái)
  const ridgeBeam = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.11, 0.11, ridgeHalfX * 2 + 0.25, 10)),
    darkTimberMat,
  );
  ridgeBeam.rotation.z = Math.PI / 2;
  ridgeBeam.position.set(0, roofBaseY + ridgeY + 0.03, ridgeZ);
  roof.add(ridgeBeam);

  // Iconic Khau Cút (Crossed Ornamental Thai Finials at both gable peaks!)
  const createKhauCut = (side: -1 | 1) => {
    const khauGroup = new THREE.Group();
    khauGroup.position.set(side * (ridgeHalfX + 0.04), roofBaseY + ridgeY - 0.05, ridgeZ);

    const hornGeo = trackGeo(new THREE.BoxGeometry(0.11, 1.28, 0.09));
    const tipGeo = trackGeo(new THREE.ConeGeometry(0.08, 0.24, 4));

    for (const dir of [-1, 1]) {
      const hornPivot = new THREE.Group();
      hornPivot.rotation.x = dir * 0.46;
      hornPivot.rotation.z = -side * 0.12;

      const horn = new THREE.Mesh(hornGeo, lightTimberMat);
      horn.position.y = 0.45;
      horn.castShadow = true;

      const tip = new THREE.Mesh(tipGeo, bronzeTrimMat);
      tip.position.y = 1.18;

      const notch = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.15, 0.12, 0.14)), darkTimberMat);
      notch.position.y = 0.78;

      hornPivot.add(horn, tip, notch);
      khauGroup.add(hornPivot);
      tagInteractable(horn, 'roof_solar', interactables);
    }

    // Center diamond medallion at the crossing point
    const medallion = new THREE.Mesh(trackGeo(new THREE.OctahedronGeometry(0.16, 0)), bronzeTrimMat);
    medallion.position.y = 0.34;
    khauGroup.add(medallion);
    return khauGroup;
  };

  roof.add(createKhauCut(-1), createKhauCut(1));

  // Monocrystalline Solar Panel Array (6 panels flush-mounted on sunny front roof slope)
  // Compute exact front upper slope normal & angle
  const slopeDz = midFrontZ - ridgeZ;
  const slopeDy = ridgeY - midY;
  const slopeAngle = Math.atan2(slopeDy, slopeDz);

  const solarArrayGroup = new THREE.Group();
  solarArrayGroup.position.set(
    0.35,
    roofBaseY + (ridgeY + midY) / 2 + 0.09,
    (ridgeZ + midFrontZ) / 2 + 0.05,
  );
  solarArrayGroup.rotation.x = slopeAngle;

  // Sleek dark mounting rails
  for (const railZ of [-0.42, 0.42]) {
    const rail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.6, 0.04, 0.05)), steelMat);
    rail.position.set(0, -0.02, railZ);
    solarArrayGroup.add(rail);
  }

  const panelGeo = trackGeo(new THREE.BoxGeometry(1.38, 0.045, 0.88));
  for (let col = -1; col <= 1; col++) {
    for (let row = 0; row < 2; row++) {
      const panel = new THREE.Mesh(panelGeo, solarMat);
      panel.position.set(col * 1.46, 0.02, (row - 0.5) * 0.96);
      panel.castShadow = true;
      solarArrayGroup.add(panel);
      tagInteractable(panel, 'roof_solar', interactables);
    }
  }
  roof.add(solarArrayGroup);

  // Rear Rainwater Gutter & Downspout Pipe leading to the filtration tank
  const gutter = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(eaveHalfX * 1.9, 0.1, 0.14)),
    steelMat,
  );
  gutter.position.set(0, roofBaseY - 0.06, eaveBackZ - 0.05);
  const downspout = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.048, 0.048, 4.15, 10)),
    steelMat,
  );
  downspout.position.set(-4.15, roofBaseY - 2.15, -2.95);
  const elbow = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.11, 0.11, 0.82)),
    steelMat,
  );
  elbow.position.set(-4.15, roofBaseY - 0.1, -3.32);
  roof.add(gutter, downspout, elbow);

  // Highlight ring helper when a material part is actively selected
  const highlightRing = new THREE.Mesh(
    trackGeo(new THREE.RingGeometry(0.28, 0.38, 24)),
    trackMat(
      new THREE.MeshBasicMaterial({
        color: 0xf59e0b,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.88,
        depthTest: false,
      }),
    ),
  );
  highlightRing.visible = false;
  highlightRing.renderOrder = 20;
  root.add(highlightRing);

  const setSelectedPart = (partId: MaterialPartId | null) => {
    highlightRing.visible = partId !== null;
  };

  return {
    root,
    layers: {
      foundation,
      columns,
      underfloor,
      floor,
      walls,
      roof,
    },
    interactables,
    dynamicMaterials: {
      interiorGlowMat,
      verandaLampMat,
      underfloorLedMat,
      underfloorConeMat,
      smartSwitchGlowMat,
      sensorLedMat,
    },
    dynamicLights: {
      interiorLight,
      verandaLight,
      underfloorLightA,
      underfloorLightB,
    },
    setSelectedPart,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}

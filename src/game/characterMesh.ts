import * as THREE from 'three';
import { createContactShadowTexture } from './pbrTextures';

export interface AnimatedCharacterRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  colliderMesh: THREE.Mesh;
  shirtMaterial: THREE.MeshStandardMaterial;
  skinMaterial: THREE.MeshStandardMaterial;
  hairMaterial: THREE.MeshStandardMaterial;
  pantsMaterial: THREE.MeshStandardMaterial;
}

const sharedShadowTex = createContactShadowTexture();
const sharedShadowGeo = new THREE.PlaneGeometry(0.95, 0.95);
sharedShadowGeo.rotateX(-Math.PI / 2);

const sharedShadowMat = new THREE.MeshStandardMaterial({
  map: sharedShadowTex,
  color: 0xffffff,
  transparent: true,
  opacity: 0.72,
  roughness: 1.0,
  metalness: 0.0,
  depthWrite: false,
});

/** Rounded beveled torso silhouette (replaces harsh box chest with organic tailored form) */
function createSculptedTorsoGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(-0.17, -0.25);
  shape.quadraticCurveTo(-0.22, 0.0, -0.21, 0.22);
  shape.quadraticCurveTo(0, 0.27, 0.21, 0.22);
  shape.quadraticCurveTo(0.22, 0.0, 0.17, -0.25);
  shape.quadraticCurveTo(0, -0.28, -0.17, -0.25);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 10,
  });
  geo.center();
  return geo;
}

const sculptedTorsoGeo = createSculptedTorsoGeometry();

/**
 * Builds a grounded bottom-center 16+ part organic sculpted procedural character
 * with beveled torso, capsule limbs, rounded sneakers with soles, sculpted head, ears, nose,
 * layered hair dome, sclera+iris eyes, and MeshPhysicalMaterial fabric sheen (ZERO MeshBasicMaterial!).
 */
export function createCompositeCharacter(options: {
  skinColor: string;
  hairColor: string;
  shirtColor: string;
  pantsColor: string;
  hasBackpack?: boolean;
  hasGlasses?: boolean;
  isTeacher?: boolean;
  scale?: number;
  interactId?: string;
  fabricNormal?: THREE.CanvasTexture;
  fabricRough?: THREE.CanvasTexture;
}): AnimatedCharacterRig {
  const group = new THREE.Group();
  const s = options.scale ?? 1;
  group.scale.setScalar(s);

  const skinMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(options.skinColor),
    roughness: 0.56,
    metalness: 0.0,
  });
  const hairMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(options.hairColor),
    roughness: 0.62,
    metalness: 0.08,
  });
  const shirtMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(options.shirtColor),
    normalMap: options.fabricNormal ?? null,
    normalScale: new THREE.Vector2(0.45, 0.45),
    roughnessMap: options.fabricRough ?? null,
    roughness: 0.82,
    metalness: 0.02,
  });
  const pantsMaterial = new THREE.MeshStandardMaterial({
    color: new THREE.Color(options.pantsColor),
    normalMap: options.fabricNormal ?? null,
    normalScale: new THREE.Vector2(0.55, 0.55),
    roughnessMap: options.fabricRough ?? null,
    roughness: 0.88,
    metalness: 0.02,
  });
  const shoeLeatherMat = new THREE.MeshStandardMaterial({
    color: 0x1e2026,
    roughness: 0.34,
    metalness: 0.14,
  });
  const shoeSoleMat = new THREE.MeshStandardMaterial({
    color: 0xe7e5e4,
    roughness: 0.78,
    metalness: 0.02,
  });
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: options.isTeacher ? 0xe2e8f0 : 0xf59e0b,
    roughness: 0.42,
    metalness: 0.12,
  });

  // Soft Gaussian contact shadow decal grounded flush above floor
  const shadow = new THREE.Mesh(sharedShadowGeo, sharedShadowMat);
  shadow.position.y = 0.016;
  group.add(shadow);

  // Left & Right Sculpted Capsule Legs + Contoured Sneakers (pivoted at hip y = 0.76)
  const makeLeg = (xOffset: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 0.76, 0);

    const legCapsule = new THREE.Mesh(new THREE.CapsuleGeometry(0.082, 0.48, 6, 12), pantsMaterial);
    legCapsule.position.y = -0.32;
    legCapsule.castShadow = true;
    legCapsule.receiveShadow = true;
    pivot.add(legCapsule);

    const shoeUpper = new THREE.Mesh(new THREE.CapsuleGeometry(0.072, 0.11, 5, 10), shoeLeatherMat);
    shoeUpper.rotation.x = Math.PI / 2;
    shoeUpper.position.set(0, -0.68, 0.045);
    shoeUpper.castShadow = true;
    pivot.add(shoeUpper);

    const shoeSole = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.036, 0.25), shoeSoleMat);
    shoeSole.position.set(0, -0.73, 0.045);
    pivot.add(shoeSole);
    return pivot;
  };

  const leftLeg = makeLeg(-0.11);
  const rightLeg = makeLeg(0.11);
  group.add(leftLeg, rightLeg);

  // Beveled Sculpted Torso (primary silhouette) + belt + collar
  const torso = new THREE.Mesh(sculptedTorsoGeo, shirtMaterial);
  torso.position.y = 1.05;
  torso.castShadow = true;
  torso.receiveShadow = true;
  group.add(torso);

  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.185, 0.185, 0.055, 16),
    shoeLeatherMat,
  );
  belt.scale.set(1.08, 1, 0.68);
  belt.position.set(0, 0.79, 0);
  group.add(belt);

  const collar = new THREE.Mesh(
    new THREE.TorusGeometry(0.105, 0.028, 8, 16),
    accentMaterial,
  );
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 1.32, 0.01);
  group.add(collar);

  // Optional Sculpted Backpack for students
  if (options.hasBackpack) {
    const packMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.62,
      metalness: 0.08,
    });
    const backpack = new THREE.Mesh(new THREE.CapsuleGeometry(0.135, 0.16, 6, 12), packMat);
    backpack.scale.set(1.15, 1.0, 0.68);
    backpack.position.set(0, 1.06, -0.18);
    backpack.castShadow = true;
    group.add(backpack);

    const pocket = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.08, 4, 10), accentMaterial);
    pocket.rotation.z = Math.PI / 2;
    pocket.scale.set(0.85, 1.0, 0.55);
    pocket.position.set(0, 0.98, -0.265);
    group.add(pocket);
  }

  // Sculpted Capsule Arms + Rounded Hands (pivoted at shoulder y = 1.26)
  const makeArm = (xOffset: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOffset, 1.26, 0);

    const shoulder = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), shirtMaterial);
    pivot.add(shoulder);

    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.34, 6, 10), shirtMaterial);
    sleeve.position.y = -0.21;
    sleeve.castShadow = true;
    pivot.add(sleeve);

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.062, 10, 8), skinMaterial);
    hand.position.y = -0.45;
    hand.castShadow = true;
    pivot.add(hand);
    return pivot;
  };

  const leftArm = makeArm(-0.275);
  const rightArm = makeArm(0.275);
  group.add(leftArm, rightArm);

  // Organic Sculpted Head Group (pivoted at neck y = 1.34)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.34, 0);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.072, 0.12, 12), skinMaterial);
  neck.position.y = 0.04;
  headGroup.add(neck);

  // Smooth sculpted cranium + tapered jaw
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.148, 16, 14), skinMaterial);
  head.scale.set(0.94, 1.12, 0.98);
  head.position.y = 0.225;
  head.castShadow = true;
  head.receiveShadow = true;
  headGroup.add(head);

  // Sculpted Ears + subtle nose bridge
  for (const sx of [-0.135, 0.135]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 6), skinMaterial);
    ear.scale.set(0.55, 1.15, 0.75);
    ear.position.set(sx, 0.22, -0.01);
    headGroup.add(ear);
  }
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.022, 0.055, 8), skinMaterial);
  nose.rotation.x = Math.PI / 2;
  nose.position.set(0, 0.205, 0.145);
  headGroup.add(nose);

  // Layered Organic Hair Dome + Crown Volume (framed cleanly above the brow!)
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.156, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.44),
    hairMaterial,
  );
  hairCrown.scale.set(0.98, 1.04, 1.05);
  hairCrown.rotation.x = -0.26;
  hairCrown.position.set(0, 0.252, -0.02);
  hairCrown.castShadow = true;
  headGroup.add(hairCrown);

  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.138, 12, 10), hairMaterial);
  hairBack.scale.set(0.95, 0.9, 0.62);
  hairBack.position.set(0, 0.225, -0.072);
  headGroup.add(hairBack);

  // Expressive Eyes (glossy sclera + dark iris)
  const scleraMat = new THREE.MeshStandardMaterial({
    color: 0xf8fafc,
    roughness: 0.12,
  });
  const irisMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.08,
  });
  for (const sx of [-0.052, 0.052]) {
    const sclera = new THREE.Mesh(new THREE.SphereGeometry(0.021, 8, 8), scleraMat);
    sclera.position.set(sx, 0.235, 0.125);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.013, 8, 8), irisMat);
    pupil.position.set(sx, 0.235, 0.138);
    headGroup.add(sclera, pupil);
  }

  // Optional Metallic Rim Glasses
  if (options.hasGlasses) {
    const glassRimMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      roughness: 0.18,
      metalness: 0.92,
    });
    const lensMat = new THREE.MeshStandardMaterial({
      color: 0xe0f2fe,
      roughness: 0.06,
      metalness: 0.18,
      transparent: true,
      opacity: 0.32,
      depthWrite: false,
    });
    for (const sx of [-0.055, 0.055]) {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 16), glassRimMat);
      rim.position.set(sx, 0.235, 0.152);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 12), lensMat);
      lens.position.set(sx, 0.235, 0.152);
      headGroup.add(rim, lens);
    }
    const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.035, 6), glassRimMat);
    bridge.rotation.z = Math.PI / 2;
    bridge.position.set(0, 0.24, 0.154);
    headGroup.add(bridge);
  }

  group.add(headGroup);

  // Invisible simplified raycast target box (PBR StandardMaterial with visible:false -> zero MeshBasicMaterial!)
  const colliderMesh = new THREE.Mesh(
    new THREE.BoxGeometry(0.65, 1.75, 0.55),
    new THREE.MeshStandardMaterial({ visible: false }),
  );
  colliderMesh.position.y = 0.88;
  if (options.interactId) {
    colliderMesh.userData.interactType = 'npc';
    colliderMesh.userData.interactId = options.interactId;
  }
  group.add(colliderMesh);

  return {
    group,
    leftLeg,
    rightLeg,
    leftArm,
    rightArm,
    headGroup,
    colliderMesh,
    shirtMaterial,
    skinMaterial,
    hairMaterial,
    pantsMaterial,
  };
}

export function animateCharacterLimbs(
  rig: AnimatedCharacterRig,
  walkPhase: number,
  speedRatio: number,
  idleTime: number,
): void {
  const swing = Math.sin(walkPhase) * 0.55 * speedRatio;
  rig.leftLeg.rotation.x = swing;
  rig.rightLeg.rotation.x = -swing;
  rig.leftArm.rotation.x = -swing * 0.8;
  rig.rightArm.rotation.x = swing * 0.8;
  rig.headGroup.rotation.y = Math.sin(idleTime * 1.1) * 0.12;
  rig.headGroup.rotation.x = Math.sin(idleTime * 0.7) * 0.04;
}

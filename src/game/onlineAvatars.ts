import * as THREE from 'three';
import {
  animateCharacterLimbs,
  createCompositeCharacter,
  type AnimatedCharacterRig,
} from './characterMesh';
import type { DirectorAppearance, OnlinePlayerState } from './onlineTypes';

interface NameplateRig {
  sprite: THREE.Sprite;
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  texture: THREE.CanvasTexture;
  lastKey: string;
}

export interface DirectorAvatarInstance {
  id: string;
  name: string;
  platform: 'web' | 'psvita';
  avatar: DirectorAppearance;
  rig: AnimatedCharacterRig;
  nameplate: NameplateRig;
  x: number;
  y: number;
  z: number;
  yaw: number;
  targetX: number;
  targetY: number;
  targetZ: number;
  targetYaw: number;
  walkPhase: number;
  speedRatio: number;
  activity: string;
  chatBubbleText: string;
  chatBubbleUntil: number;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createNameplateRig(): NameplateRig {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.62, 0.56, 1);
  sprite.position.set(0, 2.08, 0);

  return { sprite, canvas, ctx, texture, lastKey: '' };
}

export function renderNameplate(
  plate: NameplateRig,
  name: string,
  badgeColor: string,
  activity: string,
  chatBubble: string,
  isSelf: boolean,
): void {
  const key = `${name}|${badgeColor}|${activity}|${chatBubble}|${isSelf ? '1' : '0'}`;
  if (plate.lastKey === key) return;
  plate.lastKey = key;

  const { ctx, canvas } = plate;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Optional floating chat bubble above the name badge
  if (chatBubble) {
    const trimmed = chatBubble.length > 36 ? `${chatBubble.slice(0, 35)}…` : chatBubble;
    ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
    const textW = Math.min(460, Math.max(140, ctx.measureText(trimmed).width + 38));
    const bx = (canvas.width - textW) / 2;
    drawRoundedRect(ctx, bx, 6, textW, 44, 14);
    ctx.fillStyle = 'rgba(250, 246, 238, 0.96)';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#d4a359';
    ctx.stroke();

    ctx.fillStyle = '#1c1917';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(trimmed, canvas.width / 2, 28, textW - 22);
  }

  // Main high-contrast Director nameplate plaque (compact single-line for self, full name + live activity for teammates)
  const effectiveActivity = isSelf ? '' : activity;
  const hasActivity = Boolean(effectiveActivity);
  const boxH = hasActivity ? 88 : 56;
  const boxY = hasActivity ? 68 : 96;

  ctx.font = '700 28px "Plus Jakarta Sans", system-ui, sans-serif';
  const nameText = isSelf ? `${name} (Tú)` : name;
  const nameW = ctx.measureText(nameText).width;
  ctx.font = '500 20px "Plus Jakarta Sans", system-ui, sans-serif';
  const actTrim = effectiveActivity.length > 32 ? `${effectiveActivity.slice(0, 31)}…` : effectiveActivity;
  const actW = hasActivity ? ctx.measureText(actTrim).width : 0;

  const boxW = Math.min(488, Math.max(210, Math.max(nameW + 64, actW + 44)));
  const boxX = (canvas.width - boxW) / 2;

  drawRoundedRect(ctx, boxX, boxY, boxW, boxH, 16);
  ctx.fillStyle = isSelf ? 'rgba(24, 20, 16, 0.88)' : 'rgba(18, 22, 30, 0.90)';
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = isSelf ? '#f59e0b' : '#d4a359';
  ctx.stroke();

  // Outfit color dot next to player name
  const dotX = boxX + 24;
  const dotY = boxY + 28;
  ctx.beginPath();
  ctx.arc(dotX, dotY, 9, 0, Math.PI * 2);
  ctx.fillStyle = badgeColor;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#faf6ee';
  ctx.stroke();

  // Player name
  ctx.font = '700 27px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillStyle = '#faf6ee';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(nameText, dotX + 18, dotY + 1, boxW - 56);

  // Live activity sub-line
  if (hasActivity) {
    ctx.font = '600 19px "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillStyle = '#fde68a';
    ctx.textAlign = 'center';
    ctx.fillText(actTrim, canvas.width / 2, boxY + 63, boxW - 28);
  }

  plate.texture.needsUpdate = true;
}

export function buildDirectorAvatarInstance(
  id: string,
  name: string,
  avatar: DirectorAppearance,
  isSelf: boolean,
  fabricNormal?: THREE.CanvasTexture,
  fabricRough?: THREE.CanvasTexture,
  platform: 'web' | 'psvita' = 'web',
): DirectorAvatarInstance {
  const rig = createCompositeCharacter({
    skinColor: avatar.skinColor,
    hairColor: avatar.hairColor,
    shirtColor: avatar.shirtColor,
    pantsColor: avatar.pantsColor,
    hasGlasses: avatar.hasGlasses,
    hasBackpack: avatar.hasBackpack,
    isTeacher: true,
    scale: 1.04,
    fabricNormal,
    fabricRough,
  });

  // Add distinctive Director tie / collar emblem in chosen accent color
  const tieMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(avatar.accentColor),
    roughness: 0.42,
    metalness: 0.18,
  });
  const tie = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.31, 0.04), tieMat);
  tie.position.set(0, 1.09, 0.125);
  rig.group.add(tie);

  // Golden Director lapel pin on chest
  const pinMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    roughness: 0.25,
    metalness: 0.85,
  });
  const pin = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.014, 10), pinMat);
  pin.rotation.x = Math.PI / 2;
  pin.position.set(0.11, 1.18, 0.13);
  rig.group.add(pin);

  const nameplate = createNameplateRig();
  rig.group.add(nameplate.sprite);

  const displayName = platform === 'psvita' ? `${name} [PS Vita]` : name;
  renderNameplate(nameplate, displayName, avatar.shirtColor, '', '', isSelf);

  return {
    id,
    name,
    platform,
    avatar: { ...avatar },
    rig,
    nameplate,
    x: -21,
    y: 0,
    z: -10.8,
    yaw: Math.PI,
    targetX: -21,
    targetY: 0,
    targetZ: -10.8,
    targetYaw: Math.PI,
    walkPhase: 0,
    speedRatio: 0,
    activity: '',
    chatBubbleText: '',
    chatBubbleUntil: 0,
  };
}

export function disposeDirectorAvatarInstance(instance: DirectorAvatarInstance): void {
  instance.nameplate.texture.dispose();
  (instance.nameplate.sprite.material as THREE.SpriteMaterial).dispose();
  instance.rig.group.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
    if (mesh.material) {
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      mats.forEach((m) => m.dispose());
    }
  });
}

function shortestAngleDiff(current: number, target: number): number {
  let diff = (target - current) % (Math.PI * 2);
  if (diff > Math.PI) diff -= Math.PI * 2;
  if (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export class OnlineDirectorAvatarManager {
  private scene: THREE.Scene;
  private fabricNormal?: THREE.CanvasTexture;
  private fabricRough?: THREE.CanvasTexture;
  private remoteAvatars = new Map<string, DirectorAvatarInstance>();

  constructor(
    scene: THREE.Scene,
    fabricNormal?: THREE.CanvasTexture,
    fabricRough?: THREE.CanvasTexture,
  ) {
    this.scene = scene;
    this.fabricNormal = fabricNormal;
    this.fabricRough = fabricRough;
  }

  public syncRoster(players: OnlinePlayerState[], selfId: string | null): void {
    const activeIds = new Set<string>();
    for (let i = 0; i < players.length; i++) {
      const p = players[i];
      if (p.id === selfId) continue;
      activeIds.add(p.id);
      let existing = this.remoteAvatars.get(p.id);
      if (!existing) {
        const playerPlatform = p.platform === 'psvita' ? 'psvita' : 'web';
        existing = buildDirectorAvatarInstance(
          p.id,
          p.name,
          p.avatar,
          false,
          this.fabricNormal,
          this.fabricRough,
          playerPlatform,
        );
        existing.x = p.x;
        existing.y = p.y;
        existing.z = p.z;
        existing.yaw = p.yaw;
        existing.targetX = p.x;
        existing.targetY = p.y;
        existing.targetZ = p.z;
        existing.targetYaw = p.yaw;
        existing.activity = p.activity;
        existing.rig.group.position.set(p.x, p.y, p.z);
        existing.rig.group.rotation.y = p.yaw + Math.PI;
        const displayName =
          existing.platform === 'psvita' ? `${existing.name} [PS Vita]` : existing.name;
        renderNameplate(
          existing.nameplate,
          displayName,
          existing.avatar.shirtColor,
          existing.activity,
          '',
          false,
        );
        this.scene.add(existing.rig.group);
        this.remoteAvatars.set(p.id, existing);
      } else {
        existing.targetX = p.x;
        existing.targetY = p.y;
        existing.targetZ = p.z;
        existing.targetYaw = p.yaw;
        existing.speedRatio = p.speedRatio;
        existing.activity = p.activity;
        existing.rig.group.visible = p.playMode !== 'drive';
      }
    }

    for (const [id, inst] of this.remoteAvatars.entries()) {
      if (!activeIds.has(id)) {
        this.scene.remove(inst.rig.group);
        disposeDirectorAvatarInstance(inst);
        this.remoteAvatars.delete(id);
      }
    }
  }

  public applyRemoteMove(
    playerId: string,
    x: number,
    y: number,
    z: number,
    yaw: number,
    speedRatio: number,
    playMode: string,
    activity?: string,
  ): void {
    const inst = this.remoteAvatars.get(playerId);
    if (!inst) return;
    // Snap cleanly on big teleports / floor jumps (> 18m) so players don't fly through buildings
    const jumpDist = Math.hypot(x - inst.x, z - inst.z) + Math.abs(y - inst.y);
    if (jumpDist > 18) {
      inst.x = x;
      inst.y = y;
      inst.z = z;
      inst.yaw = yaw;
    }
    inst.targetX = x;
    inst.targetY = y;
    inst.targetZ = z;
    inst.targetYaw = yaw;
    inst.speedRatio = speedRatio;
    inst.rig.group.visible = playMode !== 'drive';
    if (activity !== undefined) {
      inst.activity = activity;
    }
  }

  public applyRemoteActivity(playerId: string, activity: string): void {
    const inst = this.remoteAvatars.get(playerId);
    if (!inst) return;
    inst.activity = activity;
  }

  public showChatBubble(playerId: string, text: string, nowMs: number): void {
    const inst = this.remoteAvatars.get(playerId);
    if (!inst) return;
    inst.chatBubbleText = text;
    inst.chatBubbleUntil = nowMs + 6500;
  }

  public update(dt: number, elapsedSec: number, nowMs: number): void {
    const damp = 1 - Math.exp(-12 * dt);
    for (const inst of this.remoteAvatars.values()) {
      const prevX = inst.x;
      const prevZ = inst.z;
      inst.x += (inst.targetX - inst.x) * damp;
      inst.y += (inst.targetY - inst.y) * damp;
      inst.z += (inst.targetZ - inst.z) * damp;
      inst.yaw += shortestAngleDiff(inst.yaw, inst.targetYaw) * damp;

      const moved = Math.hypot(inst.x - prevX, inst.z - prevZ);
      const liveSpeed = Math.min(1.2, Math.max(inst.speedRatio, moved / Math.max(dt * 4.5, 0.01)));
      if (liveSpeed > 0.06) {
        inst.walkPhase += dt * (6.2 + liveSpeed * 5.2);
      }

      inst.rig.group.position.set(inst.x, inst.y, inst.z);
      inst.rig.group.rotation.y = inst.yaw + Math.PI;
      animateCharacterLimbs(inst.rig, inst.walkPhase, liveSpeed, elapsedSec * 1.4);

      const bubble = nowMs < inst.chatBubbleUntil ? inst.chatBubbleText : '';
      const displayName = inst.platform === 'psvita' ? `${inst.name} [PS Vita]` : inst.name;
      renderNameplate(
        inst.nameplate,
        displayName,
        inst.avatar.shirtColor,
        inst.activity,
        bubble,
        false,
      );
    }
  }

  public clearAll(): void {
    for (const inst of this.remoteAvatars.values()) {
      this.scene.remove(inst.rig.group);
      disposeDirectorAvatarInstance(inst);
    }
    this.remoteAvatars.clear();
  }
}

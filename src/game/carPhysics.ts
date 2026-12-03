export interface CarState {
  x: number;
  z: number;
  yaw: number; // Same convention as playerYaw: 0 = North (-Z), Math.PI = South (+Z), -PI/2 = East (+X)
  speed: number; // Forward speed in m/s (negative = reverse)
  steerAngle: number; // Visual wheel steer angle in radians (-0.52 .. +0.52)
  wheelSpin: number; // Cumulative wheel rotation in radians
}

export interface CarInput {
  throttle: boolean;
  brakeReverse: boolean;
  steerLeft: boolean;
  steerRight: boolean;
  handbrake: boolean;
  turbo: boolean;
}

export interface CarColliderBox {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export interface CarBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export const CAR_RADIUS = 1.65;
export const CAR_MAX_FORWARD_SPEED = 32.0; // ~115 km/h
export const CAR_MAX_TURBO_SPEED = 42.0; // ~151 km/h across the giant patio!
export const CAR_MAX_REVERSE_SPEED = -12.0;

/**
 * Pure deterministic arcade-smooth vehicle physics & circle-vs-AABB collision resolver.
 * Decoupled from Three.js so it can be unit-tested directly with node:test.
 */
export function stepCarPhysics(
  prev: CarState,
  input: CarInput,
  dt: number,
  colliders: readonly CarColliderBox[],
  bounds: CarBounds,
): { state: CarState; hitWall: boolean } {
  const safeDt = Math.min(Math.max(dt, 0.001), 0.05);
  let speed = prev.speed;

  const maxSpeed = input.turbo ? CAR_MAX_TURBO_SPEED : CAR_MAX_FORWARD_SPEED;
  const accel = input.turbo ? 24.0 : 17.5;
  const brakeForce = 30.0;
  const reverseAccel = 12.0;

  if (input.handbrake) {
    const decel = 38.0 * safeDt;
    if (Math.abs(speed) <= decel) speed = 0;
    else speed -= Math.sign(speed) * decel;
  } else if (input.throttle && !input.brakeReverse) {
    if (speed < 0) {
      speed = Math.min(0, speed + brakeForce * safeDt);
    } else {
      speed = Math.min(maxSpeed, speed + accel * safeDt);
    }
  } else if (input.brakeReverse && !input.throttle) {
    if (speed > 0.25) {
      speed = Math.max(0, speed - brakeForce * safeDt);
    } else {
      speed = Math.max(CAR_MAX_REVERSE_SPEED, speed - reverseAccel * safeDt);
    }
  } else {
    // Natural rolling friction & aerodynamic drag
    const drag = Math.exp(-1.85 * safeDt);
    speed *= drag;
    if (Math.abs(speed) < 0.08) speed = 0;
  }

  // Smooth steering wheel response
  const targetSteer =
    (input.steerLeft ? 1 : 0) - (input.steerRight ? 1 : 0);
  const maxSteer = 0.52;
  const steerLerp = 1 - Math.exp(-10.0 * safeDt);
  const steerAngle = prev.steerAngle + (targetSteer * maxSteer - prev.steerAngle) * steerLerp;

  // Turn yaw proportionally to speed (steering works smoothly in both forward & reverse)
  let yaw = prev.yaw;
  if (Math.abs(speed) > 0.12) {
    const speedFactor = Math.min(1, Math.abs(speed) / 7.5);
    const highSpeedStability = 1 / (1 + Math.abs(speed) * 0.016);
    const turnDir = speed >= 0 ? 1 : -1;
    yaw += steerAngle * 3.35 * speedFactor * highSpeedStability * turnDir * safeDt;
  }

  // Forward direction matching schoolScene convention: dirX = -sin(yaw), dirZ = -cos(yaw)
  const dirX = -Math.sin(yaw);
  const dirZ = -Math.cos(yaw);

  let x = prev.x + dirX * speed * safeDt;
  let z = prev.z + dirZ * speed * safeDt;
  let hitWall = false;

  // Resolve against campus perimeter bounds
  if (x < bounds.minX + CAR_RADIUS) {
    x = bounds.minX + CAR_RADIUS;
    hitWall = true;
  } else if (x > bounds.maxX - CAR_RADIUS) {
    x = bounds.maxX - CAR_RADIUS;
    hitWall = true;
  }
  if (z < bounds.minZ + CAR_RADIUS) {
    z = bounds.minZ + CAR_RADIUS;
    hitWall = true;
  } else if (z > bounds.maxZ - CAR_RADIUS) {
    z = bounds.maxZ - CAR_RADIUS;
    hitWall = true;
  }

  // Resolve against solid outdoor obstacle boxes (2 passes for crisp corners)
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < CAR_RADIUS * CAR_RADIUS) {
        hitWall = true;
        const dist = Math.sqrt(distSq);
        if (dist > 0.0001) {
          const push = CAR_RADIUS - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          const penLeft = Math.abs(x - box.minX);
          const penRight = Math.abs(box.maxX - x);
          const penTop = Math.abs(z - box.minZ);
          const penBottom = Math.abs(box.maxZ - z);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) x = box.minX - CAR_RADIUS;
          else if (minPen === penRight) x = box.maxX + CAR_RADIUS;
          else if (minPen === penTop) z = box.minZ - CAR_RADIUS;
          else z = box.maxZ + CAR_RADIUS;
        }
      }
    }
  }

  if (hitWall) {
    // Smooth speed reduction on grazing walls without dead-stopping on slight scrapes
    speed *= 0.62;
  }

  const wheelSpin = prev.wheelSpin + (speed * safeDt) / 0.36;

  return {
    state: {
      x,
      z,
      yaw,
      speed,
      steerAngle,
      wheelSpin,
    },
    hitWall,
  };
}

export function getCarGear(speed: number): 'P' | 'D' | 'R' {
  if (speed > 0.25) return 'D';
  if (speed < -0.25) return 'R';
  return 'P';
}

export function getCarSpeedKmh(speed: number): number {
  return Math.round(Math.abs(speed) * 3.6);
}

#include "world_layout.h"
#include <algorithm>
#include <cmath>

namespace neira {

namespace {

constexpr float CAR_RADIUS = 1.65f;
constexpr float CAR_MAX_FORWARD_SPEED = 32.0f;
constexpr float CAR_MAX_TURBO_SPEED = 42.0f;
constexpr float CAR_MAX_REVERSE_SPEED = -12.0f;

std::vector<Box2D> buildOutdoorColliders() {
  std::vector<Box2D> boxes;
  // Main 20-story building solid core (south & north facades leave entrance open at X in [-6, 6], Z=12)
  boxes.push_back({-52.0f, -6.5f, -18.0f, 12.0f});
  boxes.push_back({6.5f, 52.0f, -18.0f, 12.0f});
  // Mega office outer boundary walls when driving outside
  boxes.push_back({-52.0f, -2.0f, -43.5f, -3.5f});
  // Amusement park Ferris wheel base & drop tower base
  boxes.push_back({108.0f, 116.0f, -100.0f, -92.0f});
  boxes.push_back({154.0f, 162.0f, -102.0f, -94.0f});
  boxes.push_back({181.0f, 189.0f, -272.0f, -264.0f});
  // Mission Center building walls
  boxes.push_back({352.0f, 363.0f, 199.0f, 221.0f});
  boxes.push_back({373.0f, 384.0f, 199.0f, 221.0f});
  return boxes;
}

std::vector<WarpLocation> buildWarpLocations() {
  return {
    {"despacho", "Despacho de Direccion", "Edificio PB", -21.0f, -12.2f, 3.1415926f, 0},
    {"ascensor", "Ascensor Central (20 Plantas)", "Edificio PB", -2.6f, 2.2f, 3.1415926f, 0},
    {"estadio", "Gran Estadio Principal", "Deportes", 0.0f, 30.0f, 3.1415926f, 0},
    {"parking", "Parking VIP y Coche Director", "Exterior Norte", 35.0f, -60.0f, -1.5707963f, 0},
    {"parque", "Parque Atracciones 7x NeiraLand", "Ocio Este", 96.0f, -62.0f, -1.5707963f, 0},
    {"piscina", "Piscina Olimpica", "Acuatico Este", 174.0f, 62.0f, -1.5707963f, 0},
    {"gimnasio", "Gimnasio Gigante 10x", "Deportes Este", 368.0f, 145.0f, 0.0f, 0},
    {"misiones", "Centro de Misiones", "Campus Este", 368.0f, 195.0f, 3.1415926f, 0},
    {"atletismo", "Pista de Atletismo", "Deportes Oeste", -130.0f, -54.0f, 1.5707963f, 0},
    {"pabellon", "Pabellon de Espectaculos", "Oeste", -102.0f, 44.0f, 3.1415926f, 0}
  };
}

} // namespace

const std::vector<Box2D>& getOutdoorColliders() {
  static const std::vector<Box2D> colliders = buildOutdoorColliders();
  return colliders;
}

const std::vector<WarpLocation>& getWarpLocations() {
  static const std::vector<WarpLocation> warps = buildWarpLocations();
  return warps;
}

bool isInsideBox(float x, float z, const Box2D& box) {
  return x >= box.minX && x <= box.maxX && z >= box.minZ && z <= box.maxZ;
}

bool isInsideBuildingFootprint(float x, float z, int floor) {
  if (isInsideBox(x, z, WorldConstants::BUILDING)) return true;
  if (floor == 0 && isInsideBox(x, z, WorldConstants::MEGA_OFFICE)) return true;
  return false;
}

bool isNearElevator(float x, float z) {
  float dx = x - WorldConstants::ELEVATOR_STAND_X;
  float dz = z - WorldConstants::ELEVATOR_STAND_Z;
  return (dx * dx + dz * dz) < (3.4f * 3.4f);
}

bool isNearOfficeDesk(float x, float z, int floor) {
  if (floor != 0) return false;
  float dx = x - WorldConstants::DESK_INTERACT_X;
  float dz = z - WorldConstants::DESK_INTERACT_Z;
  return (dx * dx + dz * dz) < (4.2f * 4.2f);
}

std::string resolveFloorLabel(int floor) {
  if (floor <= 0) return "Planta Baja";
  return "Planta " + std::to_string(floor);
}

std::string resolveRoomName(float x, float z, int floor) {
  if (floor == 0 && isInsideBox(x, z, WorldConstants::MEGA_OFFICE)) {
    return "Despacho de Direccion";
  }
  if (isInsideBox(x, z, WorldConstants::BUILDING)) {
    if (isNearElevator(x, z)) return "Ascensor Central";
    if (z > -2.5f && z < 3.5f) {
      return "Pasillo Principal · " + resolveFloorLabel(floor);
    }
    return "Aula / Zona · " + resolveFloorLabel(floor);
  }
  if (isInsideBox(x, z, WorldConstants::MAIN_STADIUM)) {
    return "Gran Estadio Principal";
  }
  if (isInsideBox(x, z, WorldConstants::SHOW_PAVILION)) {
    return "Pabellon de Espectaculos";
  }
  if (isInsideBox(x, z, WorldConstants::GIANT_GYM)) {
    return "Gimnasio Gigante 10x";
  }
  if (isInsideBox(x, z, WorldConstants::MISSION_CENTER)) {
    return "Centro de Misiones";
  }
  if (isInsideBox(x, z, WorldConstants::OLYMPIC_POOL)) {
    return "Piscina Olimpica";
  }
  if (isInsideBox(x, z, WorldConstants::AMUSEMENT_PARK)) {
    return "Parque Atracciones 7x NeiraLand";
  }
  if (isInsideBox(x, z, WorldConstants::ATHLETICS_TRACK)) {
    return "Pista de Atletismo";
  }
  if (isInsideBox(x, z, WorldConstants::TEACHER_PARKING)) {
    return "Mega Parking VIP 7x";
  }
  return "Patio Campus IES ADRIAN NEIRA";
}

void resolvePlayerMovement(
    float& x,
    float& z,
    float yaw,
    int floor,
    float moveForward,
    float moveRight,
    bool sprinting,
    float dt,
    float& outSpeedRatio) {
  float mag = std::sqrt(moveForward * moveForward + moveRight * moveRight);
  if (mag < 0.05f) {
    outSpeedRatio = 0.0f;
    return;
  }
  if (mag > 1.0f) {
    moveForward /= mag;
    moveRight /= mag;
    mag = 1.0f;
  }

  const float baseSpeed = sprinting ? 11.2f : 5.6f;
  outSpeedRatio = sprinting ? mag * 1.15f : mag;

  // Match Three.js schoolScene forward convention: (-sin(yaw), -cos(yaw))
  const float fwdX = -std::sin(yaw);
  const float fwdZ = -std::cos(yaw);
  const float rightX = std::cos(yaw);
  const float rightZ = -std::sin(yaw);

  float nextX = x + (fwdX * moveForward + rightX * moveRight) * baseSpeed * dt;
  float nextZ = z + (fwdZ * moveForward + rightZ * moveRight) * baseSpeed * dt;

  if (floor > 0) {
    // Upper floors are confined inside the 20-story tower interior
    nextX = std::clamp(nextX, WorldConstants::BUILDING.minX + PLAYER_RADIUS,
                       WorldConstants::BUILDING.maxX - PLAYER_RADIUS);
    nextZ = std::clamp(nextZ, WorldConstants::BUILDING.minZ + PLAYER_RADIUS,
                       WorldConstants::BUILDING.maxZ - PLAYER_RADIUS);
  } else {
    nextX = std::clamp(nextX, WorldConstants::CAMPUS_OUTDOOR.minX + PLAYER_RADIUS,
                       WorldConstants::CAMPUS_OUTDOOR.maxX - PLAYER_RADIUS);
    nextZ = std::clamp(nextZ, WorldConstants::CAMPUS_OUTDOOR.minZ + PLAYER_RADIUS,
                       WorldConstants::CAMPUS_OUTDOOR.maxZ - PLAYER_RADIUS);
  }

  x = nextX;
  z = nextZ;
}

bool stepCarPhysics(
    CarState& car,
    const CarInput& input,
    float dt) {
  const float safeDt = std::clamp(dt, 0.001f, 0.05f);
  float speed = car.speed;

  const float maxSpeed = input.turbo ? CAR_MAX_TURBO_SPEED : CAR_MAX_FORWARD_SPEED;
  const float accel = input.turbo ? 24.0f : 17.5f;
  const float brakeForce = 30.0f;
  const float reverseAccel = 12.0f;

  if (input.handbrake) {
    const float decel = 38.0f * safeDt;
    if (std::fabs(speed) <= decel) speed = 0.0f;
    else speed -= (speed > 0.0f ? 1.0f : -1.0f) * decel;
  } else if (input.throttle && !input.brakeReverse) {
    if (speed < 0.0f) speed = std::min(0.0f, speed + brakeForce * safeDt);
    else speed = std::min(maxSpeed, speed + accel * safeDt);
  } else if (input.brakeReverse && !input.throttle) {
    if (speed > 0.25f) speed = std::max(0.0f, speed - brakeForce * safeDt);
    else speed = std::max(CAR_MAX_REVERSE_SPEED, speed - reverseAccel * safeDt);
  } else {
    speed *= std::exp(-1.85f * safeDt);
    if (std::fabs(speed) < 0.08f) speed = 0.0f;
  }

  const float targetSteer = (input.steerLeft ? 1.0f : 0.0f) - (input.steerRight ? 1.0f : 0.0f);
  const float maxSteer = 0.52f;
  const float steerLerp = 1.0f - std::exp(-10.0f * safeDt);
  car.steerAngle += (targetSteer * maxSteer - car.steerAngle) * steerLerp;

  if (std::fabs(speed) > 0.12f) {
    const float speedFactor = std::min(1.0f, std::fabs(speed) / 7.5f);
    const float highSpeedStability = 1.0f / (1.0f + std::fabs(speed) * 0.016f);
    const float turnDir = speed >= 0.0f ? 1.0f : -1.0f;
    car.yaw += car.steerAngle * 3.35f * speedFactor * highSpeedStability * turnDir * safeDt;
  }

  const float dirX = -std::sin(car.yaw);
  const float dirZ = -std::cos(car.yaw);
  float x = car.x + dirX * speed * safeDt;
  float z = car.z + dirZ * speed * safeDt;
  bool hitWall = false;

  const auto& bounds = WorldConstants::CAMPUS_OUTDOOR;
  if (x < bounds.minX + CAR_RADIUS) { x = bounds.minX + CAR_RADIUS; hitWall = true; }
  else if (x > bounds.maxX - CAR_RADIUS) { x = bounds.maxX - CAR_RADIUS; hitWall = true; }
  if (z < bounds.minZ + CAR_RADIUS) { z = bounds.minZ + CAR_RADIUS; hitWall = true; }
  else if (z > bounds.maxZ - CAR_RADIUS) { z = bounds.maxZ - CAR_RADIUS; hitWall = true; }

  const auto& colliders = getOutdoorColliders();
  for (int pass = 0; pass < 2; ++pass) {
    for (const auto& box : colliders) {
      const float closestX = std::max(box.minX, std::min(x, box.maxX));
      const float closestZ = std::max(box.minZ, std::min(z, box.maxZ));
      const float dx = x - closestX;
      const float dz = z - closestZ;
      const float distSq = dx * dx + dz * dz;
      if (distSq < CAR_RADIUS * CAR_RADIUS) {
        hitWall = true;
        const float dist = std::sqrt(distSq);
        if (dist > 0.0001f) {
          const float push = CAR_RADIUS - dist;
          x += (dx / dist) * push;
          z += (dz / dist) * push;
        } else {
          x = box.minX - CAR_RADIUS;
        }
      }
    }
  }

  if (hitWall) speed *= 0.62f;

  car.x = x;
  car.z = z;
  car.speed = speed;
  car.wheelSpin += (speed * safeDt) / 0.36f;
  return hitWall;
}

} // namespace neira

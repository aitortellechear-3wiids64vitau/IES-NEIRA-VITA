#pragma once
#include "types.h"
#include <vector>

namespace neira {

struct Box2D {
  float minX;
  float maxX;
  float minZ;
  float maxZ;
};

struct WarpLocation {
  const char* id;
  const char* label;
  const char* category;
  float x;
  float z;
  float yaw;
  int floor;
};

namespace WorldConstants {
  // Main 20-story Tower Footprint (-52..52 x -18..12)
  constexpr Box2D BUILDING = {-52.0f, 52.0f, -18.0f, 12.0f};
  // Mega Despacho on Ground Floor (-52..-2 x -43.5..-3.5)
  constexpr Box2D MEGA_OFFICE = {-52.0f, -2.0f, -43.5f, -3.5f};
  // Central Elevator Shaft (-4.2..-1.0 x 3.6..6.8)
  constexpr Box2D ELEVATOR_SHAFT = {-4.2f, -1.0f, 3.6f, 6.8f};
  constexpr float ELEVATOR_STAND_X = -2.6f;
  constexpr float ELEVATOR_STAND_Z = 5.0f;

  // Full Campus Outdoor Bounds
  constexpr Box2D CAMPUS_OUTDOOR = {-264.0f, 550.0f, -372.0f, 425.0f};

  // Landmarks matching schoolLayout.ts
  constexpr Box2D MAIN_STADIUM = {-42.0f, 42.0f, 32.0f, 92.0f};
  constexpr Box2D SHOW_PAVILION = {-130.0f, -74.0f, 40.0f, 84.0f};
  constexpr Box2D GIANT_GYM = {278.0f, 458.0f, 32.0f, 172.0f};
  constexpr Box2D MISSION_CENTER = {352.0f, 384.0f, 199.0f, 221.0f};
  constexpr Box2D OLYMPIC_POOL = {148.0f, 252.0f, 20.0f, 104.0f};
  constexpr Box2D AMUSEMENT_PARK = {72.0f, 542.0f, -366.0f, 14.0f};
  constexpr Box2D ATHLETICS_TRACK = {-254.0f, -68.0f, -126.0f, 8.0f};
  constexpr Box2D TEACHER_PARKING = {-256.0f, 56.0f, -322.0f, -50.0f};

  constexpr float CAR_SPAWN_X = 40.0f;
  constexpr float CAR_SPAWN_Z = -60.0f;
  constexpr float CAR_SPAWN_YAW = -1.5707963f;

  constexpr float DESK_INTERACT_X = -21.0f;
  constexpr float DESK_INTERACT_Z = -14.8f;
}

const std::vector<Box2D>& getOutdoorColliders();
const std::vector<WarpLocation>& getWarpLocations();

bool isInsideBox(float x, float z, const Box2D& box);
bool isInsideBuildingFootprint(float x, float z, int floor);
bool isNearElevator(float x, float z);
bool isNearOfficeDesk(float x, float z, int floor);

std::string resolveRoomName(float x, float z, int floor);
std::string resolveFloorLabel(int floor);

void resolvePlayerMovement(
    float& x,
    float& z,
    float yaw,
    int floor,
    float moveForward,
    float moveRight,
    bool sprinting,
    float dt,
    float& outSpeedRatio);

bool stepCarPhysics(
    CarState& car,
    const CarInput& input,
    float dt);

} // namespace neira

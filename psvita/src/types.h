#pragma once
#include <cstdint>
#include <string>
#include <vector>

namespace neira {

static constexpr int MAX_ROOM_PLAYERS = 10;
static constexpr int NUM_FLOORS = 20;
static constexpr float FLOOR_HEIGHT = 4.5f;
static constexpr float PLAYER_EYE_HEIGHT = 1.66f;
static constexpr float PLAYER_RADIUS = 0.42f;

enum class GamePhase {
  TITLE = 0,
  PLAYING = 1,
  PAUSED = 2
};

enum class PlayMode {
  DESK = 0,
  ROAM = 1,
  DRIVE = 2
};

enum class ActiveModal {
  NONE = 0,
  PARTE_DESK = 1,
  ELEVATOR = 2,
  MAP = 3,
  ONLINE_MENU = 4
};

enum class FaultSeverity {
  LEVE = 0,
  GRAVE = 1,
  MUY_GRAVE = 2
};

struct DirectorAppearance {
  std::string skinColor = "#f1c29b";
  std::string hairColor = "#2c1e16";
  std::string shirtColor = "#1e3a5f";
  std::string pantsColor = "#1f2937";
  std::string accentColor = "#d4a359";
  bool hasGlasses = true;
  bool hasBackpack = false;
};

struct OnlinePlayerState {
  std::string id;
  std::string name;
  bool isHost = false;
  std::string platform = "web"; // "web" or "psvita"
  DirectorAppearance avatar;
  float x = -21.0f;
  float y = 0.0f;
  float z = -10.8f;
  float yaw = 3.1415926f;
  int floor = 0;
  float speedRatio = 0.0f;
  PlayMode playMode = PlayMode::ROAM;
  std::string roomName = "Despacho de Dirección";
  std::string activity = "En el instituto";
  std::string lastChatText;
  uint64_t chatBubbleUntilMs = 0;

  // Smoothed interpolation state for rendering remote directors
  float renderX = -21.0f;
  float renderY = 0.0f;
  float renderZ = -10.8f;
  float renderYaw = 3.1415926f;
  float walkPhase = 0.0f;
};

struct OnlineChatMessage {
  std::string id;
  std::string kind; // "chat", "system", "action"
  std::string senderName;
  std::string senderColor;
  std::string text;
  std::string timestamp;
};

struct StudentIncident {
  std::string id;
  std::string studentName;
  std::string course;
  std::string teacherName;
  std::string subject;
  std::string location;
  std::string incidentTitle;
  std::string description;
  std::string studentExcuse;
  FaultSeverity recommendedSeverity = FaultSeverity::LEVE;
  std::string recommendedSanction = "Amonestación oral y aviso a familia";
};

struct SentParteRecord {
  std::string id;
  int expedienteNumber = 1;
  std::string studentName;
  std::string course;
  std::string incidentTitle;
  FaultSeverity severity = FaultSeverity::LEVE;
  std::string sanction;
  std::string principalNotes;
  std::string signedBy;
  std::string parentReply;
  std::string timestamp;
};

struct CarState {
  float x = 40.0f;
  float z = -60.0f;
  float yaw = -1.5707963f; // Facing East (+X)
  float speed = 0.0f;
  float steerAngle = 0.0f;
  float wheelSpin = 0.0f;
};

struct CarInput {
  bool throttle = false;
  bool brakeReverse = false;
  bool steerLeft = false;
  bool steerRight = false;
  bool handbrake = false;
  bool turbo = false;
};

struct SignaturePoint {
  float x; // Normalized 0..1 inside signature pad
  float y; // Normalized 0..1 inside signature pad
  bool penDown;
};

} // namespace neira

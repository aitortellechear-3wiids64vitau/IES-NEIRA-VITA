#pragma once
#include "types.h"
#include <string>
#include <vector>

namespace neira {

static constexpr int VITA_SCREEN_W = 960;
static constexpr int VITA_SCREEN_H = 544;

struct TouchButton {
  float x, y, w, h;
  int id;
};

struct UiRenderState {
  GamePhase phase = GamePhase::TITLE;
  PlayMode playMode = PlayMode::ROAM;
  ActiveModal activeModal = ActiveModal::NONE;

  // Player & World
  float playerX = -21.0f;
  float playerY = 0.0f;
  float playerZ = -12.2f;
  float playerYaw = 3.1415926f;
  float playerPitch = 0.0f;
  int floor = 0;
  std::string roomName = "Despacho de Direccion";
  std::string floorLabel = "Planta Baja";
  std::string clockStr = "09:15";
  int orderScore = 76;
  int sentCount = 0;

  // Car
  CarState car;

  // Online Cross-Play
  bool onlineConnected = false;
  std::string serverUrl = "ws://192.168.1.50:3000/ws";
  std::string roomCode;
  std::string selfId;
  std::string directorName = "Dir.Vita";
  DirectorAppearance localAvatar;
  std::vector<OnlinePlayerState> remotePlayers;
  std::vector<OnlineChatMessage> chatMessages;
  std::string statusBanner;

  // Title / Online lobby
  int titleTab = 0; // 0=Main, 1=Create, 2=Join
  std::string joinCodeDraft;
  bool keyboardOpen = false;
  int keyboardTarget = 0; // 0=ServerURL, 1=RoomCode, 2=DirectorName, 3=Chat
  std::string keyboardDraft;
  int keyboardCursorIdx = 0;

  // Parte Desk
  StudentIncident currentIncident;
  FaultSeverity chosenSeverity = FaultSeverity::LEVE;
  int chosenSanctionIdx = 0;
  std::vector<SignaturePoint> signaturePoints;
  std::string lastParentReply;

  // Elevator / Map cursor
  int elevatorCursor = 0;
  int mapCursor = 0;

  // Menu cursor
  int menuCursor = 0;
};

class VitaRenderer {
public:
  bool init();
  void shutdown();

  void renderFrame(const UiRenderState& state, float elapsedSec, std::vector<TouchButton>& outButtons);

private:
  unsigned int fontTexId_ = 0;

  void initFontTexture();
  void setPerspective(float fovDeg, float aspect, float zNear, float zFar);
  void setOrtho2D();

  void drawBox3D(float cx, float cy, float cz, float sx, float sy, float sz, float r, float g, float b, float a = 1.0f);
  void drawFloorPlane(float x1, float z1, float x2, float z2, float y, float r, float g, float b);
  void drawDirectorMesh(const OnlinePlayerState& p, float elapsedSec);
  void drawCarMesh(const CarState& car);
  void drawCampusWorld(const UiRenderState& state, float elapsedSec);

  void drawRect2D(float x, float y, float w, float h, float r, float g, float b, float a);
  void drawRectOutline2D(float x, float y, float w, float h, float r, float g, float b, float a);
  void drawText2D(float x, float y, float scale, const std::string& text, float r, float g, float b, float a = 1.0f);
  void drawTouchButton(std::vector<TouchButton>& btns, int id, float x, float y, float w, float h,
                       const std::string& label, float br, float bg, float bb, bool highlighted = false);
};

} // namespace neira

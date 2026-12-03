#include "incidents_data.h"
#include "json_mini.h"
#include "net_ws.h"
#include "renderer_vgl.h"
#include "types.h"
#include "world_layout.h"

#include <psp2/ctrl.h>
#include <psp2/kernel/processmgr.h>
#include <psp2/net/net.h>
#include <psp2/net/netctl.h>
#include <psp2/sysmodule.h>
#include <psp2/touch.h>

#include <algorithm>
#include <cmath>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <vector>

namespace {

uint64_t getTimeMs() {
  return sceKernelGetProcessTimeWide() / 1000ULL;
}

std::string formatClock(int totalMins) {
  int h = (totalMins / 60) % 24;
  int m = totalMins % 60;
  char buf[16];
  std::snprintf(buf, sizeof(buf), "%02d:%02d", h, m);
  return std::string(buf);
}

float shortestAngleDiff(float current, float target) {
  float diff = std::fmod(target - current, 6.2831853f);
  if (diff > 3.1415926f) diff -= 6.2831853f;
  if (diff < -3.1415926f) diff += 6.2831853f;
  return diff;
}

void initVitaNetwork() {
  sceSysmoduleLoadModule(SCE_SYSMODULE_NET);
  static uint8_t netMem[1024 * 1024];
  SceNetInitParam initParam{};
  initParam.memory = netMem;
  initParam.size = sizeof(netMem);
  initParam.flags = 0;
  sceNetInit(&initParam);
  sceNetCtlInit();
}

void shutdownVitaNetwork() {
  sceNetCtlTerm();
  sceNetTerm();
  sceSysmoduleUnloadModule(SCE_SYSMODULE_NET);
}

} // namespace

int main() {
  using namespace neira;

  sceCtrlSetSamplingMode(SCE_CTRL_MODE_ANALOG);
  sceTouchSetSamplingState(SCE_TOUCH_PORT_FRONT, SCE_TOUCH_SAMPLING_STATE_START);
  initVitaNetwork();

  VitaRenderer renderer;
  renderer.init();

  VitaWebSocketClient wsClient;

  UiRenderState state;
  state.currentIncident = generateIncident(1);
  state.car.x = WorldConstants::CAR_SPAWN_X;
  state.car.z = WorldConstants::CAR_SPAWN_Z;
  state.car.yaw = WorldConstants::CAR_SPAWN_YAW;

  int incidentCounter = 2;
  int clockMinutes = 9 * 60 + 15;
  state.clockStr = formatClock(clockMinutes);

  SceCtrlData pad{}, prevPad{};
  SceTouchData touch{}, prevTouch{};
  std::vector<TouchButton> buttons;

  uint64_t lastFrameMs = getTimeMs();
  uint64_t lastNetSyncMs = lastFrameMs;
  uint64_t lastClockTickMs = lastFrameMs;
  const uint64_t startMs = lastFrameMs;
  bool running = true;

  auto applyKeyboardResult = [&]() {
    if (state.keyboardTarget == 0) {
      if (!state.keyboardDraft.empty()) state.serverUrl = state.keyboardDraft;
    } else if (state.keyboardTarget == 1) {
      std::string upper;
      for (char c : state.keyboardDraft) {
        if ((c >= 'a' && c <= 'z') || (c >= 'A' && c <= 'Z') || (c >= '0' && c <= '9')) {
          upper.push_back(static_cast<char>(std::toupper(static_cast<unsigned char>(c))));
        }
      }
      state.joinCodeDraft = upper.substr(0, 6);
    } else if (state.keyboardTarget == 2) {
      if (state.keyboardDraft.size() >= 2) state.directorName = state.keyboardDraft.substr(0, 20);
    } else if (state.keyboardTarget == 3) {
      if (!state.keyboardDraft.empty() && state.onlineConnected) {
        wsClient.sendText(buildChatJson(state.keyboardDraft));
      }
    }
    state.keyboardOpen = false;
  };

  auto handleButtonClick = [&](int id) {
    if (state.keyboardOpen) {
      static const char* ROWS[] = {
        "1234567890:-/",
        "QWERTYUIOP._?",
        "ASDFGHJKL!@# ",
        "ZXCVBNMabcdef"
      };
      if (id >= 700 && id < 780) {
        int r = (id - 700) / 20;
        int c = (id - 700) % 20;
        if (r >= 0 && r < 4 && c < static_cast<int>(std::strlen(ROWS[r]))) {
          char ch = ROWS[r][c];
          if (state.keyboardTarget == 0 || state.keyboardTarget == 3) {
            if (ch >= 'A' && ch <= 'Z' && state.keyboardTarget == 0) {
              ch = static_cast<char>(ch - 'A' + 'a');
            }
          }
          state.keyboardDraft.push_back(ch);
        }
      } else if (id == 801) state.keyboardDraft += "ws://192.168.1.";
      else if (id == 802) state.keyboardDraft += ":3000/ws";
      else if (id == 803) state.keyboardDraft.push_back(' ');
      else if (id == 804 && !state.keyboardDraft.empty()) state.keyboardDraft.pop_back();
      else if (id == 805) applyKeyboardResult();
      else if (id == 806) state.keyboardOpen = false;
      else if (id == 807) state.keyboardDraft.clear();
      return;
    }

    if (state.phase == GamePhase::TITLE) {
      if (id == 100) {
        state.onlineConnected = false;
        state.phase = GamePhase::PLAYING;
        state.activeModal = ActiveModal::NONE;
        state.playMode = PlayMode::ROAM;
        state.statusBanner = "Modo Individual iniciado";
      } else if (id == 101) {
        state.titleTab = 1;
        state.statusBanner.clear();
      } else if (id == 102) {
        state.titleTab = 2;
        state.statusBanner.clear();
      } else if (id == 103 || id == 111) {
        state.keyboardOpen = true;
        state.keyboardTarget = 0;
        state.keyboardDraft = state.serverUrl;
      } else if (id == 104 || id == 112) {
        state.keyboardOpen = true;
        state.keyboardTarget = 2;
        state.keyboardDraft = state.directorName;
      } else if (id == 110) {
        state.keyboardOpen = true;
        state.keyboardTarget = 1;
        state.keyboardDraft = state.joinCodeDraft;
      } else if (id == 116) {
        state.titleTab = 0;
        state.statusBanner.clear();
      } else if (id == 115) {
        std::string err;
        if (!wsClient.connectUrl(state.serverUrl, err)) {
          state.statusBanner = err;
        } else {
          if (state.titleTab == 1) {
            wsClient.sendText(buildCreateRoomJson(state.directorName, state.localAvatar));
          } else {
            wsClient.sendText(buildJoinRoomJson(state.joinCodeDraft, state.directorName, state.localAvatar));
          }
          state.statusBanner = "Conectando a sala Cross-Play...";
        }
      }
      return;
    }

    // In-game buttons
    if (id == 201) {
      state.activeModal = (state.activeModal == ActiveModal::PARTE_DESK) ? ActiveModal::NONE : ActiveModal::PARTE_DESK;
    } else if (id == 202) {
      state.activeModal = (state.activeModal == ActiveModal::ELEVATOR) ? ActiveModal::NONE : ActiveModal::ELEVATOR;
    } else if (id == 203) {
      state.activeModal = (state.activeModal == ActiveModal::MAP) ? ActiveModal::NONE : ActiveModal::MAP;
    } else if (id == 204) {
      if (state.playMode == PlayMode::DRIVE) {
        state.playMode = PlayMode::ROAM;
        state.playerX = state.car.x - 2.6f;
        state.playerZ = state.car.z;
        state.floor = 0;
        state.playerY = 0.0f;
      } else {
        state.floor = 0;
        state.playerY = 0.0f;
        state.playMode = PlayMode::DRIVE;
      }
      if (state.onlineConnected) {
        wsClient.sendText(buildActivityJson(
            state.playMode == PlayMode::DRIVE ? "Conduciendo VIP desde PS Vita" : "Recorriendo el campus",
            state.roomName));
      }
    } else if (id == 205 && state.onlineConnected) {
      state.keyboardOpen = true;
      state.keyboardTarget = 3;
      state.keyboardDraft.clear();
    } else if (id == 206) {
      if (state.onlineConnected) wsClient.disconnect();
      state.onlineConnected = false;
      state.remotePlayers.clear();
      state.phase = GamePhase::TITLE;
      state.titleTab = 0;
    } else if (id == 301) state.chosenSeverity = FaultSeverity::LEVE;
    else if (id == 302) state.chosenSeverity = FaultSeverity::GRAVE;
    else if (id == 303) state.chosenSeverity = FaultSeverity::MUY_GRAVE;
    else if (id == 304) {
      state.chosenSanctionIdx = (state.chosenSanctionIdx + 1) % static_cast<int>(getSanctionOptions().size());
    } else if (id == 305) {
      state.signaturePoints.clear();
    } else if (id == 306) {
      int delta = 0;
      const auto& sanctions = getSanctionOptions();
      SentParteRecord rec = createParteRecord(
          state.currentIncident,
          state.sentCount + 1,
          state.chosenSeverity,
          sanctions[state.chosenSanctionIdx % sanctions.size()],
          state.directorName,
          state.clockStr,
          delta);
      state.sentCount++;
      state.orderScore = std::clamp(state.orderScore + delta, 15, 100);
      state.lastParentReply = rec.parentReply;
      state.signaturePoints.clear();
      state.currentIncident = generateIncident(incidentCounter++);
      if (state.onlineConnected) {
        wsClient.sendText(buildParteSubmitJson(rec, delta));
      }
      state.statusBanner = "Parte enviado a " + rec.studentName;
    } else if (id == 307 || id == 499 || id == 599) {
      state.activeModal = ActiveModal::NONE;
    } else if (id >= 400 && id < 400 + NUM_FLOORS) {
      int targetFloor = id - 400;
      state.floor = targetFloor;
      state.playerY = targetFloor * FLOOR_HEIGHT;
      state.playerX = WorldConstants::ELEVATOR_STAND_X;
      state.playerZ = 2.0f;
      state.playMode = PlayMode::ROAM;
      state.activeModal = ActiveModal::NONE;
    } else if (id >= 500 && id < 599) {
      const auto& warps = getWarpLocations();
      int wIdx = id - 500;
      if (wIdx >= 0 && wIdx < static_cast<int>(warps.size())) {
        state.floor = warps[wIdx].floor;
        state.playerY = warps[wIdx].floor * FLOOR_HEIGHT;
        state.playerX = warps[wIdx].x;
        state.playerZ = warps[wIdx].z;
        state.playerYaw = warps[wIdx].yaw;
        state.playMode = PlayMode::ROAM;
        state.activeModal = ActiveModal::NONE;
      }
    }
  };

  while (running) {
    uint64_t nowMs = getTimeMs();
    float dt = static_cast<float>(nowMs - lastFrameMs) / 1000.0f;
    dt = std::clamp(dt, 0.001f, 0.05f);
    lastFrameMs = nowMs;

    prevPad = pad;
    prevTouch = touch;
    sceCtrlPeekBufferPositive(0, &pad, 1);
    sceTouchPeek(SCE_TOUCH_PORT_FRONT, &touch, 1);

    auto pressed = [&](uint32_t btn) {
      return ((pad.buttons & btn) != 0) && ((prevPad.buttons & btn) == 0);
    };

    // Poll Cross-Play WebSocket messages from shared Web + PS Vita server
    if (wsClient.isConnected()) {
      std::vector<ServerEvent> events;
      std::string discReason;
      wsClient.poll(events, discReason);
      if (!discReason.empty()) {
        state.onlineConnected = false;
        state.statusBanner = discReason;
      }
      for (const auto& ev : events) {
        if (ev.type == "room:joined") {
          state.onlineConnected = true;
          state.selfId = ev.selfId;
          state.roomCode = ev.roomCode;
          state.orderScore = ev.orderScore;
          clockMinutes = ev.clockMinutes;
          state.clockStr = formatClock(clockMinutes);
          state.remotePlayers = ev.players;
          state.chatMessages = ev.messages;
          state.phase = GamePhase::PLAYING;
          state.activeModal = ActiveModal::NONE;
          state.statusBanner = "Cross-Play conectado · Sala " + ev.roomCode;
        } else if (ev.type == "room:error") {
          state.statusBanner = ev.errorMessage;
        } else if (ev.type == "player:joined" && ev.hasJoinedPlayer) {
          state.remotePlayers.push_back(ev.joinedPlayer);
          if (ev.hasChatMsg) state.chatMessages.push_back(ev.chatMsg);
        } else if (ev.type == "player:left") {
          state.remotePlayers.erase(
              std::remove_if(state.remotePlayers.begin(), state.remotePlayers.end(),
                             [&](const OnlinePlayerState& p) { return p.id == ev.playerId; }),
              state.remotePlayers.end());
          if (ev.hasChatMsg) state.chatMessages.push_back(ev.chatMsg);
        } else if (ev.type == "player:moved") {
          for (auto& p : state.remotePlayers) {
            if (p.id == ev.playerId) {
              p.x = ev.moveX;
              p.y = ev.moveY;
              p.z = ev.moveZ;
              p.yaw = ev.moveYaw;
              p.floor = ev.moveFloor;
              p.speedRatio = ev.moveSpeedRatio;
              p.playMode = ev.movePlayMode;
              p.roomName = ev.moveRoomName;
              p.activity = ev.moveActivity;
              break;
            }
          }
        } else if (ev.type == "player:updated") {
          for (auto& p : state.remotePlayers) {
            if (p.id == ev.playerId) {
              p.activity = ev.activity;
              if (!ev.roomName.empty()) p.roomName = ev.roomName;
              break;
            }
          }
        } else if (ev.type == "chat:message" && ev.hasChatMsg) {
          state.chatMessages.push_back(ev.chatMsg);
          if (state.chatMessages.size() > 40) {
            state.chatMessages.erase(state.chatMessages.begin());
          }
        } else if (ev.type == "parte:added") {
          state.orderScore = ev.orderScore;
          if (ev.hasChatMsg) state.chatMessages.push_back(ev.chatMsg);
          if (ev.hasParte) {
            state.statusBanner = "Parte compartido: " + ev.parteStudent;
          }
        } else if (ev.type == "room:clock") {
          clockMinutes = ev.clockMinutes;
          state.clockStr = formatClock(clockMinutes);
          state.orderScore = ev.orderScore;
        }
      }
    }

    // Smooth remote director interpolation
    float damp = 1.0f - std::exp(-12.0f * dt);
    for (auto& p : state.remotePlayers) {
      if (p.id == state.selfId) continue;
      p.renderX += (p.x - p.renderX) * damp;
      p.renderY += (p.y - p.renderY) * damp;
      p.renderZ += (p.z - p.renderZ) * damp;
      p.renderYaw += shortestAngleDiff(p.renderYaw, p.yaw) * damp;
    }

    // Handle Front Touchscreen taps & Parte Signature Pad drawing
    if (touch.reportNum > 0) {
      float tx = static_cast<float>(touch.report[0].x) * (static_cast<float>(VITA_SCREEN_W) / 1920.0f);
      float ty = static_cast<float>(touch.report[0].y) * (static_cast<float>(VITA_SCREEN_H) / 1088.0f);

      // Drawing signature inside Parte Desk pad (76..526, 312..424)
      if (state.phase == GamePhase::PLAYING && state.activeModal == ActiveModal::PARTE_DESK && !state.keyboardOpen) {
        if (tx >= 76.0f && tx <= 526.0f && ty >= 312.0f && ty <= 424.0f) {
          if (state.signaturePoints.size() < 600) {
            state.signaturePoints.push_back({
              (tx - 76.0f) / 450.0f,
              (ty - 312.0f) / 112.0f,
              prevTouch.reportNum > 0
            });
          }
        }
      }

      if (prevTouch.reportNum == 0) {
        for (int i = static_cast<int>(buttons.size()) - 1; i >= 0; --i) {
          const auto& b = buttons[i];
          if (tx >= b.x && tx <= b.x + b.w && ty >= b.y && ty <= b.y + b.h) {
            handleButtonClick(b.id);
            break;
          }
        }
      }
    }

    // Physical Vita Controls
    if (!state.keyboardOpen) {
      if (state.phase == GamePhase::TITLE) {
        if (state.titleTab == 0) {
          if (pressed(SCE_CTRL_DOWN)) state.menuCursor = (state.menuCursor + 1) % 3;
          if (pressed(SCE_CTRL_UP)) state.menuCursor = (state.menuCursor + 2) % 3;
          if (pressed(SCE_CTRL_CROSS)) handleButtonClick(100 + state.menuCursor);
        } else if (pressed(SCE_CTRL_CIRCLE)) {
          handleButtonClick(116);
        }
      } else if (state.phase == GamePhase::PLAYING) {
        if (pressed(SCE_CTRL_TRIANGLE)) handleButtonClick(201);
        if (pressed(SCE_CTRL_SQUARE)) handleButtonClick(202);
        if (pressed(SCE_CTRL_CIRCLE)) {
          if (state.activeModal != ActiveModal::NONE) state.activeModal = ActiveModal::NONE;
          else handleButtonClick(203);
        }
        if (pressed(SCE_CTRL_SELECT) && state.onlineConnected) handleButtonClick(205);
        if (pressed(SCE_CTRL_START)) handleButtonClick(206);

        if (state.activeModal == ActiveModal::NONE) {
          // Analog stick axes normalized (-1..+1) with deadzone
          auto normAxis = [](uint8_t v) -> float {
            float f = (static_cast<float>(v) - 128.0f) / 127.0f;
            return (std::fabs(f) < 0.16f) ? 0.0f : f;
          };
          float lx = normAxis(pad.lx);
          float ly = normAxis(pad.ly);
          float rx = normAxis(pad.rx);
          float ry = normAxis(pad.ry);

          if (state.playMode == PlayMode::DRIVE) {
            CarInput ci;
            ci.throttle = (ly < -0.2f) || ((pad.buttons & SCE_CTRL_CROSS) != 0);
            ci.brakeReverse = (ly > 0.2f);
            ci.steerLeft = (lx < -0.2f) || ((pad.buttons & SCE_CTRL_LEFT) != 0);
            ci.steerRight = (lx > 0.2f) || ((pad.buttons & SCE_CTRL_RIGHT) != 0);
            ci.handbrake = (pad.buttons & SCE_CTRL_LTRIGGER) != 0;
            ci.turbo = (pad.buttons & SCE_CTRL_RTRIGGER) != 0;
            stepCarPhysics(state.car, ci, dt);
            state.playerX = state.car.x;
            state.playerZ = state.car.z;
            state.playerYaw = state.car.yaw;
            state.floor = 0;
            state.playerY = 0.0f;
          } else {
            state.playerYaw -= rx * 2.2f * dt;
            state.playerPitch = std::clamp(state.playerPitch - ry * 1.6f * dt, -1.25f, 1.25f);

            float moveFwd = -ly;
            float moveRight = lx;
            if (pad.buttons & SCE_CTRL_UP) moveFwd += 1.0f;
            if (pad.buttons & SCE_CTRL_DOWN) moveFwd -= 1.0f;
            if (pad.buttons & SCE_CTRL_LEFT) moveRight -= 1.0f;
            if (pad.buttons & SCE_CTRL_RIGHT) moveRight += 1.0f;

            bool sprint = (pad.buttons & SCE_CTRL_LTRIGGER) != 0;
            float speedRatio = 0.0f;
            resolvePlayerMovement(state.playerX, state.playerZ, state.playerYaw,
                                  state.floor, moveFwd, moveRight, sprint, dt, speedRatio);

            if (pressed(SCE_CTRL_CROSS)) {
              if (isNearOfficeDesk(state.playerX, state.playerZ, state.floor)) {
                handleButtonClick(201);
              } else if (isNearElevator(state.playerX, state.playerZ)) {
                handleButtonClick(202);
              } else {
                float dx = state.playerX - state.car.x;
                float dz = state.playerZ - state.car.z;
                if (state.floor == 0 && (dx * dx + dz * dz) < 20.0f) {
                  handleButtonClick(204);
                }
              }
            }
          }

          state.roomName = resolveRoomName(state.playerX, state.playerZ, state.floor);
          state.floorLabel = resolveFloorLabel(state.floor);
        }
      }
    }

    // Local school clock tick in solo mode (server drives clock in online mode)
    if (!state.onlineConnected && (nowMs - lastClockTickMs > 3500ULL)) {
      lastClockTickMs = nowMs;
      clockMinutes = (clockMinutes + 1) % (24 * 60);
      state.clockStr = formatClock(clockMinutes);
    }

    // Broadcast PS Vita transform at ~15 Hz to Web + PS Vita teammates
    if (state.onlineConnected && state.phase == GamePhase::PLAYING && (nowMs - lastNetSyncMs >= 66ULL)) {
      lastNetSyncMs = nowMs;
      std::string act = (state.playMode == PlayMode::DRIVE)
                            ? "Conduciendo VIP desde PS Vita"
                            : "Patrullando desde PS Vita";
      wsClient.sendText(buildMoveJson(
          state.playerX, state.playerY, state.playerZ,
          state.playerYaw, state.floor, 0.8f,
          state.playMode, state.roomName, act));
    }

    float elapsedSec = static_cast<float>(nowMs - startMs) / 1000.0f;
    renderer.renderFrame(state, elapsedSec, buttons);
  }

  wsClient.disconnect();
  renderer.shutdown();
  shutdownVitaNetwork();
  sceKernelExitProcess(0);
  return 0;
}

#pragma once
#include "types.h"
#include <string>
#include <vector>

namespace neira {

struct ServerEvent {
  std::string type;
  std::string selfId;
  std::string roomCode;
  std::string errorMessage;
  std::string playerId;
  std::string newHostId;
  std::string activity;
  std::string roomName;

  int orderScore = 76;
  int clockMinutes = 9 * 60 + 15;

  // For player:joined
  OnlinePlayerState joinedPlayer;
  bool hasJoinedPlayer = false;

  // For player:moved
  float moveX = 0.0f;
  float moveY = 0.0f;
  float moveZ = 0.0f;
  float moveYaw = 0.0f;
  int moveFloor = 0;
  float moveSpeedRatio = 0.0f;
  PlayMode movePlayMode = PlayMode::ROAM;
  std::string moveRoomName;
  std::string moveActivity;

  // For room:joined snapshot
  std::vector<OnlinePlayerState> players;
  std::vector<OnlineChatMessage> messages;

  // For single chat/action/system message
  OnlineChatMessage chatMsg;
  bool hasChatMsg = false;

  // For parte:added
  std::string parteStudent;
  std::string parteTitle;
  bool hasParte = false;
};

std::string jsonEscape(const std::string& s);

std::string buildCreateRoomJson(const std::string& name, const DirectorAppearance& avatar);
std::string buildJoinRoomJson(const std::string& code, const std::string& name, const DirectorAppearance& avatar);
std::string buildLeaveRoomJson();
std::string buildMoveJson(float x, float y, float z, float yaw, int floor, float speedRatio, PlayMode mode, const std::string& roomName, const std::string& activity);
std::string buildActivityJson(const std::string& activity, const std::string& roomName);
std::string buildChatJson(const std::string& text);
std::string buildParteSubmitJson(const SentParteRecord& rec, int orderDelta);
std::string buildPingJson();

bool parseServerEvent(const std::string& json, ServerEvent& out);

} // namespace neira

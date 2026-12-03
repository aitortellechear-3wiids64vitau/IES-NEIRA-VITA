#include "json_mini.h"
#include <cctype>
#include <cstdio>
#include <cstdlib>

namespace neira {

namespace {

void skipWs(const std::string& s, size_t& pos) {
  while (pos < s.size() && (s[pos] == ' ' || s[pos] == '\t' || s[pos] == '\n' || s[pos] == '\r')) {
    ++pos;
  }
}

bool parseString(const std::string& s, size_t& pos, std::string& out) {
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '"') return false;
  ++pos;
  out.clear();
  while (pos < s.size()) {
    char c = s[pos++];
    if (c == '"') return true;
    if (c == '\\' && pos < s.size()) {
      char esc = s[pos++];
      switch (esc) {
        case '"': out.push_back('"'); break;
        case '\\': out.push_back('\\'); break;
        case '/': out.push_back('/'); break;
        case 'b': out.push_back('\b'); break;
        case 'f': out.push_back('\f'); break;
        case 'n': out.push_back('\n'); break;
        case 'r': out.push_back('\r'); break;
        case 't': out.push_back('\t'); break;
        case 'u':
          if (pos + 4 <= s.size()) pos += 4;
          out.push_back('?');
          break;
        default: out.push_back(esc); break;
      }
    } else {
      out.push_back(c);
    }
  }
  return false;
}

bool skipValue(const std::string& s, size_t& pos);

bool skipObject(const std::string& s, size_t& pos) {
  if (pos >= s.size() || s[pos] != '{') return false;
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
  while (pos < s.size()) {
    std::string key;
    if (!parseString(s, pos, key)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    if (!skipValue(s, pos)) return false;
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
    return false;
  }
  return false;
}

bool skipArray(const std::string& s, size_t& pos) {
  if (pos >= s.size() || s[pos] != '[') return false;
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == ']') { ++pos; return true; }
  while (pos < s.size()) {
    if (!skipValue(s, pos)) return false;
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == ']') { ++pos; return true; }
    return false;
  }
  return false;
}

bool parseRawNumber(const std::string& s, size_t& pos, double& out) {
  skipWs(s, pos);
  size_t start = pos;
  if (pos < s.size() && s[pos] == '-') ++pos;
  while (pos < s.size() && (std::isdigit(static_cast<unsigned char>(s[pos])) || s[pos] == '.' || s[pos] == 'e' || s[pos] == 'E' || s[pos] == '+' || s[pos] == '-')) {
    if ((s[pos] == '+' || s[pos] == '-') && pos > start && s[pos - 1] != 'e' && s[pos - 1] != 'E') break;
    ++pos;
  }
  if (pos == start) return false;
  out = std::strtod(s.substr(start, pos - start).c_str(), nullptr);
  return true;
}

bool parseBool(const std::string& s, size_t& pos, bool& out) {
  skipWs(s, pos);
  if (s.compare(pos, 4, "true") == 0) { pos += 4; out = true; return true; }
  if (s.compare(pos, 5, "false") == 0) { pos += 5; out = false; return true; }
  return false;
}

bool skipValue(const std::string& s, size_t& pos) {
  skipWs(s, pos);
  if (pos >= s.size()) return false;
  char c = s[pos];
  if (c == '"') { std::string tmp; return parseString(s, pos, tmp); }
  if (c == '{') return skipObject(s, pos);
  if (c == '[') return skipArray(s, pos);
  if (c == 't' || c == 'f') { bool b = false; return parseBool(s, pos, b); }
  if (s.compare(pos, 4, "null") == 0) { pos += 4; return true; }
  double num = 0.0;
  return parseRawNumber(s, pos, num);
}

PlayMode parsePlayModeStr(const std::string& m) {
  if (m == "desk") return PlayMode::DESK;
  if (m == "drive") return PlayMode::DRIVE;
  return PlayMode::ROAM;
}

const char* playModeStr(PlayMode m) {
  switch (m) {
    case PlayMode::DESK: return "desk";
    case PlayMode::DRIVE: return "drive";
    case PlayMode::ROAM: return "roam";
  }
  return "roam";
}

bool parseAvatarObj(const std::string& s, size_t& pos, DirectorAppearance& av) {
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '{') return skipValue(s, pos);
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
  while (pos < s.size()) {
    std::string k;
    if (!parseString(s, pos, k)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    if (k == "skinColor") parseString(s, pos, av.skinColor);
    else if (k == "hairColor") parseString(s, pos, av.hairColor);
    else if (k == "shirtColor") parseString(s, pos, av.shirtColor);
    else if (k == "pantsColor") parseString(s, pos, av.pantsColor);
    else if (k == "accentColor") parseString(s, pos, av.accentColor);
    else if (k == "hasGlasses") parseBool(s, pos, av.hasGlasses);
    else if (k == "hasBackpack") parseBool(s, pos, av.hasBackpack);
    else skipValue(s, pos);
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
    return false;
  }
  return false;
}

bool parsePlayerObj(const std::string& s, size_t& pos, OnlinePlayerState& p) {
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '{') return skipValue(s, pos);
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
  while (pos < s.size()) {
    std::string k;
    if (!parseString(s, pos, k)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    double d = 0.0;
    if (k == "id") parseString(s, pos, p.id);
    else if (k == "name") parseString(s, pos, p.name);
    else if (k == "isHost") parseBool(s, pos, p.isHost);
    else if (k == "platform") parseString(s, pos, p.platform);
    else if (k == "avatar") parseAvatarObj(s, pos, p.avatar);
    else if (k == "x") { parseRawNumber(s, pos, d); p.x = static_cast<float>(d); p.renderX = p.x; }
    else if (k == "y") { parseRawNumber(s, pos, d); p.y = static_cast<float>(d); p.renderY = p.y; }
    else if (k == "z") { parseRawNumber(s, pos, d); p.z = static_cast<float>(d); p.renderZ = p.z; }
    else if (k == "yaw") { parseRawNumber(s, pos, d); p.yaw = static_cast<float>(d); p.renderYaw = p.yaw; }
    else if (k == "floor") { parseRawNumber(s, pos, d); p.floor = static_cast<int>(d); }
    else if (k == "speedRatio") { parseRawNumber(s, pos, d); p.speedRatio = static_cast<float>(d); }
    else if (k == "playMode") { std::string m; parseString(s, pos, m); p.playMode = parsePlayModeStr(m); }
    else if (k == "roomName") parseString(s, pos, p.roomName);
    else if (k == "activity") parseString(s, pos, p.activity);
    else skipValue(s, pos);
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
    return false;
  }
  return false;
}

bool parseChatMsgObj(const std::string& s, size_t& pos, OnlineChatMessage& m) {
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '{') return skipValue(s, pos);
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
  while (pos < s.size()) {
    std::string k;
    if (!parseString(s, pos, k)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    if (k == "id") parseString(s, pos, m.id);
    else if (k == "kind") parseString(s, pos, m.kind);
    else if (k == "senderName") parseString(s, pos, m.senderName);
    else if (k == "senderColor") parseString(s, pos, m.senderColor);
    else if (k == "text") parseString(s, pos, m.text);
    else if (k == "timestamp") parseString(s, pos, m.timestamp);
    else skipValue(s, pos);
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
    return false;
  }
  return false;
}

bool parseRoomSnapshotObj(const std::string& s, size_t& pos, ServerEvent& out) {
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '{') return skipValue(s, pos);
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
  while (pos < s.size()) {
    std::string k;
    if (!parseString(s, pos, k)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    double d = 0.0;
    if (k == "code") {
      parseString(s, pos, out.roomCode);
    } else if (k == "orderScore") {
      parseRawNumber(s, pos, d);
      out.orderScore = static_cast<int>(d);
    } else if (k == "clockMinutes") {
      parseRawNumber(s, pos, d);
      out.clockMinutes = static_cast<int>(d);
    } else if (k == "players") {
      skipWs(s, pos);
      if (pos < s.size() && s[pos] == '[') {
        ++pos;
        skipWs(s, pos);
        while (pos < s.size() && s[pos] != ']') {
          OnlinePlayerState p;
          if (!parsePlayerObj(s, pos, p)) return false;
          out.players.push_back(p);
          skipWs(s, pos);
          if (pos < s.size() && s[pos] == ',') ++pos;
        }
        if (pos < s.size() && s[pos] == ']') ++pos;
      } else {
        skipValue(s, pos);
      }
    } else if (k == "messages") {
      skipWs(s, pos);
      if (pos < s.size() && s[pos] == '[') {
        ++pos;
        skipWs(s, pos);
        while (pos < s.size() && s[pos] != ']') {
          OnlineChatMessage m;
          if (!parseChatMsgObj(s, pos, m)) return false;
          out.messages.push_back(m);
          skipWs(s, pos);
          if (pos < s.size() && s[pos] == ',') ++pos;
        }
        if (pos < s.size() && s[pos] == ']') ++pos;
      } else {
        skipValue(s, pos);
      }
    } else {
      skipValue(s, pos);
    }
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
    return false;
  }
  return false;
}

bool parseMovePayloadObj(const std::string& s, size_t& pos, ServerEvent& out) {
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '{') return skipValue(s, pos);
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
  while (pos < s.size()) {
    std::string k;
    if (!parseString(s, pos, k)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    double d = 0.0;
    if (k == "x") { parseRawNumber(s, pos, d); out.moveX = static_cast<float>(d); }
    else if (k == "y") { parseRawNumber(s, pos, d); out.moveY = static_cast<float>(d); }
    else if (k == "z") { parseRawNumber(s, pos, d); out.moveZ = static_cast<float>(d); }
    else if (k == "yaw") { parseRawNumber(s, pos, d); out.moveYaw = static_cast<float>(d); }
    else if (k == "floor") { parseRawNumber(s, pos, d); out.moveFloor = static_cast<int>(d); }
    else if (k == "speedRatio") { parseRawNumber(s, pos, d); out.moveSpeedRatio = static_cast<float>(d); }
    else if (k == "playMode") { std::string m; parseString(s, pos, m); out.movePlayMode = parsePlayModeStr(m); }
    else if (k == "roomName") parseString(s, pos, out.moveRoomName);
    else if (k == "activity") parseString(s, pos, out.moveActivity);
    else skipValue(s, pos);
    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') { ++pos; return true; }
    return false;
  }
  return false;
}

std::string buildAvatarJson(const DirectorAppearance& av) {
  std::string out = "{";
  out += "\"skinColor\":\"" + jsonEscape(av.skinColor) + "\",";
  out += "\"hairColor\":\"" + jsonEscape(av.hairColor) + "\",";
  out += "\"shirtColor\":\"" + jsonEscape(av.shirtColor) + "\",";
  out += "\"pantsColor\":\"" + jsonEscape(av.pantsColor) + "\",";
  out += "\"accentColor\":\"" + jsonEscape(av.accentColor) + "\",";
  out += "\"hasGlasses\":" + std::string(av.hasGlasses ? "true" : "false") + ",";
  out += "\"hasBackpack\":" + std::string(av.hasBackpack ? "true" : "false");
  out += "}";
  return out;
}

} // namespace

std::string jsonEscape(const std::string& s) {
  std::string out;
  out.reserve(s.size() + 8);
  for (unsigned char c : s) {
    switch (c) {
      case '"': out += "\\\""; break;
      case '\\': out += "\\\\"; break;
      case '\n': out += "\\n"; break;
      case '\r': out += "\\r"; break;
      case '\t': out += "\\t"; break;
      default:
        if (c < 0x20) {
          out += ' ';
        } else {
          out.push_back(static_cast<char>(c));
        }
        break;
    }
  }
  return out;
}

std::string buildCreateRoomJson(const std::string& name, const DirectorAppearance& avatar) {
  return std::string("{\"type\":\"room:create\",\"platform\":\"psvita\",\"name\":\"") +
         jsonEscape(name) + "\",\"avatar\":" + buildAvatarJson(avatar) + "}";
}

std::string buildJoinRoomJson(const std::string& code, const std::string& name, const DirectorAppearance& avatar) {
  return std::string("{\"type\":\"room:join\",\"platform\":\"psvita\",\"code\":\"") +
         jsonEscape(code) + "\",\"name\":\"" + jsonEscape(name) + "\",\"avatar\":" +
         buildAvatarJson(avatar) + "}";
}

std::string buildLeaveRoomJson() {
  return "{\"type\":\"room:leave\"}";
}

std::string buildMoveJson(
    float x,
    float y,
    float z,
    float yaw,
    int floor,
    float speedRatio,
    PlayMode mode,
    const std::string& roomName,
    const std::string& activity) {
  char buf[256];
  std::snprintf(
      buf,
      sizeof(buf),
      "\"x\":%.3f,\"y\":%.3f,\"z\":%.3f,\"yaw\":%.4f,\"floor\":%d,\"speedRatio\":%.3f,",
      x, y, z, yaw, floor, speedRatio);
  std::string out = "{\"type\":\"player:move\",\"payload\":{";
  out += buf;
  out += "\"playMode\":\"";
  out += playModeStr(mode);
  out += "\",\"roomName\":\"";
  out += jsonEscape(roomName);
  out += "\",\"activity\":\"";
  out += jsonEscape(activity);
  out += "\"}}";
  return out;
}

std::string buildActivityJson(const std::string& activity, const std::string& roomName) {
  return std::string("{\"type\":\"player:activity\",\"activity\":\"") +
         jsonEscape(activity) + "\",\"roomName\":\"" + jsonEscape(roomName) + "\"}";
}

std::string buildChatJson(const std::string& text) {
  return std::string("{\"type\":\"chat:send\",\"text\":\"") + jsonEscape(text) + "\"}";
}

std::string buildParteSubmitJson(const SentParteRecord& rec, int orderDelta) {
  const char* sevStr = "leve";
  if (rec.severity == FaultSeverity::GRAVE) sevStr = "grave";
  else if (rec.severity == FaultSeverity::MUY_GRAVE) sevStr = "muy_grave";

  std::string out = "{\"type\":\"parte:submit\",\"orderDelta\":";
  out += std::to_string(orderDelta);
  out += ",\"record\":{";
  out += "\"id\":\"" + jsonEscape(rec.id) + "\",";
  out += "\"expedienteNumber\":" + std::to_string(rec.expedienteNumber) + ",";
  out += "\"studentName\":\"" + jsonEscape(rec.studentName) + "\",";
  out += "\"course\":\"" + jsonEscape(rec.course) + "\",";
  out += "\"incidentTitle\":\"" + jsonEscape(rec.incidentTitle) + "\",";
  out += "\"severity\":\"" + std::string(sevStr) + "\",";
  out += "\"sanction\":\"" + jsonEscape(rec.sanction) + "\",";
  out += "\"principalNotes\":\"" + jsonEscape(rec.principalNotes) + "\",";
  out += "\"signedBy\":\"" + jsonEscape(rec.signedBy) + "\",";
  out += "\"signatureDataUrl\":\"\",";
  out += "\"parentReply\":\"" + jsonEscape(rec.parentReply) + "\",";
  out += "\"timestamp\":\"" + jsonEscape(rec.timestamp) + "\"";
  out += "}}";
  return out;
}

std::string buildPingJson() {
  return "{\"type\":\"ping\"}";
}

bool parseServerEvent(const std::string& s, ServerEvent& out) {
  out = ServerEvent{};
  size_t pos = 0;
  skipWs(s, pos);
  if (pos >= s.size() || s[pos] != '{') return false;
  ++pos;
  skipWs(s, pos);
  if (pos < s.size() && s[pos] == '}') return false;

  while (pos < s.size()) {
    std::string k;
    if (!parseString(s, pos, k)) return false;
    skipWs(s, pos);
    if (pos >= s.size() || s[pos] != ':') return false;
    ++pos;
    double d = 0.0;

    if (k == "type") parseString(s, pos, out.type);
    else if (k == "selfId") parseString(s, pos, out.selfId);
    else if (k == "message") {
      skipWs(s, pos);
      if (pos < s.size() && s[pos] == '{') {
        out.hasChatMsg = true;
        parseChatMsgObj(s, pos, out.chatMsg);
      } else {
        parseString(s, pos, out.errorMessage);
      }
    }
    else if (k == "room") parseRoomSnapshotObj(s, pos, out);
    else if (k == "player") { out.hasJoinedPlayer = true; parsePlayerObj(s, pos, out.joinedPlayer); }
    else if (k == "playerId") parseString(s, pos, out.playerId);
    else if (k == "newHostId") parseString(s, pos, out.newHostId);
    else if (k == "payload") parseMovePayloadObj(s, pos, out);
    else if (k == "activity") parseString(s, pos, out.activity);
    else if (k == "roomName") parseString(s, pos, out.roomName);
    else if (k == "orderScore") { parseRawNumber(s, pos, d); out.orderScore = static_cast<int>(d); }
    else if (k == "clockMinutes") { parseRawNumber(s, pos, d); out.clockMinutes = static_cast<int>(d); }
    else if (k == "record") {
      // Extract studentName and incidentTitle for parte:added toast
      skipWs(s, pos);
      if (pos < s.size() && s[pos] == '{') {
        out.hasParte = true;
        ++pos;
        skipWs(s, pos);
        while (pos < s.size() && s[pos] != '}') {
          std::string rk;
          if (!parseString(s, pos, rk)) break;
          skipWs(s, pos);
          if (pos < s.size() && s[pos] == ':') ++pos;
          if (rk == "studentName") parseString(s, pos, out.parteStudent);
          else if (rk == "incidentTitle") parseString(s, pos, out.parteTitle);
          else skipValue(s, pos);
          skipWs(s, pos);
          if (pos < s.size() && s[pos] == ',') ++pos;
        }
        if (pos < s.size() && s[pos] == '}') ++pos;
      } else {
        skipValue(s, pos);
      }
    }
    else skipValue(s, pos);

    skipWs(s, pos);
    if (pos < s.size() && s[pos] == ',') { ++pos; continue; }
    if (pos < s.size() && s[pos] == '}') break;
    return false;
  }
  return !out.type.empty();
}

} // namespace neira

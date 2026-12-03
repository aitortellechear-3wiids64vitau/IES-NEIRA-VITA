#pragma once
#include "json_mini.h"
#include <string>
#include <vector>

namespace neira {

class VitaWebSocketClient {
public:
  VitaWebSocketClient() = default;
  ~VitaWebSocketClient();

  // Connects to ws://host:port/path (or wss://host:port/path if USE_MBEDTLS is enabled)
  bool connectUrl(const std::string& url, std::string& outError);
  void disconnect();
  bool isConnected() const { return connected_; }

  bool sendText(const std::string& text);
  void poll(std::vector<ServerEvent>& outEvents, std::string& outDisconnectReason);

private:
  int sock_ = -1;
  bool connected_ = false;
  bool useTls_ = false;
  std::vector<uint8_t> rxBuffer_;
  uint64_t lastPingMs_ = 0;

#ifdef USE_MBEDTLS
  void* tlsCtx_ = nullptr;
#endif

  int rawSend(const uint8_t* data, size_t len);
  int rawRecv(uint8_t* data, size_t maxLen);
  bool sendFrame(uint8_t opcode, const uint8_t* payload, size_t len);
};

} // namespace neira

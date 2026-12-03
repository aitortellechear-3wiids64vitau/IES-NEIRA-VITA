#include "net_ws.h"
#include <psp2/kernel/processmgr.h>
#include <psp2/net/net.h>
#include <psp2/net/netctl.h>
#include <algorithm>
#include <cctype>
#include <cstdio>
#include <cstdlib>
#include <cstring>

#ifdef USE_MBEDTLS
#include <mbedtls/ctr_drbg.h>
#include <mbedtls/entropy.h>
#include <mbedtls/net_sockets.h>
#include <mbedtls/ssl.h>
#endif

namespace neira {

namespace {

uint64_t nowMs() {
  return sceKernelGetProcessTimeWide() / 1000ULL;
}

std::string base64Encode(const uint8_t* data, size_t len) {
  static const char tbl[] = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
  std::string out;
  out.reserve(((len + 2) / 3) * 4);
  for (size_t i = 0; i < len; i += 3) {
    uint32_t b = static_cast<uint32_t>(data[i]) << 16;
    if (i + 1 < len) b |= static_cast<uint32_t>(data[i + 1]) << 8;
    if (i + 2 < len) b |= static_cast<uint32_t>(data[i + 2]);
    out.push_back(tbl[(b >> 18) & 0x3F]);
    out.push_back(tbl[(b >> 12) & 0x3F]);
    out.push_back((i + 1 < len) ? tbl[(b >> 6) & 0x3F] : '=');
    out.push_back((i + 2 < len) ? tbl[b & 0x3F] : '=');
  }
  return out;
}

bool parseWsUrl(
    const std::string& rawUrl,
    bool& outTls,
    std::string& outHost,
    int& outPort,
    std::string& outPath) {
  std::string u = rawUrl;
  outTls = false;
  outPort = 3000;
  outPath = "/ws";

  if (u.compare(0, 6, "wss://") == 0) {
    outTls = true;
    outPort = 443;
    u = u.substr(6);
  } else if (u.compare(0, 5, "ws://") == 0) {
    outTls = false;
    outPort = 3000;
    u = u.substr(5);
  } else if (u.compare(0, 8, "https://") == 0) {
    outTls = true;
    outPort = 443;
    u = u.substr(8);
  } else if (u.compare(0, 7, "http://") == 0) {
    outTls = false;
    outPort = 3000;
    u = u.substr(7);
  }

  size_t slashPos = u.find('/');
  std::string hostPort = (slashPos == std::string::npos) ? u : u.substr(0, slashPos);
  if (slashPos != std::string::npos) {
    outPath = u.substr(slashPos);
    if (outPath.empty()) outPath = "/ws";
  }

  size_t colonPos = hostPort.rfind(':');
  if (colonPos != std::string::npos) {
    outHost = hostPort.substr(0, colonPos);
    int parsedPort = std::atoi(hostPort.substr(colonPos + 1).c_str());
    if (parsedPort > 0 && parsedPort <= 65535) outPort = parsedPort;
  } else {
    outHost = hostPort;
  }

  return !outHost.empty();
}

#ifdef USE_MBEDTLS
struct MbedTlsState {
  mbedtls_net_context net;
  mbedtls_ssl_context ssl;
  mbedtls_ssl_config conf;
  mbedtls_entropy_context entropy;
  mbedtls_ctr_drbg_context ctr_drbg;
};
#endif

} // namespace

VitaWebSocketClient::~VitaWebSocketClient() {
  disconnect();
}

int VitaWebSocketClient::rawSend(const uint8_t* data, size_t len) {
#ifdef USE_MBEDTLS
  if (useTls_ && tlsCtx_) {
    auto* tls = static_cast<MbedTlsState*>(tlsCtx_);
    size_t sent = 0;
    while (sent < len) {
      int r = mbedtls_ssl_write(&tls->ssl, data + sent, len - sent);
      if (r > 0) sent += static_cast<size_t>(r);
      else if (r == MBEDTLS_ERR_SSL_WANT_READ || r == MBEDTLS_ERR_SSL_WANT_WRITE) {
        sceKernelDelayThread(1000);
      } else {
        return -1;
      }
    }
    return static_cast<int>(sent);
  }
#endif
  if (sock_ < 0) return -1;
  size_t sent = 0;
  while (sent < len) {
    int r = sceNetSend(sock_, data + sent, len - sent, 0);
    if (r > 0) sent += static_cast<size_t>(r);
    else if (r < 0 && (r == static_cast<int>(SCE_NET_ERROR_EAGAIN) ||
                       r == static_cast<int>(SCE_NET_ERROR_EWOULDBLOCK))) {
      sceKernelDelayThread(1000);
    } else {
      return -1;
    }
  }
  return static_cast<int>(sent);
}

int VitaWebSocketClient::rawRecv(uint8_t* data, size_t maxLen) {
#ifdef USE_MBEDTLS
  if (useTls_ && tlsCtx_) {
    auto* tls = static_cast<MbedTlsState*>(tlsCtx_);
    int r = mbedtls_ssl_read(&tls->ssl, data, maxLen);
    if (r == MBEDTLS_ERR_SSL_WANT_READ || r == MBEDTLS_ERR_SSL_WANT_WRITE) return 0;
    return r;
  }
#endif
  if (sock_ < 0) return -1;
  int r = sceNetRecv(sock_, data, maxLen, SCE_NET_MSG_DONTWAIT);
  if (r < 0) {
    if (r == static_cast<int>(SCE_NET_ERROR_EAGAIN) ||
        r == static_cast<int>(SCE_NET_ERROR_EWOULDBLOCK)) {
      return 0;
    }
    return -1;
  }
  if (r == 0) return -1; // EOF
  return r;
}

bool VitaWebSocketClient::connectUrl(const std::string& url, std::string& outError) {
  disconnect();

  std::string host, path;
  int port = 3000;
  bool wantTls = false;
  if (!parseWsUrl(url, wantTls, host, port, path)) {
    outError = "URL de servidor invalida.";
    return false;
  }

#ifndef USE_MBEDTLS
  if (wantTls) {
    outError = "Compila con USE_MBEDTLS=ON para wss:// o usa ws://IP:3000/ws en red local.";
    return false;
  }
#endif

  useTls_ = wantTls;

#ifdef USE_MBEDTLS
  if (useTls_) {
    auto* tls = new MbedTlsState();
    mbedtls_net_init(&tls->net);
    mbedtls_ssl_init(&tls->ssl);
    mbedtls_ssl_config_init(&tls->conf);
    mbedtls_entropy_init(&tls->entropy);
    mbedtls_ctr_drbg_init(&tls->ctr_drbg);

    const char* pers = "ies_adrian_neira_vita";
    if (mbedtls_ctr_drbg_seed(&tls->ctr_drbg, mbedtls_entropy_func, &tls->entropy,
                              reinterpret_cast<const unsigned char*>(pers), std::strlen(pers)) != 0) {
      delete tls;
      outError = "Error inicializando TLS.";
      return false;
    }

    char portBuf[16];
    std::snprintf(portBuf, sizeof(portBuf), "%d", port);
    if (mbedtls_net_connect(&tls->net, host.c_str(), portBuf, MBEDTLS_NET_PROTO_TCP) != 0) {
      mbedtls_net_free(&tls->net);
      mbedtls_ssl_free(&tls->ssl);
      mbedtls_ssl_config_free(&tls->conf);
      mbedtls_ctr_drbg_free(&tls->ctr_drbg);
      mbedtls_entropy_free(&tls->entropy);
      delete tls;
      outError = "No se pudo conectar TCP con " + host;
      return false;
    }

    mbedtls_ssl_config_defaults(&tls->conf, MBEDTLS_SSL_IS_CLIENT,
                                MBEDTLS_SSL_TRANSPORT_STREAM, MBEDTLS_SSL_PRESET_DEFAULT);
    // Homebrew Vita builds often lack system CA bundle; skip cert chain verification if none loaded
    mbedtls_ssl_conf_authmode(&tls->conf, MBEDTLS_SSL_VERIFY_NONE);
    mbedtls_ssl_conf_rng(&tls->conf, mbedtls_ctr_drbg_random, &tls->ctr_drbg);
    mbedtls_ssl_setup(&tls->ssl, &tls->conf);
    mbedtls_ssl_set_hostname(&tls->ssl, host.c_str());
    mbedtls_ssl_set_bio(&tls->ssl, &tls->net, mbedtls_net_send, mbedtls_net_recv, nullptr);

    while (true) {
      int hr = mbedtls_ssl_handshake(&tls->ssl);
      if (hr == 0) break;
      if (hr != MBEDTLS_ERR_SSL_WANT_READ && hr != MBEDTLS_ERR_SSL_WANT_WRITE) {
        mbedtls_net_free(&tls->net);
        mbedtls_ssl_free(&tls->ssl);
        mbedtls_ssl_config_free(&tls->conf);
        mbedtls_ctr_drbg_free(&tls->ctr_drbg);
        mbedtls_entropy_free(&tls->entropy);
        delete tls;
        outError = "Fallo en handshake TLS/WSS.";
        return false;
      }
    }
    mbedtls_net_set_nonblock(&tls->net);
    tlsCtx_ = tls;
  } else
#endif
  {
    SceNetInAddr addr{};
    if (sceNetInetPton(SCE_NET_AF_INET, host.c_str(), &addr) <= 0) {
      int rid = sceNetResolverCreate("neira_dns", nullptr, 0);
      if (rid < 0) {
        outError = "Error creando DNS resolver en PS Vita.";
        return false;
      }
      int r = sceNetResolverStartNtoa(rid, host.c_str(), &addr, 4000 * 1000, 3, 0);
      sceNetResolverDestroy(rid);
      if (r < 0) {
        outError = "No se pudo resolver host: " + host;
        return false;
      }
    }

    sock_ = sceNetSocket("neira_ws", SCE_NET_AF_INET, SCE_NET_SOCK_STREAM, 0);
    if (sock_ < 0) {
      outError = "Error creando socket SceNet.";
      return false;
    }

    SceNetSockaddrIn sin{};
    sin.sin_len = sizeof(sin);
    sin.sin_family = SCE_NET_AF_INET;
    sin.sin_port = sceNetHtons(static_cast<uint16_t>(port));
    sin.sin_addr = addr;

    if (sceNetConnect(sock_, reinterpret_cast<SceNetSockaddr*>(&sin), sizeof(sin)) < 0) {
      sceNetSocketClose(sock_);
      sock_ = -1;
      outError = "No se pudo conectar a " + host + ":" + std::to_string(port);
      return false;
    }
  }

  // RFC-6455 HTTP Upgrade Handshake
  uint8_t nonce[16];
  for (int i = 0; i < 16; ++i) {
    nonce[i] = static_cast<uint8_t>((std::rand() ^ (nowMs() + i * 31)) & 0xFF);
  }
  const std::string wsKey = base64Encode(nonce, 16);

  std::string req =
      "GET " + path + " HTTP/1.1\r\n" +
      "Host: " + host + ":" + std::to_string(port) + "\r\n" +
      "Upgrade: websocket\r\n" +
      "Connection: Upgrade\r\n" +
      "Sec-WebSocket-Key: " + wsKey + "\r\n" +
      "Sec-WebSocket-Version: 13\r\n\r\n";

  if (rawSend(reinterpret_cast<const uint8_t*>(req.data()), req.size()) < 0) {
    disconnect();
    outError = "Error enviando handshake WebSocket.";
    return false;
  }

  // Wait up to 4s for HTTP 101 Switching Protocols
  std::string httpResp;
  uint64_t deadline = nowMs() + 4000ULL;
  while (nowMs() < deadline) {
    uint8_t buf[1024];
    int n = rawRecv(buf, sizeof(buf));
    if (n > 0) {
      httpResp.append(reinterpret_cast<const char*>(buf), static_cast<size_t>(n));
      size_t hdrEnd = httpResp.find("\r\n\r\n");
      if (hdrEnd != std::string::npos) {
        if (httpResp.find("101") == std::string::npos) {
          disconnect();
          outError = "El servidor rechazo el handshake WebSocket.";
          return false;
        }
        // Preserve any trailing WebSocket bytes that arrived with the HTTP response
        if (hdrEnd + 4 < httpResp.size()) {
          rxBuffer_.insert(
              rxBuffer_.end(),
              reinterpret_cast<const uint8_t*>(httpResp.data() + hdrEnd + 4),
              reinterpret_cast<const uint8_t*>(httpResp.data() + httpResp.size()));
        }
        connected_ = true;
        lastPingMs_ = nowMs();
        return true;
      }
    } else if (n < 0) {
      break;
    }
    sceKernelDelayThread(5000);
  }

  disconnect();
  outError = "Tiempo de espera agotado en handshake WebSocket.";
  return false;
}

void VitaWebSocketClient::disconnect() {
  if (connected_) {
    uint8_t empty = 0;
    sendFrame(0x8, &empty, 0);
  }
  connected_ = false;
  rxBuffer_.clear();

#ifdef USE_MBEDTLS
  if (tlsCtx_) {
    auto* tls = static_cast<MbedTlsState*>(tlsCtx_);
    mbedtls_ssl_close_notify(&tls->ssl);
    mbedtls_net_free(&tls->net);
    mbedtls_ssl_free(&tls->ssl);
    mbedtls_ssl_config_free(&tls->conf);
    mbedtls_ctr_drbg_free(&tls->ctr_drbg);
    mbedtls_entropy_free(&tls->entropy);
    delete tls;
    tlsCtx_ = nullptr;
  }
#endif
  if (sock_ >= 0) {
    sceNetSocketClose(sock_);
    sock_ = -1;
  }
}

bool VitaWebSocketClient::sendFrame(uint8_t opcode, const uint8_t* payload, size_t len) {
  std::vector<uint8_t> frame;
  frame.reserve(len + 14);
  frame.push_back(static_cast<uint8_t>(0x80 | (opcode & 0x0F))); // FIN + opcode

  // Client-to-server WebSocket frames MUST be masked per RFC-6455
  if (len <= 125) {
    frame.push_back(static_cast<uint8_t>(0x80 | len));
  } else if (len <= 65535) {
    frame.push_back(static_cast<uint8_t>(0x80 | 126));
    frame.push_back(static_cast<uint8_t>((len >> 8) & 0xFF));
    frame.push_back(static_cast<uint8_t>(len & 0xFF));
  } else {
    frame.push_back(static_cast<uint8_t>(0x80 | 127));
    for (int shift = 56; shift >= 0; shift -= 8) {
      frame.push_back(static_cast<uint8_t>((static_cast<uint64_t>(len) >> shift) & 0xFF));
    }
  }

  uint8_t mask[4];
  for (int i = 0; i < 4; ++i) {
    mask[i] = static_cast<uint8_t>((std::rand() ^ (nowMs() + i * 17)) & 0xFF);
    frame.push_back(mask[i]);
  }
  for (size_t i = 0; i < len; ++i) {
    frame.push_back(static_cast<uint8_t>(payload[i] ^ mask[i & 3]));
  }

  return rawSend(frame.data(), frame.size()) >= 0;
}

bool VitaWebSocketClient::sendText(const std::string& text) {
  if (!connected_) return false;
  return sendFrame(0x1, reinterpret_cast<const uint8_t*>(text.data()), text.size());
}

void VitaWebSocketClient::poll(std::vector<ServerEvent>& outEvents, std::string& outDisconnectReason) {
  outEvents.clear();
  if (!connected_) return;

  // Periodic keepalive ping every 18s
  uint64_t now = nowMs();
  if (now - lastPingMs_ > 18000ULL) {
    lastPingMs_ = now;
    sendText(buildPingJson());
  }

  uint8_t tmp[4096];
  for (int iter = 0; iter < 8; ++iter) {
    int n = rawRecv(tmp, sizeof(tmp));
    if (n > 0) {
      rxBuffer_.insert(rxBuffer_.end(), tmp, tmp + n);
    } else if (n < 0) {
      disconnect();
      outDisconnectReason = "Conexion perdida con el servidor Cross-Play.";
      return;
    } else {
      break;
    }
  }

  // Decode complete RFC-6455 frames in rxBuffer_
  while (rxBuffer_.size() >= 2) {
    uint8_t b0 = rxBuffer_[0];
    uint8_t b1 = rxBuffer_[1];
    uint8_t opcode = b0 & 0x0F;
    bool masked = (b1 & 0x80) != 0;
    uint64_t payloadLen = b1 & 0x7F;
    size_t hdrLen = 2;

    if (payloadLen == 126) {
      if (rxBuffer_.size() < 4) break;
      payloadLen = (static_cast<uint64_t>(rxBuffer_[2]) << 8) | rxBuffer_[3];
      hdrLen = 4;
    } else if (payloadLen == 127) {
      if (rxBuffer_.size() < 10) break;
      payloadLen = 0;
      for (int i = 0; i < 8; ++i) {
        payloadLen = (payloadLen << 8) | rxBuffer_[2 + i];
      }
      hdrLen = 10;
    }

    if (masked) hdrLen += 4;
    if (payloadLen > 256 * 1024) {
      disconnect();
      outDisconnectReason = "Trama WebSocket demasiado grande.";
      return;
    }
    if (rxBuffer_.size() < hdrLen + payloadLen) break;

    std::string payload;
    payload.resize(static_cast<size_t>(payloadLen));
    if (masked) {
      const uint8_t* m = &rxBuffer_[hdrLen - 4];
      for (size_t i = 0; i < payloadLen; ++i) {
        payload[i] = static_cast<char>(rxBuffer_[hdrLen + i] ^ m[i & 3]);
      }
    } else {
      std::memcpy(&payload[0], &rxBuffer_[hdrLen], static_cast<size_t>(payloadLen));
    }

    rxBuffer_.erase(rxBuffer_.begin(), rxBuffer_.begin() + static_cast<ptrdiff_t>(hdrLen + payloadLen));

    if (opcode == 0x8) { // Close
      disconnect();
      outDisconnectReason = "El servidor cerro la sala.";
      return;
    } else if (opcode == 0x9) { // Ping -> Pong
      sendFrame(0xA, reinterpret_cast<const uint8_t*>(payload.data()), payload.size());
    } else if (opcode == 0x1) { // Text JSON
      ServerEvent ev;
      if (parseServerEvent(payload, ev)) {
        outEvents.push_back(std::move(ev));
      }
    }
  }
}

} // namespace neira

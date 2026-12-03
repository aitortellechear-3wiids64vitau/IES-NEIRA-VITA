#include "renderer_vgl.h"
#include "font_bitmap.h"
#include "incidents_data.h"
#include "world_layout.h"
#include <vitaGL.h>
#include <algorithm>
#include <cmath>
#include <cstring>

namespace neira {

namespace {

void parseHexRgb(const std::string& hex, float& r, float& g, float& b) {
  if (hex.size() == 7 && hex[0] == '#') {
    auto hexByte = [&](size_t idx) -> float {
      int v = 0;
      for (int i = 0; i < 2; ++i) {
        char c = hex[idx + i];
        v <<= 4;
        if (c >= '0' && c <= '9') v |= (c - '0');
        else if (c >= 'a' && c <= 'f') v |= (c - 'a' + 10);
        else if (c >= 'A' && c <= 'F') v |= (c - 'A' + 10);
      }
      return static_cast<float>(v) / 255.0f;
    };
    r = hexByte(1);
    g = hexByte(3);
    b = hexByte(5);
    return;
  }
  r = 0.25f; g = 0.35f; b = 0.55f;
}

} // namespace

bool VitaRenderer::init() {
  vglInitExtended(0, VITA_SCREEN_W, VITA_SCREEN_H, 0x1800000, SCE_GXM_MULTISAMPLE_4X);
  glEnable(GL_DEPTH_TEST);
  glDepthFunc(GL_LEQUAL);
  glEnable(GL_BLEND);
  glBlendFunc(GL_SRC_ALPHA, GL_ONE_MINUS_SRC_ALPHA);
  initFontTexture();
  return true;
}

void VitaRenderer::shutdown() {
  if (fontTexId_ != 0) {
    glDeleteTextures(1, &fontTexId_);
    fontTexId_ = 0;
  }
  // vitaGL no expone vglEnd(); la limpieza de recursos se hace arriba.
}

void VitaRenderer::initFontTexture() {
  // Build 128x64 texture atlas for ASCII 32..127 (16 cols x 6 rows of 8x8 glyphs)
  static uint8_t atlas[128 * 64 * 4];
  std::memset(atlas, 0, sizeof(atlas));
  for (int code = 32; code < 127; ++code) {
    int col = (code - 32) % 16;
    int row = (code - 32) / 16;
    const uint8_t* rows = getGlyph8x8(static_cast<unsigned char>(code));
    for (int py = 0; py < 8; ++py) {
      for (int px = 0; px < 8; ++px) {
        bool on = (rows[py] & (0x80 >> px)) != 0;
        int ax = col * 8 + px;
        int ay = row * 8 + py;
        int idx = (ay * 128 + ax) * 4;
        atlas[idx + 0] = 255;
        atlas[idx + 1] = 255;
        atlas[idx + 2] = 255;
        atlas[idx + 3] = on ? 255 : 0;
      }
    }
  }

  glGenTextures(1, &fontTexId_);
  glBindTexture(GL_TEXTURE_2D, fontTexId_);
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MIN_FILTER, GL_NEAREST);
  glTexParameteri(GL_TEXTURE_2D, GL_TEXTURE_MAG_FILTER, GL_NEAREST);
  glTexImage2D(GL_TEXTURE_2D, 0, GL_RGBA, 128, 64, 0, GL_RGBA, GL_UNSIGNED_BYTE, atlas);
}

void VitaRenderer::setPerspective(float fovDeg, float aspect, float zNear, float zFar) {
  glMatrixMode(GL_PROJECTION);
  glLoadIdentity();
  const float rad = fovDeg * 3.1415926f / 180.0f;
  const float f = 1.0f / std::tan(rad * 0.5f);
  float m[16] = {
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (zFar + zNear) / (zNear - zFar), -1.0f,
    0, 0, (2.0f * zFar * zNear) / (zNear - zFar), 0
  };
  glLoadMatrixf(m);
  glMatrixMode(GL_MODELVIEW);
  glLoadIdentity();
}

void VitaRenderer::setOrtho2D() {
  glMatrixMode(GL_PROJECTION);
  const float l = 0.0f;
  const float r = static_cast<float>(VITA_SCREEN_W);
  const float b = static_cast<float>(VITA_SCREEN_H);
  const float t = 0.0f;
  const float n = -1.0f;
  const float f = 1.0f;
  const float m[16] = {
    2.0f / (r - l), 0.0f, 0.0f, 0.0f,
    0.0f, 2.0f / (t - b), 0.0f, 0.0f,
    0.0f, 0.0f, -2.0f / (f - n), 0.0f,
    -(r + l) / (r - l), -(t + b) / (t - b), -(f + n) / (f - n), 1.0f
  };
  glLoadMatrixf(m);
  glMatrixMode(GL_MODELVIEW);
  glLoadIdentity();
}

void VitaRenderer::drawBox3D(float cx, float cy, float cz, float sx, float sy, float sz,
                             float r, float g, float b, float a) {
  const float hx = sx * 0.5f;
  const float hy = sy * 0.5f;
  const float hz = sz * 0.5f;

  glBegin(GL_QUADS);
  // Top (brighter)
  glColor4f(std::min(1.0f, r * 1.12f), std::min(1.0f, g * 1.12f), std::min(1.0f, b * 1.12f), a);
  glVertex3f(cx - hx, cy + hy, cz - hz);
  glVertex3f(cx + hx, cy + hy, cz - hz);
  glVertex3f(cx + hx, cy + hy, cz + hz);
  glVertex3f(cx - hx, cy + hy, cz + hz);
  // Front (+Z)
  glColor4f(r, g, b, a);
  glVertex3f(cx - hx, cy - hy, cz + hz);
  glVertex3f(cx + hx, cy - hy, cz + hz);
  glVertex3f(cx + hx, cy + hy, cz + hz);
  glVertex3f(cx - hx, cy + hy, cz + hz);
  // Back (-Z)
  glColor4f(r * 0.85f, g * 0.85f, b * 0.85f, a);
  glVertex3f(cx + hx, cy - hy, cz - hz);
  glVertex3f(cx - hx, cy - hy, cz - hz);
  glVertex3f(cx - hx, cy + hy, cz - hz);
  glVertex3f(cx + hx, cy + hy, cz - hz);
  // Left (-X)
  glColor4f(r * 0.78f, g * 0.78f, b * 0.78f, a);
  glVertex3f(cx - hx, cy - hy, cz - hz);
  glVertex3f(cx - hx, cy - hy, cz + hz);
  glVertex3f(cx - hx, cy + hy, cz + hz);
  glVertex3f(cx - hx, cy + hy, cz - hz);
  // Right (+X)
  glColor4f(r * 0.92f, g * 0.92f, b * 0.92f, a);
  glVertex3f(cx + hx, cy - hy, cz + hz);
  glVertex3f(cx + hx, cy - hy, cz - hz);
  glVertex3f(cx + hx, cy + hy, cz - hz);
  glVertex3f(cx + hx, cy + hy, cz + hz);
  glEnd();
}

void VitaRenderer::drawFloorPlane(float x1, float z1, float x2, float z2, float y, float r, float g, float b) {
  glColor4f(r, g, b, 1.0f);
  glBegin(GL_QUADS);
  glVertex3f(x1, y, z1);
  glVertex3f(x2, y, z1);
  glVertex3f(x2, y, z2);
  glVertex3f(x1, y, z2);
  glEnd();
}

void VitaRenderer::drawDirectorMesh(const OnlinePlayerState& p, float elapsedSec) {
  float sr, sg, sb;
  float pr, pg, pb;
  float skinR, skinG, skinB;
  float accR, accG, accB;
  parseHexRgb(p.avatar.shirtColor, sr, sg, sb);
  parseHexRgb(p.avatar.pantsColor, pr, pg, pb);
  parseHexRgb(p.avatar.skinColor, skinR, skinG, skinB);
  parseHexRgb(p.avatar.accentColor, accR, accG, accB);

  glPushMatrix();
  glTranslatef(p.renderX, p.renderY, p.renderZ);
  glRotatef((p.renderYaw * 180.0f / 3.1415926f) + 180.0f, 0.0f, 1.0f, 0.0f);

  float swing = (p.speedRatio > 0.08f) ? std::sin(elapsedSec * 9.0f) * 0.16f : 0.0f;

  // Legs
  drawBox3D(-0.12f, 0.38f, swing, 0.16f, 0.76f, 0.18f, pr, pg, pb);
  drawBox3D(0.12f, 0.38f, -swing, 0.16f, 0.76f, 0.18f, pr, pg, pb);
  // Torso jacket
  drawBox3D(0.0f, 1.06f, 0.0f, 0.44f, 0.60f, 0.24f, sr, sg, sb);
  // Tie / Accent
  drawBox3D(0.0f, 1.08f, 0.13f, 0.07f, 0.32f, 0.03f, accR, accG, accB);
  // Arms
  drawBox3D(-0.30f, 1.04f, -swing, 0.13f, 0.52f, 0.15f, sr, sg, sb);
  drawBox3D(0.30f, 1.04f, swing, 0.13f, 0.52f, 0.15f, sr, sg, sb);
  // Head
  drawBox3D(0.0f, 1.54f, 0.0f, 0.30f, 0.30f, 0.30f, skinR, skinG, skinB);
  // Glasses
  if (p.avatar.hasGlasses) {
    drawBox3D(0.0f, 1.56f, 0.16f, 0.26f, 0.07f, 0.03f, 0.1f, 0.1f, 0.12f);
  }
  // PS Vita cyan beacon badge floating above head if connected from Vita
  if (p.platform == "psvita") {
    drawBox3D(0.0f, 1.95f, 0.0f, 0.22f, 0.08f, 0.06f, 0.22f, 0.74f, 0.97f);
  } else {
    drawBox3D(0.0f, 1.95f, 0.0f, 0.22f, 0.08f, 0.06f, 0.85f, 0.65f, 0.22f);
  }
  glPopMatrix();
}

void VitaRenderer::drawCarMesh(const CarState& car) {
  glPushMatrix();
  glTranslatef(car.x, 0.0f, car.z);
  glRotatef(car.yaw * 180.0f / 3.1415926f, 0.0f, 1.0f, 0.0f);

  // Executive golden/burgundy Director VIP sedan
  drawBox3D(0.0f, 0.55f, 0.0f, 2.05f, 0.65f, 4.4f, 0.55f, 0.11f, 0.11f);
  drawBox3D(0.0f, 1.08f, 0.25f, 1.75f, 0.52f, 2.1f, 0.88f, 0.72f, 0.35f);
  // Wheels
  drawBox3D(-1.02f, 0.34f, -1.35f, 0.26f, 0.68f, 0.68f, 0.12f, 0.12f, 0.13f);
  drawBox3D(1.02f, 0.34f, -1.35f, 0.26f, 0.68f, 0.68f, 0.12f, 0.12f, 0.13f);
  drawBox3D(-1.02f, 0.34f, 1.35f, 0.26f, 0.68f, 0.68f, 0.12f, 0.12f, 0.13f);
  drawBox3D(1.02f, 0.34f, 1.35f, 0.26f, 0.68f, 0.68f, 0.12f, 0.12f, 0.13f);
  glPopMatrix();
}

void VitaRenderer::drawCampusWorld(const UiRenderState& state, float elapsedSec) {
  // Campus ground base
  drawFloorPlane(-265.0f, -372.0f, 550.0f, 425.0f, -0.04f, 0.22f, 0.44f, 0.21f);
  // Parking asphalt (North)
  drawFloorPlane(-256.0f, -322.0f, 56.0f, -50.0f, -0.02f, 0.21f, 0.23f, 0.26f);
  // Amusement park plaza (East)
  drawFloorPlane(72.0f, -366.0f, 542.0f, 14.0f, -0.02f, 0.78f, 0.68f, 0.48f);
  // Grand Stadium pitch
  drawFloorPlane(-30.0f, 43.0f, 30.0f, 81.0f, -0.01f, 0.14f, 0.56f, 0.22f);
  // Olympic Pool water
  drawFloorPlane(176.0f, 50.0f, 224.0f, 74.0f, 0.01f, 0.12f, 0.64f, 0.88f);
  // Athletics track oval rectangle
  drawFloorPlane(-230.0f, -92.0f, -92.0f, -16.0f, -0.01f, 0.72f, 0.28f, 0.20f);

  // Main 20-story Institute Tower (each floor 4.5m tall!)
  const float towerH = NUM_FLOORS * FLOOR_HEIGHT;
  drawBox3D(-29.0f, towerH * 0.5f, -3.0f, 46.0f, towerH, 30.0f, 0.88f, 0.83f, 0.74f);
  drawBox3D(29.0f, towerH * 0.5f, -3.0f, 46.0f, towerH, 30.0f, 0.88f, 0.83f, 0.74f);
  // Current floor interior slab & Mega Despacho floor
  const float fy = state.floor * FLOOR_HEIGHT;
  drawFloorPlane(-52.0f, -18.0f, 52.0f, 12.0f, fy, 0.82f, 0.79f, 0.73f);
  drawFloorPlane(-52.0f, -43.5f, -2.0f, -3.5f, 0.0f, 0.42f, 0.24f, 0.16f);

  // Principal's Mega Desk in Despacho
  drawBox3D(-21.0f, 0.45f, -15.5f, 3.8f, 0.90f, 1.6f, 0.38f, 0.20f, 0.10f);
  // Central 20-floor Elevator Beacon
  drawBox3D(-2.6f, fy + 1.5f, 5.2f, 2.8f, 3.0f, 2.8f, 0.78f, 0.62f, 0.26f, 0.55f);

  // Grand Stadium stands & goals
  drawBox3D(0.0f, 2.5f, 34.0f, 64.0f, 5.0f, 5.0f, 0.65f, 0.20f, 0.18f);
  drawBox3D(0.0f, 2.5f, 90.0f, 64.0f, 5.0f, 5.0f, 0.18f, 0.30f, 0.65f);

  // Giant 10x Gym Cubicle (East)
  drawBox3D(368.0f, 9.0f, 102.0f, 180.0f, 18.0f, 140.0f, 0.25f, 0.31f, 0.39f);
  // Mission Center Pavilion
  drawBox3D(368.0f, 4.0f, 210.0f, 32.0f, 8.0f, 22.0f, 0.15f, 0.45f, 0.62f);

  // NeiraLand Amusement Park Landmarks (Rotating Ferris Wheel & Drop Tower!)
  drawBox3D(112.0f, 18.0f, -96.0f, 2.0f, 36.0f, 2.0f, 0.85f, 0.85f, 0.90f);
  glPushMatrix();
  glTranslatef(112.0f, 32.0f, -96.0f);
  glRotatef(elapsedSec * 22.0f, 0.0f, 0.0f, 1.0f);
  for (int i = 0; i < 8; ++i) {
    float ang = i * (3.1415926f / 4.0f);
    drawBox3D(std::cos(ang) * 16.0f, std::sin(ang) * 16.0f, 0.0f, 2.2f, 2.2f, 2.2f,
              (i % 2 == 0) ? 0.92f : 0.20f, 0.35f, (i % 2 == 0) ? 0.20f : 0.90f);
  }
  glPopMatrix();
  drawBox3D(158.0f, 22.0f, -98.0f, 3.0f, 44.0f, 3.0f, 0.90f, 0.55f, 0.12f);

  // Drivable VIP Car
  drawCarMesh(state.car);

  // Remote Web & PS Vita Directors in the same room!
  for (const auto& p : state.remotePlayers) {
    if (p.id == state.selfId) continue;
    drawDirectorMesh(p, elapsedSec);
  }
}

void VitaRenderer::drawRect2D(float x, float y, float w, float h, float r, float g, float b, float a) {
  glDisable(GL_TEXTURE_2D);
  glColor4f(r, g, b, a);
  glBegin(GL_QUADS);
  glVertex2f(x, y);
  glVertex2f(x + w, y);
  glVertex2f(x + w, y + h);
  glVertex2f(x, y + h);
  glEnd();
}

void VitaRenderer::drawRectOutline2D(float x, float y, float w, float h, float r, float g, float b, float a) {
  drawRect2D(x, y, w, 2.0f, r, g, b, a);
  drawRect2D(x, y + h - 2.0f, w, 2.0f, r, g, b, a);
  drawRect2D(x, y, 2.0f, h, r, g, b, a);
  drawRect2D(x + w - 2.0f, y, 2.0f, h, r, g, b, a);
}

void VitaRenderer::drawText2D(float x, float y, float scale, const std::string& text,
                              float r, float g, float b, float a) {
  glEnable(GL_TEXTURE_2D);
  glBindTexture(GL_TEXTURE_2D, fontTexId_);
  glColor4f(r, g, b, a);

  float cx = x;
  const float step = 8.0f * scale;
  glBegin(GL_QUADS);
  for (unsigned char ch : text) {
    if (ch == '\n') {
      cx = x;
      y += step * 1.35f;
      continue;
    }
    if (ch < 32 || ch >= 127) ch = ' ';
    int col = (ch - 32) % 16;
    int row = (ch - 32) / 16;
    float u0 = col * (8.0f / 128.0f);
    float v0 = row * (8.0f / 64.0f);
    float u1 = u0 + (8.0f / 128.0f);
    float v1 = v0 + (8.0f / 64.0f);

    glTexCoord2f(u0, v0); glVertex2f(cx, y);
    glTexCoord2f(u1, v0); glVertex2f(cx + step, y);
    glTexCoord2f(u1, v1); glVertex2f(cx + step, y + step);
    glTexCoord2f(u0, v1); glVertex2f(cx, y + step);
    cx += step;
  }
  glEnd();
  glDisable(GL_TEXTURE_2D);
}

void VitaRenderer::drawTouchButton(
    std::vector<TouchButton>& btns,
    int id,
    float x,
    float y,
    float w,
    float h,
    const std::string& label,
    float br,
    float bg,
    float bb,
    bool highlighted) {
  btns.push_back({x, y, w, h, id});
  drawRect2D(x, y, w, h, br, bg, bb, 0.94f);
  drawRectOutline2D(x, y, w, h,
                    highlighted ? 0.98f : 0.83f,
                    highlighted ? 0.85f : 0.64f,
                    highlighted ? 0.25f : 0.35f,
                    1.0f);
  drawText2D(x + 10.0f, y + (h - 14.0f) * 0.5f, 1.75f, label, 0.98f, 0.96f, 0.93f);
}

void VitaRenderer::renderFrame(
    const UiRenderState& state,
    float elapsedSec,
    std::vector<TouchButton>& outButtons) {
  outButtons.clear();

  // Sky background
  glClearColor(0.45f, 0.68f, 0.90f, 1.0f);
  glClear(GL_COLOR_BUFFER_BIT | GL_DEPTH_BUFFER_BIT);

  // 1. 3D World Pass
  glEnable(GL_DEPTH_TEST);
  setPerspective(68.0f, static_cast<float>(VITA_SCREEN_W) / VITA_SCREEN_H, 0.15f, 700.0f);

  if (state.phase == GamePhase::TITLE) {
    // Scenic orbit around campus on title screen
    float ang = elapsedSec * 0.14f;
    float camX = std::sin(ang) * 90.0f;
    float camZ = 45.0f + std::cos(ang) * 70.0f;
    glRotatef(18.0f, 1.0f, 0.0f, 0.0f);
    glRotatef(-ang * 180.0f / 3.1415926f, 0.0f, 1.0f, 0.0f);
    glTranslatef(-camX, -28.0f, -camZ);
  } else if (state.playMode == PlayMode::DRIVE) {
    // 3rd-person chase camera behind Director's VIP Car
    const float dist = 7.4f;
    const float camX = state.car.x + std::sin(state.car.yaw) * dist;
    const float camZ = state.car.z + std::cos(state.car.yaw) * dist;
    glRotatef(11.0f, 1.0f, 0.0f, 0.0f);
    glRotatef(-state.car.yaw * 180.0f / 3.1415926f, 0.0f, 1.0f, 0.0f);
    glTranslatef(-camX, -3.1f, -camZ);
  } else {
    // First-person Director camera
    glRotatef(-state.playerPitch * 180.0f / 3.1415926f, 1.0f, 0.0f, 0.0f);
    glRotatef(-state.playerYaw * 180.0f / 3.1415926f, 0.0f, 1.0f, 0.0f);
    glTranslatef(-state.playerX, -(state.playerY + PLAYER_EYE_HEIGHT), -state.playerZ);
  }

  drawCampusWorld(state, elapsedSec);

  // 2. 2D Touch HUD & Modals Pass
  glDisable(GL_DEPTH_TEST);
  setOrtho2D();

  if (state.phase == GamePhase::TITLE) {
    drawRect2D(0, 0, VITA_SCREEN_W, VITA_SCREEN_H, 0.08f, 0.06f, 0.05f, 0.78f);
    drawText2D(36, 26, 2.6f, "IES ADRIAN NEIRA · PS VITA", 0.98f, 0.85f, 0.45f);
    drawText2D(36, 56, 1.6f, "Cross-Play con jugadores Web (20 Plantas + Parque + Coche + Partes)", 0.85f, 0.82f, 0.76f);

    if (state.titleTab == 0) {
      drawTouchButton(outButtons, 100, 36, 110, 400, 54, "1. JUGAR SOLO (OFFLINE)", 0.70f, 0.32f, 0.04f, state.menuCursor == 0);
      drawTouchButton(outButtons, 101, 36, 178, 400, 54, "2. CREAR SALA CROSS-PLAY", 0.50f, 0.11f, 0.11f, state.menuCursor == 1);
      drawTouchButton(outButtons, 102, 36, 246, 400, 54, "3. UNIRSE A SALA WEB/VITA", 0.16f, 0.32f, 0.46f, state.menuCursor == 2);

      drawRect2D(465, 110, 460, 260, 0.12f, 0.10f, 0.08f, 0.90f);
      drawRectOutline2D(465, 110, 460, 260, 0.83f, 0.64f, 0.35f, 0.8f);
      drawText2D(485, 128, 1.8f, "SERVIDOR CROSS-PLAY (/ws):", 0.83f, 0.64f, 0.35f);
      drawText2D(485, 158, 1.5f, state.serverUrl, 0.45f, 0.88f, 0.98f);
      drawTouchButton(outButtons, 103, 485, 192, 420, 40, "Editar URL Servidor (Tactil)", 0.22f, 0.18f, 0.15f);
      drawText2D(485, 248, 1.7f, "Director: " + state.directorName, 0.96f, 0.94f, 0.90f);
      drawTouchButton(outButtons, 104, 485, 282, 420, 40, "Editar Nombre Director", 0.22f, 0.18f, 0.15f);
    } else {
      drawRect2D(36, 98, 888, 330, 0.12f, 0.10f, 0.08f, 0.94f);
      drawRectOutline2D(36, 98, 888, 330, 0.83f, 0.64f, 0.35f, 1.0f);
      drawText2D(58, 118, 2.1f, state.titleTab == 1 ? "CREAR SALA PRIVADA (WEB + PS VITA)" : "UNIRSE A SALA PRIVADA (6 LETRAS)", 0.98f, 0.86f, 0.45f);
      drawText2D(58, 160, 1.7f, "Servidor: " + state.serverUrl, 0.65f, 0.90f, 0.98f);
      drawText2D(58, 194, 1.7f, "Nombre: " + state.directorName, 0.98f, 0.96f, 0.90f);

      if (state.titleTab == 2) {
        drawText2D(58, 232, 1.9f, "Codigo Sala: " + (state.joinCodeDraft.empty() ? "______" : state.joinCodeDraft), 0.98f, 0.88f, 0.28f);
        drawTouchButton(outButtons, 110, 58, 266, 260, 44, "Escribir Codigo (6 chars)", 0.24f, 0.20f, 0.16f);
      }
      drawTouchButton(outButtons, 111, 340, 266, 250, 44, "Editar Servidor URL", 0.24f, 0.20f, 0.16f);
      drawTouchButton(outButtons, 112, 610, 266, 250, 44, "Editar Nombre", 0.24f, 0.20f, 0.16f);

      drawTouchButton(outButtons, 115, 58, 355, 320, 50, state.titleTab == 1 ? "CONECTAR Y CREAR SALA" : "CONECTAR Y UNIRSE", 0.70f, 0.32f, 0.04f, true);
      drawTouchButton(outButtons, 116, 400, 355, 200, 50, "VOLVER", 0.28f, 0.22f, 0.18f);
    }

    if (!state.statusBanner.empty()) {
      drawRect2D(36, 448, 888, 38, 0.45f, 0.10f, 0.10f, 0.92f);
      drawText2D(50, 459, 1.6f, state.statusBanner, 1.0f, 0.92f, 0.90f);
    }
    drawText2D(36, 512, 1.45f, "Controles Vita: L-Stick Mover | R-Stick Camara | X Interactuar | Triangulo Partes | Cuadrado Ascensor | SELECT Chat", 0.80f, 0.76f, 0.70f);
  } else {
    // In-Game Top HUD Bar
    drawRect2D(12, 10, 936, 54, 0.10f, 0.08f, 0.06f, 0.86f);
    drawRectOutline2D(12, 10, 936, 54, 0.83f, 0.64f, 0.35f, 0.65f);
    drawText2D(24, 18, 1.75f, state.roomName + "  |  " + state.floorLabel, 0.98f, 0.94f, 0.85f);
    drawText2D(24, 42, 1.45f, "Hora: " + state.clockStr + "   Orden: " + std::to_string(state.orderScore) + "%   Partes: " + std::to_string(state.sentCount), 0.85f, 0.80f, 0.72f);

    if (state.onlineConnected) {
      drawText2D(590, 18, 1.65f, "SALA: " + state.roomCode + " (" + std::to_string(state.remotePlayers.size()) + "/10)", 0.45f, 0.92f, 0.58f);
      drawTouchButton(outButtons, 205, 790, 16, 146, 40, "Chat [SEL]", 0.16f, 0.35f, 0.50f);
    } else {
      drawText2D(690, 22, 1.6f, "MODO INDIVIDUAL", 0.85f, 0.75f, 0.55f);
    }

    // Quick touch action buttons along bottom
    drawTouchButton(outButtons, 201, 14, 492, 178, 42, "[Tri] Partes", 0.50f, 0.12f, 0.12f);
    drawTouchButton(outButtons, 202, 202, 492, 178, 42, "[Cua] Ascensor", 0.25f, 0.20f, 0.16f);
    drawTouchButton(outButtons, 203, 390, 492, 178, 42, "[Cir] Mapa", 0.25f, 0.20f, 0.16f);
    drawTouchButton(outButtons, 204, 578, 492, 190, 42, state.playMode == PlayMode::DRIVE ? "Bajar Coche" : "Conducir VIP", 0.70f, 0.34f, 0.05f);
    drawTouchButton(outButtons, 206, 778, 492, 168, 42, "[START] Pausa", 0.20f, 0.18f, 0.16f);

    // Live Chat feed in top-right when connected and no fullscreen modal is open
    if (state.onlineConnected && state.activeModal == ActiveModal::NONE && !state.chatMessages.empty()) {
      drawRect2D(560, 72, 388, 118, 0.08f, 0.07f, 0.06f, 0.76f);
      int startIdx = std::max(0, static_cast<int>(state.chatMessages.size()) - 5);
      float cy = 80.0f;
      for (int i = startIdx; i < static_cast<int>(state.chatMessages.size()); ++i) {
        const auto& m = state.chatMessages[i];
        std::string line = m.senderName + ": " + m.text;
        if (line.size() > 40) line = line.substr(0, 39) + ".";
        drawText2D(570, cy, 1.35f, line, 0.94f, 0.92f, 0.86f);
        cy += 21.0f;
      }
    }

    if (!state.statusBanner.empty()) {
      drawRect2D(16, 74, 520, 32, 0.12f, 0.36f, 0.20f, 0.88f);
      drawText2D(26, 82, 1.5f, state.statusBanner, 0.96f, 0.98f, 0.92f);
    }

    // Modals
    if (state.activeModal == ActiveModal::PARTE_DESK) {
      drawRect2D(54, 72, 852, 410, 0.96f, 0.94f, 0.88f, 0.97f);
      drawRectOutline2D(54, 72, 852, 410, 0.50f, 0.12f, 0.12f, 1.0f);
      drawText2D(76, 86, 2.0f, "PARTE DISCIPLINARIO · FIRMA TACTIL PS VITA", 0.48f, 0.10f, 0.10f);
      drawText2D(76, 120, 1.6f, "Alumno: " + state.currentIncident.studentName + " (" + state.currentIncident.course + ")", 0.12f, 0.12f, 0.12f);
      drawText2D(76, 146, 1.5f, "Motivo: " + state.currentIncident.incidentTitle, 0.20f, 0.18f, 0.15f);
      drawText2D(76, 172, 1.35f, "Excusa: \"" + state.currentIncident.studentExcuse + "\"", 0.32f, 0.28f, 0.24f);

      drawTouchButton(outButtons, 301, 76, 206, 180, 38, "Leve", 0.18f, 0.45f, 0.24f, state.chosenSeverity == FaultSeverity::LEVE);
      drawTouchButton(outButtons, 302, 266, 206, 180, 38, "Grave", 0.72f, 0.42f, 0.06f, state.chosenSeverity == FaultSeverity::GRAVE);
      drawTouchButton(outButtons, 303, 456, 206, 200, 38, "Muy Grave", 0.60f, 0.12f, 0.12f, state.chosenSeverity == FaultSeverity::MUY_GRAVE);

      const auto& sanctions = getSanctionOptions();
      std::string sancLabel = sanctions[state.chosenSanctionIdx % sanctions.size()];
      drawTouchButton(outButtons, 304, 76, 256, 580, 38, "Sancion: " + sancLabel + " (Toca para cambiar)", 0.22f, 0.18f, 0.16f);

      // Touchscreen Signature Pad (x: 76..526, y: 312..424)
      drawRect2D(76, 312, 450, 112, 1.0f, 1.0f, 1.0f, 1.0f);
      drawRectOutline2D(76, 312, 450, 112, 0.25f, 0.25f, 0.30f, 1.0f);
      drawText2D(86, 318, 1.35f, "Firma aqui con el dedo:", 0.45f, 0.45f, 0.50f);
      glColor4f(0.08f, 0.12f, 0.45f, 1.0f);
      glLineWidth(3.0f);
      glBegin(GL_LINE_STRIP);
      for (size_t i = 0; i < state.signaturePoints.size(); ++i) {
        const auto& pt = state.signaturePoints[i];
        if (!pt.penDown) {
          glEnd();
          glBegin(GL_LINE_STRIP);
          continue;
        }
        glVertex2f(76.0f + pt.x * 450.0f, 312.0f + pt.y * 112.0f);
      }
      glEnd();

      drawTouchButton(outButtons, 305, 548, 312, 160, 46, "Limpiar Firma", 0.32f, 0.28f, 0.25f);
      drawTouchButton(outButtons, 306, 548, 370, 336, 54, "FIRMAR Y ENVIAR PARTE", 0.65f, 0.12f, 0.12f, true);
      drawTouchButton(outButtons, 307, 722, 312, 162, 46, "Cerrar", 0.22f, 0.20f, 0.18f);

      if (!state.lastParentReply.empty()) {
        drawText2D(76, 440, 1.4f, "Padres: " + state.lastParentReply, 0.12f, 0.40f, 0.18f);
      }
    } else if (state.activeModal == ActiveModal::ELEVATOR) {
      drawRect2D(130, 82, 700, 392, 0.10f, 0.08f, 0.07f, 0.96f);
      drawRectOutline2D(130, 82, 700, 392, 0.83f, 0.64f, 0.35f, 1.0f);
      drawText2D(156, 98, 2.0f, "ASCENSOR CENTRAL · 20 PLANTAS", 0.98f, 0.85f, 0.42f);
      for (int f = 0; f < NUM_FLOORS; ++f) {
        int col = f % 4;
        int row = f / 4;
        float bx = 156.0f + col * 162.0f;
        float by = 138.0f + row * 56.0f;
        std::string lbl = (f == 0) ? "PB (0)" : ("Planta " + std::to_string(f));
        drawTouchButton(outButtons, 400 + f, bx, by, 150, 46, lbl,
                        (f == state.floor) ? 0.68f : 0.22f,
                        (f == state.floor) ? 0.35f : 0.18f,
                        (f == state.floor) ? 0.06f : 0.15f,
                        f == state.elevatorCursor);
      }
      drawTouchButton(outButtons, 499, 690, 424, 120, 40, "Cerrar", 0.30f, 0.20f, 0.18f);
    } else if (state.activeModal == ActiveModal::MAP) {
      drawRect2D(90, 82, 780, 392, 0.10f, 0.08f, 0.07f, 0.96f);
      drawRectOutline2D(90, 82, 780, 392, 0.83f, 0.64f, 0.35f, 1.0f);
      drawText2D(114, 98, 2.0f, "MAPA CAMPUS · TELETRANSPORTE RAPIDO", 0.98f, 0.85f, 0.42f);
      const auto& warps = getWarpLocations();
      for (size_t i = 0; i < warps.size(); ++i) {
        int col = static_cast<int>(i % 2);
        int row = static_cast<int>(i / 2);
        float bx = 114.0f + col * 370.0f;
        float by = 138.0f + row * 56.0f;
        drawTouchButton(outButtons, 500 + static_cast<int>(i), bx, by, 356, 46,
                        warps[i].label, 0.20f, 0.24f, 0.30f, static_cast<int>(i) == state.mapCursor);
      }
      drawTouchButton(outButtons, 599, 730, 424, 120, 40, "Cerrar", 0.30f, 0.20f, 0.18f);
    }
  }

  // On-Screen Touch/D-Pad Keyboard Overlay (works on real Vita & Vita3K without SceIme stalls!)
  if (state.keyboardOpen) {
    drawRect2D(40, 74, 880, 420, 0.08f, 0.08f, 0.10f, 0.97f);
    drawRectOutline2D(40, 74, 880, 420, 0.30f, 0.78f, 0.98f, 1.0f);
    drawText2D(62, 90, 1.85f, "TECLADO TACTIL PS VITA: " + state.keyboardDraft + "_", 0.98f, 0.95f, 0.65f);

    static const char* ROWS[] = {
      "1234567890:-/",
      "QWERTYUIOP._?",
      "ASDFGHJKL!@# ",
      "ZXCVBNMabcdef"
    };
    for (int r = 0; r < 4; ++r) {
      const char* rowStr = ROWS[r];
      int len = static_cast<int>(std::strlen(rowStr));
      for (int c = 0; c < len; ++c) {
        char ch = rowStr[c];
        std::string lbl(1, ch);
        int btnId = 700 + r * 20 + c;
        drawTouchButton(outButtons, btnId, 60.0f + c * 62.0f, 134.0f + r * 54.0f, 56.0f, 46.0f, lbl,
                        0.18f, 0.20f, 0.25f);
      }
    }
    drawTouchButton(outButtons, 801, 60, 360, 190, 46, "ws://192.168.1.", 0.16f, 0.34f, 0.44f);
    drawTouchButton(outButtons, 802, 260, 360, 150, 46, ":3000/ws", 0.16f, 0.34f, 0.44f);
    drawTouchButton(outButtons, 803, 420, 360, 130, 46, "Espacio", 0.22f, 0.22f, 0.24f);
    drawTouchButton(outButtons, 804, 560, 360, 140, 46, "Borrar", 0.48f, 0.16f, 0.16f);
    drawTouchButton(outButtons, 805, 710, 360, 180, 46, "ACEPTAR", 0.16f, 0.52f, 0.24f, true);
    drawTouchButton(outButtons, 806, 60, 422, 180, 46, "Cancelar", 0.34f, 0.18f, 0.18f);
    drawTouchButton(outButtons, 807, 260, 422, 210, 46, "Limpiar Todo", 0.28f, 0.24f, 0.20f);
  }

  vglSwapBuffers(GL_FALSE);
}

} // namespace neira

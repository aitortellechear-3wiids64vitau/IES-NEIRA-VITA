import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OnlineRoomManager,
  normalizeRoomCode,
  sanitizeDirectorAppearance,
  sanitizePlayerName,
} from './onlineRooms';
import { DEFAULT_DIRECTOR_APPEARANCE, MAX_ROOM_PLAYERS } from './onlineTypes';
import { createSentParteRecord, generateStudentIncident } from './incidents';

test('OnlineRoomManager creates private room, generates 6-char code, and enforces strict 10-player limit', () => {
  const mgr = new OnlineRoomManager();
  const created = mgr.createRoom('host_1', 'Dir. Adrián', {
    ...DEFAULT_DIRECTOR_APPEARANCE,
    shirtColor: '#7f1d1d',
  });
  assert.equal(created.ok, true);
  if (!created.ok) return;

  const code = created.data.code;
  assert.equal(code.length, 6);
  assert.equal(created.data.snapshot.players.length, 1);
  assert.equal(created.data.snapshot.maxPlayers, MAX_ROOM_PLAYERS);
  assert.equal(created.data.player.isHost, true);

  // Fill up to exactly 10 Directors
  for (let i = 2; i <= MAX_ROOM_PLAYERS; i++) {
    const joined = mgr.joinRoom(code.toLowerCase(), `dir_${i}`, `Directora ${i}`, {
      ...DEFAULT_DIRECTOR_APPEARANCE,
      shirtColor: '#0f766e',
    });
    assert.equal(joined.ok, true, `Director #${i} should be allowed to join`);
  }

  const summary = mgr.getRoomSummary(code);
  assert.equal(summary.exists, true);
  assert.equal(summary.playerCount, 10);

  // 11th player MUST be rejected!
  const eleventh = mgr.joinRoom(code, 'dir_11', 'Director Extra', DEFAULT_DIRECTOR_APPEARANCE);
  assert.equal(eleventh.ok, false);
  if (!eleventh.ok) {
    assert.equal(eleventh.code, 'ROOM_FULL');
  }

  // Non-existent room code MUST return ROOM_NOT_FOUND
  const missing = mgr.joinRoom('ZZZZZZ', 'dir_99', 'Desconocido', DEFAULT_DIRECTOR_APPEARANCE);
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.equal(missing.code, 'ROOM_NOT_FOUND');
  }
});

test('OnlineRoomManager sanitizes names, clothing hex colors, chat messages, and enforces chat rate limit', () => {
  assert.equal(sanitizePlayerName('  Dir.\n\tAdrián  '), 'Dir. Adrián');
  assert.equal(normalizeRoomCode(' ab-12_cd '), 'AB12CD');
  const cleanAvatar = sanitizeDirectorAppearance({
    shirtColor: 'javascript:alert(1)',
    pantsColor: '#123456',
    hasGlasses: 1,
  });
  assert.equal(cleanAvatar.shirtColor, DEFAULT_DIRECTOR_APPEARANCE.shirtColor);
  assert.equal(cleanAvatar.pantsColor, '#123456');
  assert.equal(cleanAvatar.hasGlasses, true);

  const mgr = new OnlineRoomManager();
  const created = mgr.createRoom('p1', 'Dir. Lucía', DEFAULT_DIRECTOR_APPEARANCE, 1000);
  assert.equal(created.ok, true);

  // 6 messages within 5s allowed, 7th rate-limited
  for (let i = 0; i < 6; i++) {
    const res = mgr.sendChat('p1', `Hola equipo #${i + 1}`, 2000 + i * 100);
    assert.equal(res.ok, true);
  }
  const seventh = mgr.sendChat('p1', 'Spam', 2700);
  assert.equal(seventh.ok, false);
  if (!seventh.ok) {
    assert.equal(seventh.code, 'RATE_LIMITED');
  }

  // After window passes, sending works again
  const afterWindow = mgr.sendChat('p1', 'De vuelta!', 8000);
  assert.equal(afterWindow.ok, true);
});

test('Multiple Directors can submit partes concurrently, share citations, sync movement, and hand off host cleanly', () => {
  const mgr = new OnlineRoomManager();
  const host = mgr.createRoom('host_1', 'Adrián', DEFAULT_DIRECTOR_APPEARANCE);
  assert.equal(host.ok, true);
  if (!host.ok) return;
  const code = host.data.code;

  const peer = mgr.joinRoom(code, 'peer_2', 'Sofía', {
    ...DEFAULT_DIRECTOR_APPEARANCE,
    shirtColor: '#6b21a8',
  });
  assert.equal(peer.ok, true);

  // Concurrent movement + activity sync
  const moved = mgr.updatePlayerTransform('peer_2', {
    x: 12.5,
    y: 0,
    z: 45.2,
    yaw: 1.2,
    floor: 0,
    speedRatio: 0.9,
    playMode: 'roam',
    roomName: 'Gran Estadio Principal',
    activity: '⚽ Viendo el partido',
  });
  assert.ok(moved);
  assert.equal(moved.payload.roomName, 'Gran Estadio Principal');

  // Both Directors submit partes concurrently & idempotency blocks duplicates
  const inc1 = generateStudentIncident(101);
  const inc2 = generateStudentIncident(102);
  const p1 = createSentParteRecord({
    incident: inc1,
    expedienteIndex: 1,
    severity: inc1.recommendedSeverity,
    sanction: inc1.recommendedSanction,
    principalNotes: 'Actuación rápida desde Jefatura.',
    signedBy: 'Dir. Adrián',
    signatureDataUrl: 'data:image/png;base64,AAAA',
    clockTime: '09:20',
  });
  const p2 = createSentParteRecord({
    incident: inc2,
    expedienteIndex: 2,
    severity: inc2.recommendedSeverity,
    sanction: inc2.recommendedSanction,
    principalNotes: 'Segundo parte simultáneo de compañera.',
    signedBy: 'Dir. Sofía',
    signatureDataUrl: 'data:image/png;base64,BBBB',
    clockTime: '09:20',
  });

  const r1 = mgr.recordSharedParte('host_1', p1.record, p1.orderDelta);
  const r1Dup = mgr.recordSharedParte('host_1', p1.record, p1.orderDelta);
  const r2 = mgr.recordSharedParte('peer_2', p2.record, p2.orderDelta);
  assert.ok(r1);
  assert.equal(r1Dup, null);
  assert.ok(r2);

  // Shared hallway citation
  const cited = mgr.recordSharedCitation('peer_2', generateStudentIncident(103));
  assert.ok(cited);

  const snap = mgr.getRoomSnapshot(code);
  assert.ok(snap);
  assert.equal(snap.sentPartes.length, 2);
  assert.equal(snap.sharedCitations.length, 1);

  // Host leaves -> peer_2 becomes host; peer_2 leaves -> room cleaned up completely
  const left1 = mgr.leaveRoom('host_1');
  assert.ok(left1);
  assert.equal(left1.roomDeleted, false);
  assert.equal(left1.newHostId, 'peer_2');

  const left2 = mgr.leaveRoom('peer_2');
  assert.ok(left2);
  assert.equal(left2.roomDeleted, true);
  assert.equal(mgr.getRoomCount(), 0);
});

test('Web and PS Vita players share rooms, platform tags, movement, chat, and partes seamlessly', () => {
  const mgr = new OnlineRoomManager();
  const webHost = mgr.createRoom(
    'web_1',
    'Dir. Web',
    DEFAULT_DIRECTOR_APPEARANCE,
    1000,
    'web',
  );
  assert.equal(webHost.ok, true);
  if (!webHost.ok) return;

  assert.equal(webHost.data.player.platform, 'web');
  const code = webHost.data.code;

  const vitaPeer = mgr.joinRoom(
    code,
    'vita_1',
    'Dir. Vita',
    { ...DEFAULT_DIRECTOR_APPEARANCE, shirtColor: '#0f766e' },
    2000,
    'psvita',
  );
  assert.equal(vitaPeer.ok, true);
  if (!vitaPeer.ok) return;

  assert.equal(vitaPeer.data.player.platform, 'psvita');
  assert.match(vitaPeer.data.joinMessage.text, /\[PS Vita\]/);

  const moved = mgr.updatePlayerTransform('vita_1', {
    x: 40,
    y: 0,
    z: -60,
    yaw: -Math.PI / 2,
    floor: 0,
    speedRatio: 1,
    playMode: 'drive',
    roomName: 'Mega Parking de Profesores 7× y Plaza VIP del Director',
    activity: 'Conduciendo desde PS Vita',
  });
  assert.ok(moved);
  assert.equal(moved.payload.playMode, 'drive');

  const chat = mgr.sendChat('vita_1', 'Hola desde PS Vita!', 3000);
  assert.equal(chat.ok, true);

  const snap = mgr.getRoomSnapshot(code);
  assert.ok(snap);
  assert.equal(snap.players.length, 2);
  assert.equal(snap.players.find((p) => p.id === 'vita_1')?.platform, 'psvita');
});


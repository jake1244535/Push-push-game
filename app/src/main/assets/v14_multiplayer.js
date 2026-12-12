/* =========================================================================
   ORBITAL INTERCEPTOR - v2.0.0 MULTIPLAYER & ROOM CONTROLLER (v14_multiplayer.js)
   ========================================================================= */

(function(global) {
  'use strict';

  const USERNAME_KEY = 'orbital_interceptor_username';
  const PUBLIC_ROOMS_KEY = 'orbital_interceptor_public_rooms_v2';

  function getUsername() {
    try {
      const u = localStorage.getItem(USERNAME_KEY);
      return (u && u.trim()) ? u.trim() : ('Pilot_' + Math.floor(1000 + Math.random() * 9000));
    } catch (_) {
      return 'Pilot_1001';
    }
  }

  function setUsername(name) {
    try {
      if (name && name.trim()) {
        localStorage.setItem(USERNAME_KEY, name.trim().substring(0, 16));
      }
    } catch (_) {}
  }

  function generateRoomCode() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let code = '';
    for (let i = 0; i < 4; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return code;
  }

  function getPublicRooms() {
    try {
      const raw = localStorage.getItem(PUBLIC_ROOMS_KEY);
      if (!raw) return [];
      const list = JSON.parse(raw);
      return Array.isArray(list) ? list.filter(r => r && r.expires > Date.now()) : [];
    } catch (_) {
      return [];
    }
  }

  function savePublicRooms(rooms) {
    try {
      localStorage.setItem(PUBLIC_ROOMS_KEY, JSON.stringify(rooms.slice(-20)));
    } catch (_) {}
  }

  function registerPublicRoom(roomData) {
    const rooms = getPublicRooms();
    const existingIdx = rooms.findIndex(r => r.code === roomData.code);
    const entry = {
      code: roomData.code,
      host: roomData.host,
      mode: roomData.mode || 'COOP',
      isPrivate: Boolean(roomData.isPrivate),
      playersCount: roomData.playersCount || 1,
      maxPlayers: 2,
      expires: Date.now() + 15 * 60 * 1000
    };
    if (existingIdx >= 0) {
      rooms[existingIdx] = entry;
    } else {
      rooms.push(entry);
    }
    savePublicRooms(rooms);
  }

  function removePublicRoom(code) {
    let rooms = getPublicRooms();
    rooms = rooms.filter(r => r.code !== code);
    savePublicRooms(rooms);
  }

  function createMultiplayerController(config) {
    const { getSim, syncHud, onBanner, playSelect, playSuccess } = config;
    let currentRoom = null;
    let isHost = false;

    return {
      getUsername,
      setUsername,
      generateRoomCode,
      getPublicRooms,
      registerPublicRoom,
      removePublicRoom,

      hostNewRoom(mode, isPrivate) {
        if (playSelect) playSelect();
        const code = generateRoomCode();
        const username = getUsername();
        currentRoom = {
          code,
          host: username,
          mode, // 'PVP', 'COOP', 'SCRAP_RUSH'
          isPrivate,
          players: [{ name: username, isHost: true, ready: true }],
          status: 'WAITING'
        };
        isHost = true;
        if (!isPrivate) {
          registerPublicRoom({ code, host: username, mode, isPrivate, playersCount: 1 });
        }
        return currentRoom;
      },

      joinRoom(code, targetName) {
        if (playSelect) playSelect();
        const cleanCode = code.trim().toUpperCase();
        const username = targetName || getUsername();
        const rooms = getPublicRooms();
        const found = rooms.find(r => r.code === cleanCode);
        currentRoom = {
          code: cleanCode,
          host: found ? found.host : 'Host_Alpha',
          mode: found ? found.mode : 'COOP',
          isPrivate: found ? found.isPrivate : false,
          players: [
            { name: found ? found.host : 'Host_Alpha', isHost: true, ready: true },
            { name: username, isHost: false, ready: true }
          ],
          status: 'CONNECTED'
        };
        isHost = false;
        if (found) {
          found.playersCount = 2;
          registerPublicRoom(found);
        }
        return currentRoom;
      },

      quickJoin() {
        if (playSelect) playSelect();
        const rooms = getPublicRooms().filter(r => !r.isPrivate && r.playersCount < 2);
        if (rooms.length > 0) {
          const room = rooms[Math.floor(Math.random() * rooms.length)];
          return this.joinRoom(room.code);
        } else {
          return this.hostNewRoom('COOP', false);
        }
      },

      getCurrentRoom() { return currentRoom; },
      isHostUser() { return isHost; },
      leaveRoom() {
        if (currentRoom && isHost && !currentRoom.isPrivate) {
          removePublicRoom(currentRoom.code);
        }
        currentRoom = null;
        isHost = false;
      }
    };
  }

  global.ORBITAL_V14_MULTIPLAYER = {
    createMultiplayerController,
    getUsername,
    setUsername,
    getPublicRooms,
    registerPublicRoom,
    removePublicRoom
  };

})(window);

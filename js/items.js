(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});

  /**
   * Central configuration object for all tunable gameplay, physics, art,
   * chat, and UI parameters.
   */
  YigYik.CONFIG = {
    palette: {
      // Core palette
      yellow: '#FFD23F',
      pink: '#EE4266',
      teal: '#3BCEAC',
      green: '#0EAD69',
      purple: '#540D6E',
      cream: '#FFF8E7',
      ink: '#1B1B2F',

      // Approved tints & shades of the core palette
      yellowLight: '#FFE68A',
      yellowDark: '#E0A800',
      woodMid: '#D99B26',
      woodDark: '#A66E14',

      pinkLight: '#FF7591',
      pinkDark: '#C22549',

      tealLight: '#7CEAD0',
      tealDark: '#239B80',

      greenLight: '#4CD696',
      greenDark: '#087A48',

      purpleLight: '#7E2CA0',
      purpleDark: '#360747',

      creamDark: '#E6D8BC',

      inkLight: '#3D3D5C',
      slateMid: '#6E6E8F',
      slateLight: '#B8B8CE',

      // Sky tones (explicitly allowed for sky gradient)
      skyDayTop: '#4EA8DE',
      skyDayMid: '#86CBEF',
      skyDayBottom: '#C7EEFF',
      skyAfternoonTop: '#5B8FD9',
      skyAfternoonBottom: '#FFE19C'
    },
    art: {
      strokeWidth: 4,
      strokeColor: '#1B1B2F'
    },
    physics: {
      gravity: 1.0,
      worldWidth: 1280,
      worldHeight: 720,
      platformWidth: 340,
      platformHeight: 30,
      platformPivotX: 640,
      platformPivotY: 612,
      platformSwayAmp: 0.055,
      platformSwaySpeed: 0.9,
      platformMaxTilt: 0.24,
      dropY: 118,
      fixedStepHz: 60,
      maxDpr: 2
    },
    gameplay: {
      maxLives: 3,
      roundDurationSec: 150,
      holdDurationSec: 3.0,
      targetLineBaseY: 250,
      targetLineMinY: 165,
      spawnMoveSpeed: 340,
      rotateStepRad: 0.14,
      replayDurationSec: 5.0,
      lowFxFpsThreshold: 38
    },
    chat: {
      voteDurationSec: 10,
      voteOptionsCount: 3,
      eventVoteDurationSec: 10,
      eventCooldownSec: 8,
      kickPusherKey: '34bf7a0ff419a2a775b9',
      kickPusherCluster: 'us2',
      events: [
        { id: 'ruzgar', cmd: '!ruzgar', label: 'Rüzgâr Fırtınası', shortLabel: '!ruzgar', kind: 'sabotage', aliases: ['!firtina'] },
        { id: 'deprem', cmd: '!deprem', label: 'Büyük Deprem', shortLabel: '!deprem', kind: 'sabotage', aliases: ['!sarsinti'] },
        { id: 'agir', cmd: '!agir', label: 'Ağır Eşya', shortLabel: '!agir', kind: 'sabotage', aliases: [] },
        { id: 'buz', cmd: '!buz', label: 'Buz Devri', shortLabel: '!buz', kind: 'sabotage', aliases: ['!kaygan'] },
        { id: 'zipla', cmd: '!zipla', label: 'Trambolin', shortLabel: '!zipla', kind: 'sabotage', aliases: ['!sek'] },
        { id: 'dev', cmd: '!dev', label: 'Dev Eşya', shortLabel: '!dev', kind: 'sabotage', aliases: ['!buyuk'] },
        { id: 'uzay', cmd: '!uzay', label: 'Ay Yerçekimi', shortLabel: '!uzay', kind: 'sabotage', aliases: ['!yercekimi', '!hafif'] },
        { id: 'ters', cmd: '!ters', label: 'Ters Kontrol', shortLabel: '!ters', kind: 'sabotage', aliases: ['!karistir'] },
        { id: 'denge', cmd: '!denge', label: 'Denge Kalkanı', shortLabel: '!denge', kind: 'help', aliases: ['!kalkan', '!yardim'] }
      ],
      cooldowns: {
        ruzgar: 12,
        deprem: 16,
        agir: 14,
        buz: 15,
        zipla: 14,
        dev: 14,
        uzay: 15,
        ters: 14,
        denge: 14
      }
    },
    ui: {
      streamerMode: false,
      reducedEffects: false,
      showHitboxes: false
    },
    credits: {
      displayName: 'the_beta (Yusuf Başaran)',
      handle: 'the_beta',
      fullName: 'Yusuf Başaran',
      url: 'https://github.com/yusuf-basaran/yig-ve-yik'
    },
    difficulties: {
      easy: {
        id: 'easy',
        label: 'Kolay',
        summary: '4 can • Hafif sallanma • 3:00 süre',
        maxLives: 4,
        roundDurationSec: 180,
        holdDurationSec: 2.5,
        targetLineBaseY: 285,
        targetLineStepY: 14,
        gravity: 0.9,
        swayMul: 0.62,
        swaySpeedMul: 0.78,
        weightTiltMul: 0.65,
        windStartRound: 3,
        windMul: 0.65,
        hazardStartRound: 4,
        hardPoolStartRound: 3,
        hardPoolBaseChance: 0.0,
        hardPoolStepChance: 0.08,
        hardPoolMaxChance: 0.3,
        scoreMul: 0.85
      },
      medium: {
        id: 'medium',
        label: 'Orta',
        summary: '3 can • Dengeli fizik • 2:30 süre',
        maxLives: 3,
        roundDurationSec: 150,
        holdDurationSec: 3.0,
        targetLineBaseY: 250,
        targetLineStepY: 18,
        gravity: 1.0,
        swayMul: 1.0,
        swaySpeedMul: 1.0,
        weightTiltMul: 1.0,
        windStartRound: 2,
        windMul: 1.0,
        hazardStartRound: 3,
        hardPoolStartRound: 2,
        hardPoolBaseChance: 0.0,
        hardPoolStepChance: 0.14,
        hardPoolMaxChance: 0.45,
        scoreMul: 1.0
      },
      hard: {
        id: 'hard',
        label: 'Zor',
        summary: '2 can • Sert rüzgâr & sallanma • 1.4x puan',
        maxLives: 2,
        roundDurationSec: 115,
        holdDurationSec: 3.5,
        targetLineBaseY: 215,
        targetLineStepY: 20,
        gravity: 1.12,
        swayMul: 1.38,
        swaySpeedMul: 1.28,
        weightTiltMul: 1.35,
        windStartRound: 1,
        windMul: 1.35,
        hazardStartRound: 2,
        hardPoolStartRound: 1,
        hardPoolBaseChance: 0.18,
        hardPoolStepChance: 0.16,
        hardPoolMaxChance: 0.6,
        scoreMul: 1.4
      }
    }
  };

  /**
   * 16 original stackable cartoon items with aligned SVG pixel dimensions,
   * Matter.js-native hitboxes, physical parameters, and googly eye anchors.
   */
  YigYik.ITEMS = [
    {
      id: 'duck',
      name: 'Lastik Ördek',
      weightLabel: 'Hafif',
      traitLabel: 'Sekici',
      width: 72,
      height: 68,
      physics: {
        density: 0.0009,
        restitution: 0.68,
        friction: 0.45,
        frictionStatic: 0.5,
        frictionAir: 0.015
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 6, y: 30, w: 54, h: 32, chamfer: 12 },
          { type: 'circle', cx: 47, cy: 24, r: 19 }
        ]
      },
      eyes: {
        left: { x: 41, y: 21, r: 6.5 },
        right: { x: 53, y: 21, r: 6.5 },
        mouthOffsetY: 11
      }
    },
    {
      id: 'watermelon',
      name: 'Karpuz',
      weightLabel: 'Orta',
      traitLabel: 'Yuvarlanır',
      width: 78,
      height: 78,
      physics: {
        density: 0.0022,
        restitution: 0.35,
        friction: 0.24,
        frictionStatic: 0.28,
        frictionAir: 0.01
      },
      hitbox: {
        type: 'circle',
        cx: 39,
        cy: 41,
        r: 34
      },
      eyes: {
        left: { x: 28, y: 40, r: 8.5 },
        right: { x: 50, y: 40, r: 8.5 },
        mouthOffsetY: 15
      }
    },
    {
      id: 'piano',
      name: 'Piyano',
      weightLabel: 'Çok Ağır',
      traitLabel: 'Geniş',
      width: 144,
      height: 92,
      physics: {
        density: 0.0065,
        restitution: 0.08,
        friction: 0.72,
        frictionStatic: 0.82,
        frictionAir: 0.01
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 10, y: 6, w: 124, h: 46, chamfer: 6 },
          { type: 'rect', x: 4, y: 48, w: 136, h: 39, chamfer: 4 }
        ]
      },
      eyes: {
        left: { x: 53, y: 28, r: 9.5 },
        right: { x: 91, y: 28, r: 9.5 },
        mouthOffsetY: 14
      }
    },
    {
      id: 'fridge',
      name: 'Buzdolabı',
      weightLabel: 'Ağır',
      traitLabel: 'Uzun',
      width: 76,
      height: 128,
      physics: {
        density: 0.0052,
        restitution: 0.1,
        friction: 0.65,
        frictionStatic: 0.75,
        frictionAir: 0.012
      },
      hitbox: {
        type: 'rect',
        x: 6,
        y: 6,
        w: 64,
        h: 116,
        chamfer: 10
      },
      eyes: {
        left: { x: 24, y: 27, r: 7.5 },
        right: { x: 42, y: 27, r: 7.5 },
        mouthOffsetY: 13
      }
    },
    {
      id: 'cat',
      name: 'Kedi',
      weightLabel: 'Hafif',
      traitLabel: 'Yumuşak Kapsül',
      width: 94,
      height: 60,
      physics: {
        density: 0.001,
        restitution: 0.3,
        friction: 0.55,
        frictionStatic: 0.65,
        frictionAir: 0.016
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'circle', cx: 26, cy: 34, r: 21 },
          { type: 'rect', x: 26, y: 13, w: 42, h: 42, chamfer: 0 },
          { type: 'circle', cx: 68, cy: 34, r: 21 }
        ]
      },
      eyes: {
        left: { x: 22, y: 29, r: 6.8 },
        right: { x: 39, y: 29, r: 6.8 },
        mouthOffsetY: 16,
        hideHappyMouth: true
      }
    },
    {
      id: 'anchor',
      name: 'Çapa',
      weightLabel: 'Çok Ağır',
      traitLabel: 'Demir',
      width: 88,
      height: 96,
      physics: {
        density: 0.0075,
        restitution: 0.06,
        friction: 0.62,
        frictionStatic: 0.7,
        frictionAir: 0.008
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 18, y: 20, w: 52, h: 12, chamfer: 4 },
          { type: 'rect', x: 36, y: 8, w: 16, h: 80, chamfer: 4 },
          { type: 'rect', x: 10, y: 62, w: 68, h: 24, chamfer: 8 }
        ]
      },
      eyes: {
        left: { x: 35, y: 47, r: 7.5 },
        right: { x: 53, y: 47, r: 7.5 },
        mouthOffsetY: 13
      }
    },
    {
      id: 'balloon',
      name: 'Balon',
      weightLabel: 'Çok Hafif',
      traitLabel: 'Yukarı Çeker',
      width: 64,
      height: 86,
      physics: {
        density: 0.00025,
        restitution: 0.78,
        friction: 0.3,
        frictionStatic: 0.35,
        frictionAir: 0.045,
        upwardForce: 0.00055
      },
      hitbox: {
        type: 'circle',
        cx: 32,
        cy: 33,
        r: 27
      },
      eyes: {
        left: { x: 22, y: 31, r: 7.5 },
        right: { x: 42, y: 31, r: 7.5 },
        mouthOffsetY: 14
      }
    },
    {
      id: 'pizza_box',
      name: 'Pizza Kutusu',
      weightLabel: 'Hafif',
      traitLabel: 'Düz Tabla',
      width: 114,
      height: 34,
      physics: {
        density: 0.0008,
        restitution: 0.15,
        friction: 0.58,
        frictionStatic: 0.68,
        frictionAir: 0.022
      },
      hitbox: {
        type: 'rect',
        x: 4,
        y: 6,
        w: 106,
        h: 22,
        chamfer: 4
      },
      eyes: {
        left: { x: 44, y: 17, r: 6.5 },
        right: { x: 70, y: 17, r: 6.5 },
        mouthOffsetY: 8
      }
    },
    {
      id: 'banana',
      name: 'Muz',
      weightLabel: 'Hafif',
      traitLabel: 'Çok Kaygan',
      width: 98,
      height: 50,
      physics: {
        density: 0.0011,
        restitution: 0.25,
        friction: 0.05,
        frictionStatic: 0.08,
        frictionAir: 0.015
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 10, y: 14, w: 30, h: 18, angle: 0.42, chamfer: 6 },
          { type: 'rect', x: 33, y: 24, w: 32, h: 19, angle: 0, chamfer: 6 },
          { type: 'rect', x: 58, y: 14, w: 30, h: 18, angle: -0.42, chamfer: 6 }
        ]
      },
      eyes: {
        left: { x: 40, y: 32, r: 6.5 },
        right: { x: 58, y: 32, r: 6.5 },
        mouthOffsetY: 10
      }
    },
    {
      id: 'brick',
      name: 'Tuğla',
      weightLabel: 'Ağır',
      traitLabel: 'Küçük & Sağlam',
      width: 66,
      height: 40,
      physics: {
        density: 0.0058,
        restitution: 0.06,
        friction: 0.78,
        frictionStatic: 0.88,
        frictionAir: 0.01
      },
      hitbox: {
        type: 'rect',
        x: 4,
        y: 5,
        w: 58,
        h: 30,
        chamfer: 4
      },
      eyes: {
        left: { x: 23, y: 20, r: 6.5 },
        right: { x: 43, y: 20, r: 6.5 },
        mouthOffsetY: 10
      }
    },
    {
      id: 'rubber_ball',
      name: 'Lastik Top',
      weightLabel: 'Hafif',
      traitLabel: 'Çok Sekici',
      width: 58,
      height: 58,
      physics: {
        density: 0.0012,
        restitution: 0.92,
        friction: 0.35,
        frictionStatic: 0.4,
        frictionAir: 0.012
      },
      hitbox: {
        type: 'circle',
        cx: 29,
        cy: 29,
        r: 25
      },
      eyes: {
        left: { x: 20, y: 28, r: 7 },
        right: { x: 38, y: 28, r: 7 },
        mouthOffsetY: 12
      }
    },
    {
      id: 'teapot',
      name: 'Çaydanlık',
      weightLabel: 'Orta-Ağır',
      traitLabel: 'İki Katlı',
      width: 84,
      height: 108,
      physics: {
        density: 0.0028,
        restitution: 0.16,
        friction: 0.52,
        frictionStatic: 0.62,
        frictionAir: 0.012
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 12, y: 54, w: 60, h: 48, chamfer: 16 },
          { type: 'rect', x: 21, y: 16, w: 42, h: 40, chamfer: 12 }
        ]
      },
      eyes: {
        left: { x: 32, y: 78, r: 8 },
        right: { x: 52, y: 78, r: 8 },
        mouthOffsetY: 14
      }
    },
    {
      id: 'simit',
      name: 'Simit',
      weightLabel: 'Hafif',
      traitLabel: 'Halka Şekli',
      width: 76,
      height: 76,
      physics: {
        density: 0.0013,
        restitution: 0.28,
        friction: 0.62,
        frictionStatic: 0.72,
        frictionAir: 0.014
      },
      hitbox: {
        type: 'circle',
        cx: 38,
        cy: 38,
        r: 34
      },
      eyes: {
        left: { x: 28, y: 16, r: 6 },
        right: { x: 48, y: 16, r: 6 },
        mouthOffsetY: 9
      }
    },
    {
      id: 'suitcase',
      name: 'Bavul',
      weightLabel: 'Orta-Ağır',
      traitLabel: 'Kutu & Sap',
      width: 96,
      height: 74,
      physics: {
        density: 0.0032,
        restitution: 0.14,
        friction: 0.6,
        frictionStatic: 0.72,
        frictionAir: 0.012
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 6, y: 18, w: 84, h: 50, chamfer: 8 },
          { type: 'rect', x: 32, y: 6, w: 32, h: 12, chamfer: 4 }
        ]
      },
      eyes: {
        left: { x: 37, y: 43, r: 8 },
        right: { x: 59, y: 43, r: 8 },
        mouthOffsetY: 14
      }
    },
    {
      id: 'chair',
      name: 'Sandalye',
      weightLabel: 'Orta',
      traitLabel: 'Dengesiz L',
      width: 74,
      height: 98,
      physics: {
        density: 0.002,
        restitution: 0.18,
        friction: 0.5,
        frictionStatic: 0.6,
        frictionAir: 0.014
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 6, y: 6, w: 24, h: 52, chamfer: 5 },
          { type: 'rect', x: 6, y: 50, w: 62, h: 13, chamfer: 4 },
          { type: 'rect', x: 10, y: 62, w: 12, h: 31, chamfer: 3 },
          { type: 'rect', x: 52, y: 62, w: 12, h: 31, chamfer: 3 }
        ]
      },
      eyes: {
        left: { x: 12, y: 25, r: 5.2 },
        right: { x: 24, y: 25, r: 5.2 },
        mouthOffsetY: 10
      }
    },
    {
      id: 'cactus',
      name: 'Kaktüs Saksısı',
      weightLabel: 'Orta',
      traitLabel: 'Sivri & Dengesiz',
      width: 74,
      height: 98,
      physics: {
        density: 0.0022,
        restitution: 0.16,
        friction: 0.55,
        frictionStatic: 0.64,
        frictionAir: 0.013
      },
      hitbox: {
        type: 'compound',
        parts: [
          { type: 'rect', x: 18, y: 62, w: 38, h: 31, chamfer: 4 },
          { type: 'rect', x: 25, y: 16, w: 24, h: 48, chamfer: 10 },
          { type: 'rect', x: 6, y: 28, w: 20, h: 20, chamfer: 8 },
          { type: 'rect', x: 48, y: 36, w: 20, h: 18, chamfer: 8 }
        ]
      },
      eyes: {
        left: { x: 30, y: 40, r: 6.2 },
        right: { x: 44, y: 40, r: 6.2 },
        mouthOffsetY: 11
      }
    }
  ];

  YigYik.ITEM_MAP = {};
  for (var i = 0; i < YigYik.ITEMS.length; i++) {
    YigYik.ITEM_MAP[YigYik.ITEMS[i].id] = YigYik.ITEMS[i];
  }

  /**
   * Safe localStorage wrapper guarded by try/catch for private browsing,
   * iframe sandboxes (e.g. itch.io), and OBS Browser Sources.
   */
  var STORAGE_PREFIX = 'yigyik_';
  YigYik.Storage = {
    get: function (key, fallback) {
      try {
        var val = global.localStorage ? global.localStorage.getItem(STORAGE_PREFIX + key) : null;
        return val !== null ? val : fallback;
      } catch (err) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        if (global.localStorage) {
          global.localStorage.setItem(STORAGE_PREFIX + key, String(value));
          return true;
        }
      } catch (err) {
        return false;
      }
      return false;
    },
    remove: function (key) {
      try {
        if (global.localStorage) {
          global.localStorage.removeItem(STORAGE_PREFIX + key);
          return true;
        }
      } catch (err) {
        return false;
      }
      return false;
    },
    getJSON: function (key, fallback) {
      try {
        var raw = this.get(key, null);
        if (raw === null) return fallback;
        return JSON.parse(raw);
      } catch (err) {
        return fallback;
      }
    },
    setJSON: function (key, obj) {
      try {
        return this.set(key, JSON.stringify(obj));
      } catch (err) {
        return false;
      }
    }
  };

  /**
   * Deterministic seeded pseudo-random generator (mulberry32) for
   * daily challenges and ?seed=... links.
   */
  function hashSeedString(str) {
    var s = String(str || 'yigyik');
    var h = 2166136261 >>> 0;
    for (var idx = 0; idx < s.length; idx++) {
      h ^= s.charCodeAt(idx);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h || 1;
  }

  YigYik.RNG = {
    getTodaySeed: function () {
      var d = new Date();
      var y = d.getFullYear();
      var m = String(d.getMonth() + 1).padStart(2, '0');
      var day = String(d.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + day;
    },
    create: function (seedStr) {
      var a = hashSeedString(seedStr);
      function next() {
        a |= 0;
        a = (a + 0x6d2b79f5) | 0;
        var t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      }
      return {
        seed: String(seedStr || ''),
        next: next,
        int: function (min, max) {
          return Math.floor(next() * (max - min + 1)) + min;
        },
        pick: function (arr) {
          if (!arr || !arr.length) return null;
          return arr[Math.floor(next() * arr.length)];
        }
      };
    }
  };

  function sanitizeDifficulty(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s === 'easy' || s === 'kolay') return 'easy';
    if (s === 'hard' || s === 'zor') return 'hard';
    return 'medium';
  }

  function getDifficultyConfig(raw) {
    var id = sanitizeDifficulty(raw);
    return (YigYik.CONFIG.difficulties && YigYik.CONFIG.difficulties[id]) || {
      id: 'medium',
      label: 'Orta',
      summary: '3 can • Dengeli fizik • 2:30 süre',
      maxLives: YigYik.CONFIG.gameplay.maxLives,
      roundDurationSec: YigYik.CONFIG.gameplay.roundDurationSec,
      holdDurationSec: YigYik.CONFIG.gameplay.holdDurationSec,
      targetLineBaseY: YigYik.CONFIG.gameplay.targetLineBaseY,
      targetLineStepY: 18,
      gravity: YigYik.CONFIG.physics.gravity,
      swayMul: 1.0,
      swaySpeedMul: 1.0,
      weightTiltMul: 1.0,
      windStartRound: 2,
      windMul: 1.0,
      hazardStartRound: 3,
      hardPoolStartRound: 2,
      hardPoolBaseChance: 0.0,
      hardPoolStepChance: 0.14,
      hardPoolMaxChance: 0.45,
      scoreMul: 1.0
    };
  }

  YigYik.sanitizeDifficulty = sanitizeDifficulty;
  YigYik.getDifficultyConfig = getDifficultyConfig;
})(window);


(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var CONFIG = YigYik.CONFIG;
  var Art = YigYik.Art;
  var Audio = YigYik.Audio;
  var Storage = YigYik.Storage;
  var RNG = YigYik.RNG;

  var LOGICAL_W = CONFIG.physics.worldWidth; // 1280
  var LOGICAL_H = CONFIG.physics.worldHeight; // 720
  var FIXED_DT = 1000 / (CONFIG.physics.fixedStepHz || 60);

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  function GameController() {
    var canvas = document.getElementById('game-canvas');
    var stage = document.getElementById('game-stage');
    var ctx = canvas ? canvas.getContext('2d') : null;

    var params = new URLSearchParams(global.location.search || '');
    var isObsMode = params.get('obs') === '1';
    var urlPlatform = params.get('platform') ? YigYik.Chat.sanitizePlatform(params.get('platform')) : '';
    var urlTwitch = params.get('twitch') || '';
    var urlKick = params.get('kick') || '';
    var urlTiktok = params.get('tiktok') || '';
    var rawUrlChannel = params.get('channel') || '';
    if (!urlPlatform) {
      if (urlKick) urlPlatform = 'kick';
      else if (urlTiktok) urlPlatform = 'tiktok';
      else if (urlTwitch) urlPlatform = 'twitch';
    }
    var storedPlatform = YigYik.Chat.sanitizePlatform(Storage.get('platform', 'twitch'));
    var resolvedPlatform = urlPlatform || storedPlatform;
    var inheritStored = !urlPlatform || urlPlatform === storedPlatform;
    var urlChannel = YigYik.Chat.sanitizeChannel(
      urlKick || urlTiktok || urlTwitch || rawUrlChannel,
      resolvedPlatform
    );
    var urlBridge = YigYik.Chat.sanitizeBridgeUrl(params.get('bridge') || '');
    var urlSeed = (params.get('seed') || '').trim();
    var urlDiffRaw = (params.get('difficulty') || params.get('zorluk') || params.get('level') || '').trim();
    var storedDiff = YigYik.sanitizeDifficulty(Storage.get('difficulty', 'medium'));
    var resolvedDiff = urlDiffRaw ? YigYik.sanitizeDifficulty(urlDiffRaw) : storedDiff;

    var isTouchDevice =
      'ontouchstart' in global ||
      (global.navigator && global.navigator.maxTouchPoints > 0) ||
      (global.matchMedia && global.matchMedia('(pointer: coarse)').matches);

    var CHAT_PLATFORMS = ['twitch', 'kick', 'tiktok'];

    function chatChannelKey(plat) {
      return 'chat_' + YigYik.Chat.sanitizePlatform(plat) + '_channel';
    }

    function chatBridgeKey(plat) {
      return 'chat_' + YigYik.Chat.sanitizePlatform(plat) + '_bridgeUrl';
    }

    function sanitizeChannelOrBridge(raw, plat) {
      var trimmed = String(raw || '').trim();
      if (!trimmed) return '';
      return (
        YigYik.Chat.sanitizeBridgeUrl(trimmed) ||
        YigYik.Chat.sanitizeChannel(trimmed, plat)
      );
    }

    function migrateLegacyChatStorage(defaultPlat) {
      if (Storage.get('chatProfilesMigrated', '') === '1') return;
      var oldCh = String(Storage.get('channel', '') || '').trim();
      var oldBr = String(Storage.get('bridgeUrl', '') || '').trim();
      var p = YigYik.Chat.sanitizePlatform(defaultPlat);

      if (oldCh) {
        var cleanOldCh = sanitizeChannelOrBridge(oldCh, p);
        if (cleanOldCh && !Storage.get(chatChannelKey(p), '')) {
          Storage.set(chatChannelKey(p), cleanOldCh);
        }
      }
      if (oldBr) {
        var cleanOldBr = YigYik.Chat.sanitizeBridgeUrl(oldBr);
        if (cleanOldBr) {
          if (/:21213\b/.test(cleanOldBr)) {
            if (!Storage.get(chatBridgeKey('tiktok'), '')) {
              Storage.set(chatBridgeKey('tiktok'), cleanOldBr);
            }
          } else if (p === 'kick' || p === 'tiktok') {
            if (!Storage.get(chatBridgeKey(p), '')) {
              Storage.set(chatBridgeKey(p), cleanOldBr);
            }
          }
        }
      }
      Storage.remove('channel');
      Storage.remove('bridgeUrl');
      Storage.set('chatProfilesMigrated', '1');
    }

    function loadChatProfiles(defaultPlat) {
      migrateLegacyChatStorage(defaultPlat);
      var out = {};
      for (var i = 0; i < CHAT_PLATFORMS.length; i++) {
        var p = CHAT_PLATFORMS[i];
        var ch = sanitizeChannelOrBridge(Storage.get(chatChannelKey(p), ''), p);
        var br = p === 'twitch' ? '' : YigYik.Chat.sanitizeBridgeUrl(Storage.get(chatBridgeKey(p), ''));
        out[p] = { channel: ch, bridgeUrl: br };
      }
      return out;
    }

    var chatProfiles = loadChatProfiles(storedPlatform);
    var hasUrlChatOverride = !!(urlChannel || urlBridge);
    var activeProfile = chatProfiles[resolvedPlatform] || { channel: '', bridgeUrl: '' };

    var settings = {
      sound: Audio.isEnabled(),
      streamerMode: isObsMode || Storage.get('streamerMode', '0') === '1',
      lowFx: Storage.get('lowFx', '0') === '1',
      showHitboxes: false,
      touchMode: Storage.get('touchMode', 'auto'),
      difficulty: resolvedDiff,
      platform: resolvedPlatform,
      chatProfiles: chatProfiles,
      channel: hasUrlChatOverride ? urlChannel : activeProfile.channel,
      bridgeUrl:
        resolvedPlatform === 'twitch'
          ? ''
          : hasUrlChatOverride
            ? urlBridge
            : activeProfile.bridgeUrl
    };

    function savePlatformProfile(plat, channelVal, bridgeVal) {
      var p = YigYik.Chat.sanitizePlatform(plat);
      var ch = sanitizeChannelOrBridge(channelVal, p);
      var br = p === 'twitch' ? '' : YigYik.Chat.sanitizeBridgeUrl(bridgeVal || '');
      settings.chatProfiles[p] = { channel: ch, bridgeUrl: br };
      if (ch) Storage.set(chatChannelKey(p), ch);
      else Storage.remove(chatChannelKey(p));
      if (p !== 'twitch' && br) Storage.set(chatBridgeKey(p), br);
      else Storage.remove(chatBridgeKey(p));
      if (p === settings.platform) {
        settings.channel = ch;
        settings.bridgeUrl = br;
      }
    }

    function clearPlatformProfile(plat) {
      var p = YigYik.Chat.sanitizePlatform(plat);
      settings.chatProfiles[p] = { channel: '', bridgeUrl: '' };
      Storage.remove(chatChannelKey(p));
      Storage.remove(chatBridgeKey(p));
      Storage.remove('channel');
      Storage.remove('bridgeUrl');
      if (p === settings.platform) {
        settings.channel = '';
        settings.bridgeUrl = '';
      }
    }

    var activeDiff = YigYik.getDifficultyConfig(settings.difficulty);
    var gameState = 'menu'; // 'menu' | 'playing' | 'paused' | 'roundWin' | 'gameOver'
    var playMode = 'normal'; // 'normal' | 'daily' | 'chat' | 'seeded'
    var activeSeed = '';
    var activeRng = null;

    var round = 1;
    var score = 0;
    var lives = activeDiff.maxLives;
    var roundTimeLeft = activeDiff.roundDurationSec;
    var holdTimer = 0;
    var lastHoldBeepSec = 0;
    var celebrationTimer = 0;
    var totalElapsed = 0;

    var bestScore = Number(Storage.get('bestScore', '0')) || 0;
    var todaySeed = RNG.getTodaySeed();
    var dailyBest = Number(Storage.get('dailyBest_' + todaySeed, '0')) || 0;

    var dropperX = LOGICAL_W * 0.5;
    var dropperAngle = 0;
    var dropCooldown = 0;
    var currentQueueEntry = null;
    var nextQueueEntry = null;
    var chatQueue = [];

    // Difficulty & Sabotage modifiers
    var windTimer = 0;
    var windForce = 0;
    var sabotageWindTimer = 0;
    var sabotageWindForce = 0;
    var sabotageQuakeTimer = 0;
    var sabotageIceTimer = 0;
    var sabotageBounceTimer = 0;
    var sabotageSpaceTimer = 0;
    var sabotageInvertTimer = 0;
    var sabotageShieldTimer = 0;
    var heavySabotageQueue = [];
    var giantSabotageQueue = [];

    function resetSabotageState() {
      windTimer = 0;
      windForce = 0;
      sabotageWindTimer = 0;
      sabotageWindForce = 0;
      sabotageQuakeTimer = 0;
      sabotageIceTimer = 0;
      sabotageBounceTimer = 0;
      sabotageSpaceTimer = 0;
      sabotageInvertTimer = 0;
      sabotageShieldTimer = 0;
      heavySabotageQueue = [];
      giantSabotageQueue = [];
    }

    // Input flags
    var keys = Object.create(null);
    var touchState = { left: false, right: false, rotDir: 0 };
    var pointer = {
      down: false,
      startX: 0,
      startY: 0,
      moved: false,
      lookX: 0,
      lookY: 0.2
    };

    var ignoreRotatePrompt = false;
    var pausedByPortrait = false;
    var pausedByGuide = false;
    var currentScale = 1;
    var currentDpr = 1;

    // Particles & "ÇÖKTÜ!" pop
    var particles = [];
    var coktuTimer = 0;
    var replayFrames = [];
    var replayIndex = 0;
    var replaySpeedAccum = 0;
    var obsAutoRestartTimer = 0;

    // FPS monitoring for Low-FX auto-suggestion
    var fpsAccumFrames = 0;
    var fpsAccumMs = 0;
    var lowFpsWindows = 0;
    var lowFxSuggested = false;

    var physics = null;
    var chat = null;
    var ui = null;

    function getBestForMode() {
      if (playMode === 'daily') return dailyBest;
      return bestScore;
    }

    function saveBestIfNeeded() {
      var isNew = false;
      if (score > bestScore) {
        bestScore = score;
        Storage.set('bestScore', bestScore);
        isNew = true;
      }
      if (playMode === 'daily' && score > dailyBest) {
        dailyBest = score;
        Storage.set('dailyBest_' + todaySeed, dailyBest);
        isNew = true;
      }
      return isNew;
    }

    function isSlipperyNow() {
      return round >= activeDiff.hazardStartRound && Math.sin(totalElapsed * 0.25) > 0.65;
    }

    function getTargetLineY() {
      return Math.max(
        CONFIG.gameplay.targetLineMinY,
        activeDiff.targetLineBaseY - (round - 1) * activeDiff.targetLineStepY
      );
    }

    function pickItemForRound() {
      var list = YigYik.ITEMS;
      var pool = list;
      if (round >= activeDiff.hardPoolStartRound) {
        var extraStep = activeDiff.hardPoolBaseChance > 0 ? 0 : 1;
        var chance = Math.min(
          activeDiff.hardPoolMaxChance,
          activeDiff.hardPoolBaseChance + (round - activeDiff.hardPoolStartRound + extraStep) * activeDiff.hardPoolStepChance
        );
        if (activeRng.next() < chance) {
          pool = list.filter(function (it) {
            return it.physics.density >= 0.0022 || it.id === 'chair' || it.id === 'cactus' || it.id === 'banana';
          });
        }
      }
      var picked = activeRng.pick(pool) || list[0];
      return { item: picked, viewerName: '', viewerPlatform: '', isHeavySabotage: false, scale: 1 };
    }

    function pullNextQueueEntry() {
      if (heavySabotageQueue.length > 0) {
        return heavySabotageQueue.shift();
      }
      if (giantSabotageQueue.length > 0) {
        return giantSabotageQueue.shift();
      }
      if (playMode === 'chat' && chatQueue.length > 0) {
        return chatQueue.shift();
      }
      return pickItemForRound();
    }

    function advanceItemQueue() {
      if (!nextQueueEntry) {
        nextQueueEntry = pullNextQueueEntry();
      }
      currentQueueEntry = nextQueueEntry;
      nextQueueEntry = pullNextQueueEntry();
      dropperAngle = 0;
    }

    function isFullscreenSupported() {
      var el = document.documentElement;
      return !!(
        el &&
        (el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen) &&
        (document.fullscreenEnabled !== false)
      );
    }

    function toggleFullscreen() {
      if (!isFullscreenSupported()) return;
      var doc = document;
      var fsEl = doc.fullscreenElement || doc.webkitFullscreenElement;
      try {
        if (!fsEl) {
          var target = doc.documentElement;
          if (target.requestFullscreen) target.requestFullscreen();
          else if (target.webkitRequestFullscreen) target.webkitRequestFullscreen();
        } else {
          if (doc.exitFullscreen) doc.exitFullscreen();
          else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        }
      } catch (err) {
        // Ignore fullscreen rejection
      }
    }

    function updateTouchVisibility() {
      var show = false;
      if (!isObsMode && gameState === 'playing') {
        if (settings.touchMode === 'on') show = true;
        else if (settings.touchMode === 'off') show = false;
        else show = isTouchDevice;
      }
      ui.setTouchVisible(show);
    }

    function resizeViewport() {
      if (!stage || !canvas) return;
      var vw = Math.max(320, global.innerWidth || 1280);
      var vh = Math.max(240, global.innerHeight || 720);

      currentScale = Math.min(vw / LOGICAL_W, vh / LOGICAL_H);
      var stageW = Math.floor(LOGICAL_W * currentScale);
      var stageH = Math.floor(LOGICAL_H * currentScale);

      stage.style.width = stageW + 'px';
      stage.style.height = stageH + 'px';

      currentDpr = Math.min(global.devicePixelRatio || 1, CONFIG.physics.maxDpr || 2);
      var bufW = Math.round(LOGICAL_W * currentDpr);
      var bufH = Math.round(LOGICAL_H * currentDpr);

      if (canvas.width !== bufW || canvas.height !== bufH) {
        canvas.width = bufW;
        canvas.height = bufH;
      }

      // Portrait check on mobile/narrow screens
      var isPortrait = vh > vw && (isTouchDevice || vw < 640);
      var showRotate = !isObsMode && isPortrait && !ignoreRotatePrompt;
      ui.setRotateVisible(showRotate);

      if (showRotate && gameState === 'playing') {
        gameState = 'paused';
        pausedByPortrait = true;
        ui.showScreen('pause');
      } else if (!showRotate && pausedByPortrait && gameState === 'paused') {
        pausedByPortrait = false;
        gameState = 'playing';
        ui.showScreen('playing');
      }

      updateTouchVisibility();
    }

    function spawnBurstParticles(x, y, count, kindList, speedScale) {
      if (settings.lowFx) {
        count = Math.max(2, Math.floor(count * 0.35));
      }
      for (var i = 0; i < count; i++) {
        var ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        var spd = (55 + Math.random() * 95) * (speedScale || 1);
        particles.push({
          kind: kindList[i % kindList.length],
          x: x,
          y: y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          gravity: 140,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 6,
          scale: 0.42 + Math.random() * 0.35,
          life: 0,
          maxLife: 0.7 + Math.random() * 0.45
        });
      }
    }

    function spawnConfettiRain(count) {
      if (settings.lowFx) {
        count = Math.max(6, Math.floor(count * 0.35));
      }
      var keysArr = ['fx_confetti_yellow', 'fx_confetti_pink', 'fx_confetti_teal', 'fx_confetti_green'];
      for (var i = 0; i < count; i++) {
        particles.push({
          kind: keysArr[i % keysArr.length],
          x: 120 + Math.random() * (LOGICAL_W - 240),
          y: -15 - Math.random() * 80,
          vx: (Math.random() - 0.5) * 140,
          vy: 140 + Math.random() * 140,
          gravity: 110,
          rot: Math.random() * Math.PI * 2,
          vr: (Math.random() - 0.5) * 9,
          scale: 0.8 + Math.random() * 0.45,
          life: 0,
          maxLife: 2.1 + Math.random() * 0.7
        });
      }
    }

    function setupPhysics() {
      physics = YigYik.Physics.createEngineController({
        onImpact: function (entry, impactSpeed, cx, cy) {
          Audio.playImpact(impactSpeed, entry.item.id);
          if (impactSpeed > 5.5) {
            spawnBurstParticles(cx, cy, 7, ['fx_starburst', 'fx_dust'], 1.15);
          } else if (impactSpeed > 2.2) {
            spawnBurstParticles(cx, cy, 4, ['fx_dust'], 0.85);
          }
        },
        onItemLost: function (entry) {
          if (gameState !== 'playing') return;
          lives = Math.max(0, lives - 1);
          ui.updateLives(lives, activeDiff.maxLives);
          Audio.playLifeLost();

          if (lives <= 0) {
            triggerGameOver(activeDiff.maxLives + ' can bitti! Kule çöktü.');
          } else {
            ui.showToast(entry.item.name + ' düştü! Kalan can: ' + lives, 'danger');
          }
        }
      });
    }

    function startSession(mode, options) {
      var opts = options || {};
      playMode = mode;

      var diffId = YigYik.sanitizeDifficulty(opts.difficulty || settings.difficulty);
      settings.difficulty = diffId;
      activeDiff = YigYik.getDifficultyConfig(diffId);
      if (ui && ui.setSelectedDifficulty) ui.setSelectedDifficulty(diffId);

      if (mode === 'daily') {
        activeSeed = todaySeed;
      } else if (mode === 'seeded') {
        activeSeed = opts.seed || todaySeed;
      } else {
        activeSeed = String(Date.now());
      }
      activeRng = RNG.create(activeSeed);

      round = 1;
      score = 0;
      lives = activeDiff.maxLives;
      roundTimeLeft = activeDiff.roundDurationSec;
      holdTimer = 0;
      lastHoldBeepSec = 0;
      celebrationTimer = 0;
      dropperX = LOGICAL_W * 0.5;
      dropCooldown = 0.25;
      windTimer = 0;
      windForce = 0;
      resetSabotageState();
      if (chat && chat.resetEventVote) {
        chat.resetEventVote();
      }
      chatQueue = [];
      particles = [];
      replayFrames = [];
      coktuTimer = 0;
      obsAutoRestartTimer = 0;

      physics.reset(false);
      physics.setGravity(activeDiff.gravity);
      ui.updateLives(lives, activeDiff.maxLives);

      if (mode === 'chat' && (opts.channel || opts.bridgeUrl)) {
        var plat = YigYik.Chat.sanitizePlatform(opts.platform || settings.platform);
        var rawTarget = String(opts.channel || '').trim();
        var directWs = YigYik.Chat.sanitizeBridgeUrl(rawTarget);
        var clean = directWs ? '' : YigYik.Chat.sanitizeChannel(rawTarget, plat);
        var explicitBridge =
          opts.bridgeUrl !== undefined ? opts.bridgeUrl : settings.bridgeUrl;
        var bridge = YigYik.Chat.sanitizeBridgeUrl(explicitBridge) || directWs;
        if (clean || ((plat === 'kick' || plat === 'tiktok') && bridge)) {
          var savedBridge = plat === 'twitch' ? '' : bridge;
          settings.platform = plat;
          Storage.set('platform', plat);
          savePlatformProfile(plat, clean, savedBridge);
          ui.setSelectedPlatform(plat);
          ui.setChatInputs(clean, savedBridge);
          chat.connect({ platform: plat, channel: clean, bridgeUrl: savedBridge }, activeRng);
          var platName = plat === 'kick' ? 'Kick' : plat === 'tiktok' ? 'TikTok' : 'Twitch';
          ui.showToast(platName + ' (' + (clean || 'Köprü') + ') sohbetine bağlanılıyor...', 'info');
        }
      } else if (mode !== 'chat' && chat.isActive()) {
        chat.disconnect();
      }

      nextQueueEntry = null;
      advanceItemQueue();
      gameState = 'playing';
      ui.showScreen('playing');
      ui.setSettingsOpen(false);
      updateTouchVisibility();
      syncHudDisplay();
    }

    function startNextRound() {
      round += 1;
      roundTimeLeft = activeDiff.roundDurationSec;
      holdTimer = 0;
      lastHoldBeepSec = 0;
      celebrationTimer = 0;
      dropperX = LOGICAL_W * 0.5;
      dropCooldown = 0.25;
      resetSabotageState();
      physics.reset(true);
      physics.setGravity(activeDiff.gravity);
      advanceItemQueue();
      gameState = 'playing';
      ui.showToast('TUR ' + round + ' BAŞLADI! Zorluk arttı!', 'info');
      syncHudDisplay();
    }

    function triggerGameOver(reasonText) {
      gameState = 'gameOver';
      Audio.playCollapse();
      coktuTimer = 2.4;
      spawnBurstParticles(LOGICAL_W * 0.5, CONFIG.physics.platformPivotY - 80, 14, ['fx_dust', 'fx_starburst'], 1.45);

      var isNew = saveBestIfNeeded();
      ui.updateMenuStats(bestScore, dailyBest, todaySeed);

      replayIndex = 0;
      replaySpeedAccum = 0;
      obsAutoRestartTimer = 6.5;

      ui.showEndOverlay({
        title: 'KULE ÇÖKTÜ!',
        subtitle: reasonText || 'Tekrar deneyip yeni rekor kır!',
        score: score,
        round: round,
        bestScore: getBestForMode(),
        difficultyLabel: activeDiff.label,
        isNewRecord: isNew,
        replayActive: replayFrames.length > 10
      });
      updateTouchVisibility();
    }

    function triggerRoundWin() {
      gameState = 'roundWin';
      celebrationTimer = 2.4;
      Audio.playWin();
      var baseBonus = 500 + round * 250 + Math.round(roundTimeLeft * 4);
      var bonus = Math.round(baseBonus * activeDiff.scoreMul);
      score += bonus;
      saveBestIfNeeded();
      spawnConfettiRain(36);
      ui.showToast('TUR ' + round + ' KAZANILDI! +' + bonus + ' puan', 'win');
      syncHudDisplay();
    }

    function dropCurrentItem() {
      if (gameState !== 'playing' || dropCooldown > 0 || !currentQueueEntry) return;
      Audio.unlock();
      Audio.playDrop();

      var slipperyRound = isSlipperyNow();
      var itemScale = currentQueueEntry.scale || 1;
      physics.spawnItem(currentQueueEntry.item, dropperX, CONFIG.physics.dropY, dropperAngle, {
        viewerName: currentQueueEntry.viewerName,
        viewerPlatform: currentQueueEntry.viewerPlatform || '',
        isHeavySabotage: currentQueueEntry.isHeavySabotage,
        slippery: slipperyRound,
        scale: itemScale
      });

      var isSpecialDrop = !!(currentQueueEntry.isHeavySabotage || itemScale > 1.05);
      var dropBase = 25 + (isSpecialDrop ? 35 : 0);
      score += Math.round(dropBase * activeDiff.scoreMul);
      dropCooldown = 0.42;
      advanceItemQueue();
      syncHudDisplay();
    }

    function syncHudDisplay() {
      var windVal = sabotageWindTimer > 0 ? sabotageWindForce : windForce;
      var windLabel = '';
      if (Math.abs(windVal) > 0.2) {
        windLabel = windVal > 0 ? 'Sağ Rüzgâr >>' : '<< Sol Rüzgâr';
      }
      var seedLabel = '';
      if (playMode === 'daily') seedLabel = 'Günlük: ' + activeSeed;
      else if (playMode === 'seeded') seedLabel = 'Seed: ' + activeSeed;

      ui.updateHud({
        round: round,
        difficultyId: activeDiff.id,
        difficultyLabel: activeDiff.label,
        score: score,
        bestScore: getBestForMode(),
        timeLeft: roundTimeLeft,
        seedLabel: seedLabel,
        nextItem: nextQueueEntry ? nextQueueEntry.item : null,
        windLabel: windLabel,
        slippery: isSlipperyNow(),
        quakeActive: sabotageQuakeTimer > 0,
        quakeTime: sabotageQuakeTimer,
        iceActive: sabotageIceTimer > 0,
        iceTime: sabotageIceTimer,
        bouncyActive: sabotageBounceTimer > 0,
        bouncyTime: sabotageBounceTimer,
        spaceActive: sabotageSpaceTimer > 0,
        spaceTime: sabotageSpaceTimer,
        invertActive: sabotageInvertTimer > 0,
        invertTime: sabotageInvertTimer,
        shieldActive: sabotageShieldTimer > 0,
        shieldTime: sabotageShieldTimer,
        heavyQueued: heavySabotageQueue.length > 0,
        giantQueued: giantSabotageQueue.length > 0
      });

      var showVote = playMode === 'chat' || chat.isActive();
      ui.updateVotePanel(showVote, showVote ? chat.getPollSnapshot() : null);
    }

    function recordReplaySnapshot(targetLineY, sunsetProgress) {
      var list = physics.getItems();
      var snapItems = [];
      for (var i = 0; i < list.length; i++) {
        var entry = list[i];
        snapItems.push({
          item: entry.item,
          x: entry.body.position.x,
          y: entry.body.position.y,
          angle: entry.body.angle,
          scale: entry.scale || 1,
          offsetX: entry.spriteOffsetX,
          offsetY: entry.spriteOffsetY,
          viewerName: entry.viewerName,
          viewerPlatform: entry.viewerPlatform || '',
          mood: computeEntryMood(entry)
        });
      }

      replayFrames.push({
        platformX: physics.platform.position.x,
        platformAngle: physics.platform.angle,
        targetLineY: targetLineY,
        sunsetProgress: sunsetProgress,
        items: snapItems
      });

      var maxFrames = Math.round(CONFIG.gameplay.replayDurationSec * (CONFIG.physics.fixedStepHz || 60));
      if (replayFrames.length > maxFrames) {
        replayFrames.shift();
      }
    }

    function computeEntryMood(entry) {
      if (gameState === 'roundWin' || holdTimer > 0.35) return 'happy';
      if (gameState === 'gameOver') return 'dizzy';
      var now = performance.now();
      if (entry.dizzyUntil && now < entry.dizzyUntil) return 'dizzy';
      var vy = entry.body.velocity.y;
      var dx = Math.abs(entry.body.position.x - CONFIG.physics.platformPivotX);
      if (vy > 3.2 || (dx > 185 && vy > 1.1)) return 'falling';
      return 'normal';
    }

    function fixedUpdate(fixedDtMs) {
      var dtSec = fixedDtMs / 1000;
      totalElapsed += dtSec;

      // Particles update even during roundWin / gameOver
      for (var p = particles.length - 1; p >= 0; p--) {
        var pt = particles[p];
        pt.life += dtSec;
        if (pt.life >= pt.maxLife) {
          particles.splice(p, 1);
          continue;
        }
        pt.x += pt.vx * dtSec;
        pt.y += pt.vy * dtSec;
        pt.vy += (pt.gravity || 0) * dtSec;
        pt.rot += pt.vr * dtSec;
      }

      if (coktuTimer > 0) {
        coktuTimer = Math.max(0, coktuTimer - dtSec);
      }

      if (gameState === 'roundWin') {
        physics.step(fixedDtMs, {
          gravity: activeDiff.gravity,
          swayMul: 0.4,
          swaySpeedMul: 0.6,
          shieldActive: true
        });
        celebrationTimer -= dtSec;
        if (celebrationTimer <= 0) {
          startNextRound();
        }
        return;
      }

      if (gameState === 'gameOver') {
        if (replayFrames.length > 1) {
          replaySpeedAccum += 0.35;
          if (replaySpeedAccum >= 1) {
            replaySpeedAccum -= 1;
            replayIndex = (replayIndex + 1) % replayFrames.length;
          }
        }
        if (isObsMode) {
          obsAutoRestartTimer -= dtSec;
          if (obsAutoRestartTimer <= 0) {
            startSession(playMode, {
              platform: settings.platform,
              channel: settings.channel,
              bridgeUrl: settings.bridgeUrl,
              seed: activeSeed,
              difficulty: settings.difficulty
            });
          }
        }
        return;
      }

      if (gameState !== 'playing') return;

      // Dropper controls (inverted during !ters)
      if (dropCooldown > 0) dropCooldown = Math.max(0, dropCooldown - dtSec);

      var invertMul = sabotageInvertTimer > 0 ? -1 : 1;
      var moveDir = 0;
      if (keys.ArrowLeft || keys.KeyA || touchState.left) moveDir -= 1;
      if (keys.ArrowRight || keys.KeyD || touchState.right) moveDir += 1;
      moveDir *= invertMul;
      dropperX = clamp(dropperX + moveDir * CONFIG.gameplay.spawnMoveSpeed * dtSec, 220, LOGICAL_W - 220);

      var rotDir = 0;
      if (keys.KeyQ || keys.ArrowUp) rotDir -= 1;
      if (keys.KeyE || keys.KeyW) rotDir += 1;
      rotDir += touchState.rotDir;
      rotDir *= invertMul;
      if (rotDir !== 0) {
        dropperAngle += rotDir * 2.1 * dtSec;
      }

      // Round timer & environmental difficulty
      roundTimeLeft -= dtSec;
      if (roundTimeLeft <= 0) {
        roundTimeLeft = 0;
        triggerGameOver('Süre doldu!');
        return;
      }

      // Wind gusts starting from activeDiff.windStartRound
      if (round >= activeDiff.windStartRound) {
        windTimer += dtSec;
        var gustCycle = Math.sin(windTimer * 0.42);
        var gustAmp = (round - activeDiff.windStartRound + 1) * 0.95 * activeDiff.windMul;
        windForce = gustCycle > 0.45 ? gustAmp : gustCycle < -0.45 ? -gustAmp : 0;
      } else {
        windForce = 0;
      }

      // Sabotage & support timers
      if (sabotageWindTimer > 0) sabotageWindTimer = Math.max(0, sabotageWindTimer - dtSec);
      if (sabotageQuakeTimer > 0) {
        sabotageQuakeTimer = Math.max(0, sabotageQuakeTimer - dtSec);
        if (!settings.lowFx && Math.random() < 0.18) {
          spawnBurstParticles(
            CONFIG.physics.platformPivotX + (Math.random() - 0.5) * 240,
            CONFIG.physics.platformPivotY + 8,
            2,
            ['fx_dust'],
            0.55
          );
        }
      }
      if (sabotageIceTimer > 0) sabotageIceTimer = Math.max(0, sabotageIceTimer - dtSec);
      if (sabotageBounceTimer > 0) sabotageBounceTimer = Math.max(0, sabotageBounceTimer - dtSec);
      if (sabotageSpaceTimer > 0) sabotageSpaceTimer = Math.max(0, sabotageSpaceTimer - dtSec);
      if (sabotageInvertTimer > 0) sabotageInvertTimer = Math.max(0, sabotageInvertTimer - dtSec);
      if (sabotageShieldTimer > 0) sabotageShieldTimer = Math.max(0, sabotageShieldTimer - dtSec);

      var activeWind = sabotageWindTimer > 0 ? sabotageWindForce : windForce;
      var roundQuake = round >= activeDiff.hazardStartRound && Math.sin(totalElapsed * 0.55) > 0.92 ? 0.018 : 0;
      var activeQuake = sabotageQuakeTimer > 0 ? 0.042 : roundQuake;
      var slipperyRound = isSlipperyNow();
      var shieldMul = sabotageShieldTimer > 0 ? 0.15 : 1.0;

      physics.step(fixedDtMs, {
        gravity: activeDiff.gravity * (sabotageSpaceTimer > 0 ? 0.36 : 1.0),
        swayMul: activeDiff.swayMul * (1 + (round - 1) * 0.24) * shieldMul,
        swaySpeedMul: activeDiff.swaySpeedMul * (1 + (round - 1) * 0.12),
        weightTiltMul: activeDiff.weightTiltMul * (sabotageShieldTimer > 0 ? 0.25 : 1.0),
        windForce: activeWind,
        quakeAmp: activeQuake,
        slippery: slipperyRound,
        iceActive: sabotageIceTimer > 0,
        bouncyActive: sabotageBounceTimer > 0,
        shieldActive: sabotageShieldTimer > 0
      });

      // Target hold check (stable above target line)
      var holdTargetSec = activeDiff.holdDurationSec;
      var targetY = getTargetLineY();
      var stats = physics.getTowerStats(targetY);
      if (stats.reachingTarget) {
        holdTimer += dtSec;
        var secStep = Math.floor(holdTimer);
        if (secStep >= 1 && secStep <= Math.ceil(holdTargetSec) && secStep > lastHoldBeepSec) {
          lastHoldBeepSec = secStep;
          Audio.playHoldTick(secStep);
        }
        if (holdTimer >= holdTargetSec) {
          triggerRoundWin();
          return;
        }
      } else {
        holdTimer = Math.max(0, holdTimer - dtSec * 1.4);
        if (holdTimer < 0.8) lastHoldBeepSec = 0;
      }

      // Chat polling & cooldowns
      if (playMode === 'chat' || chat.isActive()) {
        chat.tick(dtSec);
      }

      // Record replay frame
      var sunsetProg = clamp(1 - roundTimeLeft / activeDiff.roundDurationSec + (round - 1) * 0.12, 0, 1);
      recordReplaySnapshot(targetY, sunsetProg);
    }

    function drawDropperBadge(text, bx, by, bgColor, fgColor) {
      ctx.save();
      ctx.font = '900 12px "Trebuchet MS", sans-serif';
      var padX = 8;
      var w = Math.ceil(ctx.measureText(text).width) + padX * 2;
      var h = 21;
      var rx = clamp(bx - w * 0.5, 16, LOGICAL_W - w - 16);
      var ry = clamp(by - h * 0.5, 58, LOGICAL_H - h - 16);
      ctx.fillStyle = bgColor;
      ctx.strokeStyle = CONFIG.palette.ink;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(rx, ry, w, h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = fgColor;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, rx + w * 0.5, ry + h * 0.5 + 0.5);
      ctx.restore();
    }

    function renderScene() {
      if (!ctx) return;

      ctx.setTransform(currentDpr, 0, 0, currentDpr, 0, 0);
      var t = totalElapsed;

      if (isObsMode) {
        // Genuine transparent background for OBS Browser Source
        ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);
      }

      // Replay rendering vs live rendering
      var isReplay = gameState === 'gameOver' && replayFrames.length > 1;
      var frame = isReplay ? replayFrames[replayIndex] : null;

      ctx.save();
      if (gameState === 'playing' && sabotageQuakeTimer > 0 && !settings.lowFx && !isReplay) {
        var quakeMag = Math.min(5, sabotageQuakeTimer * 1.4);
        ctx.translate(Math.sin(t * 58) * quakeMag, Math.cos(t * 47) * quakeMag * 0.7);
      }

      var sunsetProgress = frame
        ? frame.sunsetProgress
        : clamp(1 - roundTimeLeft / activeDiff.roundDurationSec + (round - 1) * 0.12, 0, 1);

      if (!isObsMode) {
        Art.drawBackground(ctx, LOGICAL_W, LOGICAL_H, sunsetProgress, t, { lowFx: settings.lowFx });
      }

      if (gameState === 'playing' && sabotageSpaceTimer > 0) {
        var starCount = settings.lowFx ? 4 : 10;
        ctx.save();
        for (var st = 0; st < starCount; st++) {
          var sx = 120 + ((st * 119 + t * 28 * (st % 2 === 0 ? 1 : -0.7)) % (LOGICAL_W - 240));
          if (sx < 120) sx += LOGICAL_W - 240;
          var sy = 105 + ((st * 67 + Math.sin(t * 2 + st) * 18) % 340);
          var pulseR = 2.6 + Math.sin(t * 5 + st * 1.3) * 1.1;
          ctx.fillStyle = st % 2 === 0 ? '#FFE68A' : '#FFF8E7';
          ctx.strokeStyle = CONFIG.palette.ink;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(1.5, pulseR), 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();
        }
        ctx.restore();
      }

      var targetY = frame ? frame.targetLineY : getTargetLineY();
      if (gameState !== 'menu') {
        var holdProg = gameState === 'roundWin' ? 1 : clamp(holdTimer / activeDiff.holdDurationSec, 0, 1);
        Art.drawTargetLine(ctx, targetY, LOGICAL_W, holdProg, t);
      }

      // Draw swaying platform base + plank + active platform effect overlays
      var baseImg = Art.images.platform_base;
      var plankImg = Art.images.platform_plank;
      var platX = frame ? frame.platformX : physics.platform.position.x;
      var platAngle = frame ? frame.platformAngle : physics.platform.angle;

      if (baseImg) {
        ctx.drawImage(baseImg, CONFIG.physics.platformPivotX - 70, CONFIG.physics.platformPivotY - 4, 140, 96);
      }
      if (plankImg) {
        ctx.save();
        ctx.translate(platX, CONFIG.physics.platformPivotY);
        ctx.rotate(platAngle);
        ctx.drawImage(plankImg, -170, -18, 340, 44);

        if (gameState === 'playing' && sabotageShieldTimer > 0) {
          ctx.save();
          ctx.strokeStyle = '#0EAD69';
          ctx.lineWidth = 7;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-176, 30);
          ctx.quadraticCurveTo(0, 46, 176, 30);
          ctx.stroke();
          ctx.strokeStyle = '#7CEAD0';
          ctx.lineWidth = 3;
          ctx.stroke();
          ctx.restore();
        }

        if (gameState === 'playing' && sabotageBounceTimer > 0) {
          var bPulse = 0.72 + 0.28 * Math.sin(t * 14);
          ctx.save();
          ctx.fillStyle = 'rgba(255, 210, 63, ' + bPulse.toFixed(2) + ')';
          ctx.strokeStyle = CONFIG.palette.ink;
          ctx.lineWidth = 2.5;
          ctx.fillRect(-164, -22, 328, 8);
          ctx.strokeRect(-164, -22, 328, 8);
          ctx.restore();
        }

        if (gameState === 'playing' && sabotageIceTimer > 0) {
          ctx.save();
          ctx.fillStyle = 'rgba(199, 238, 255, 0.86)';
          ctx.strokeStyle = '#4EA8DE';
          ctx.lineWidth = 2.5;
          ctx.fillRect(-166, -21, 332, 11);
          ctx.strokeRect(-166, -21, 332, 11);
          if (!settings.lowFx) {
            ctx.fillStyle = '#FFF8E7';
            for (var ic = -130; ic <= 130; ic += 65) {
              ctx.beginPath();
              ctx.arc(ic + Math.sin(t * 4 + ic) * 4, -24, 3, 0, Math.PI * 2);
              ctx.fill();
            }
          }
          ctx.restore();
        }

        ctx.restore();
      }

      // Wind visual streaks when wind is active
      var activeWind = sabotageWindTimer > 0 ? sabotageWindForce : windForce;
      if (gameState === 'playing' && Math.abs(activeWind) > 0.2 && !settings.lowFx) {
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 248, 231, 0.55)';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        var dir = activeWind > 0 ? 1 : -1;
        for (var w = 0; w < 6; w++) {
          var wx = ((t * 420 * dir + w * 230) % (LOGICAL_W + 120) + LOGICAL_W + 120) % (LOGICAL_W + 120) - 60;
          var wy = 160 + w * 72;
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 55 * dir, wy);
          ctx.stroke();
        }
        ctx.restore();
      }

      var blink = (t % 4.4) > 4.26;
      var eyeLookOpts = {
        time: t,
        lookX: pointer.lookX,
        lookY: pointer.lookY,
        blink: blink
      };

      // Draw stacked / falling items
      if (frame) {
        for (var r = 0; r < frame.items.length; r++) {
          var ri = frame.items[r];
          var rScale = ri.scale || 1;
          Art.drawItemSprite(ctx, ri.item, ri.x, ri.y, ri.angle, ri.mood, eyeLookOpts, ri.offsetX, ri.offsetY, rScale);
          if (ri.viewerName) {
            Art.drawViewerTag(ctx, ri.x, ri.y - ri.item.height * rScale * 0.48, ri.viewerName, {
              platform: ri.viewerPlatform || settings.platform,
              streamerMode: settings.streamerMode,
              lowFx: settings.lowFx
            });
          }
        }
      } else {
        var activeItems = physics.getItems();
        for (var i = 0; i < activeItems.length; i++) {
          var entry = activeItems[i];
          var b = entry.body;
          var eScale = entry.scale || 1;
          var mood = computeEntryMood(entry);
          Art.drawItemSprite(
            ctx,
            entry.item,
            b.position.x,
            b.position.y,
            b.angle,
            mood,
            eyeLookOpts,
            entry.spriteOffsetX,
            entry.spriteOffsetY,
            eScale
          );
          if (entry.viewerName) {
            Art.drawViewerTag(ctx, b.position.x, b.position.y - entry.item.height * eScale * 0.48, entry.viewerName, {
              platform: entry.viewerPlatform || settings.platform,
              streamerMode: settings.streamerMode,
              lowFx: settings.lowFx
            });
          }
        }
      }

      // Draw active hanging dropper item + subtle drop guide
      if (gameState === 'playing' && currentQueueEntry) {
        var cur = currentQueueEntry.item;
        var curScale = currentQueueEntry.scale || 1;
        ctx.save();
        ctx.setLineDash([7, 7]);
        ctx.strokeStyle = 'rgba(27, 27, 47, 0.35)';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(dropperX, CONFIG.physics.dropY + cur.height * curScale * 0.45);
        ctx.lineTo(dropperX, CONFIG.physics.platformPivotY - 20);
        ctx.stroke();
        ctx.setLineDash([]);

        // Hanging rope/claw above item
        ctx.strokeStyle = CONFIG.palette.ink;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dropperX, 0);
        ctx.lineTo(dropperX, CONFIG.physics.dropY - cur.height * curScale * 0.42);
        ctx.stroke();
        ctx.restore();

        var hangAlpha = dropCooldown > 0.15 ? 0.5 : 1.0;
        ctx.save();
        ctx.globalAlpha = hangAlpha;
        Art.drawItemSprite(ctx, cur, dropperX, CONFIG.physics.dropY, dropperAngle, 'normal', {
          time: t,
          lookX: 0,
          lookY: 0.65,
          blink: blink
        }, 0, 0, curScale);
        ctx.restore();

        if (currentQueueEntry.viewerName) {
          Art.drawViewerTag(
            ctx,
            dropperX,
            CONFIG.physics.dropY - cur.height * curScale * 0.48,
            currentQueueEntry.viewerName,
            {
              platform: currentQueueEntry.viewerPlatform || settings.platform,
              streamerMode: settings.streamerMode,
              lowFx: settings.lowFx
            }
          );
        }

        if (sabotageInvertTimer > 0) {
          drawDropperBadge('<-> TERS KONTROL', dropperX, CONFIG.physics.dropY - cur.height * curScale * 0.48 - 28, '#540D6E', '#FFF8E7');
        }
        if (curScale > 1.05) {
          drawDropperBadge('DEV 1.45x!', dropperX + 68, CONFIG.physics.dropY + 6, '#FFD23F', '#1B1B2F');
        } else if (currentQueueEntry.isHeavySabotage) {
          drawDropperBadge('AĞIR!', dropperX + 60, CONFIG.physics.dropY + 6, '#EE4266', '#FFF8E7');
        }
      }

      // F2 Hitbox Debug Overlay (renders live Matter.js vertices!)
      if (settings.showHitboxes && gameState !== 'menu' && !frame) {
        physics.drawPhysicsHitboxes(ctx);
      }

      // Render FX Particles
      for (var k = 0; k < particles.length; k++) {
        var pt = particles[k];
        var pImg = Art.images[pt.kind];
        if (!pImg) continue;
        var alpha = Math.max(0, 1 - pt.life / pt.maxLife);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(pt.x, pt.y);
        ctx.rotate(pt.rot);
        var pw = pImg.width * pt.scale;
        var ph = pImg.height * pt.scale;
        ctx.drawImage(pImg, -pw * 0.5, -ph * 0.5, pw, ph);
        ctx.restore();
      }

      // "ÇÖKTÜ!" pop graphic
      if (coktuTimer > 0 && Art.images.fx_coktu) {
        var cImg = Art.images.fx_coktu;
        var pop = coktuTimer > 2.0 ? 1.12 : 1.0;
        var sx = coktuTimer > 1.85 ? (Math.random() - 0.5) * 10 : 0;
        var sy = coktuTimer > 1.85 ? (Math.random() - 0.5) * 10 : 0;
        var cw = 420 * pop;
        var ch = 156 * pop;
        ctx.save();
        ctx.globalAlpha = Math.min(1, coktuTimer * 1.8);
        ctx.drawImage(cImg, LOGICAL_W * 0.5 - cw * 0.5 + sx, LOGICAL_H * 0.34 - ch * 0.5 + sy, cw, ch);
        ctx.restore();
      }

      ctx.restore();
    }

    // Fixed-timestep rAF loop (60 Hz accumulator)
    var lastFrameTime = 0;
    var accumulator = 0;
    var hudSyncTimer = 0;

    function mainLoop(now) {
      if (!lastFrameTime) lastFrameTime = now;
      var delta = Math.min(100, now - lastFrameTime);
      lastFrameTime = now;

      // FPS monitoring during active play
      if (gameState === 'playing' && !settings.lowFx && !lowFxSuggested) {
        fpsAccumFrames += 1;
        fpsAccumMs += delta;
        if (fpsAccumMs >= 2000) {
          var avgFps = (fpsAccumFrames * 1000) / fpsAccumMs;
          fpsAccumFrames = 0;
          fpsAccumMs = 0;
          if (avgFps < CONFIG.gameplay.lowFxFpsThreshold) {
            lowFpsWindows += 1;
            if (lowFpsWindows >= 2) {
              lowFxSuggested = true;
              ui.setLowFxPromptVisible(true);
            }
          } else {
            lowFpsWindows = 0;
          }
        }
      }

      if (gameState === 'playing' || gameState === 'roundWin' || gameState === 'gameOver') {
        accumulator += delta;
        while (accumulator >= FIXED_DT) {
          fixedUpdate(FIXED_DT);
          accumulator -= FIXED_DT;
        }
        hudSyncTimer += delta;
        if (hudSyncTimer >= 120) {
          hudSyncTimer = 0;
          syncHudDisplay();
        }
      }

      renderScene();
      global.requestAnimationFrame(mainLoop);
    }

    function clientToLogicalX(clientX) {
      if (!canvas) return LOGICAL_W * 0.5;
      var rect = canvas.getBoundingClientRect();
      if (!rect.width) return LOGICAL_W * 0.5;
      var lx = clamp(((clientX - rect.left) / rect.width) * LOGICAL_W, 220, LOGICAL_W - 220);
      return sabotageInvertTimer > 0 ? LOGICAL_W - lx : lx;
    }

    function bindInputs() {
      // Unlock Web Audio on first user interaction anywhere
      function handleFirstGesture() {
        Audio.unlock();
      }
      global.addEventListener('pointerdown', handleFirstGesture, { passive: true });
      global.addEventListener('keydown', handleFirstGesture, { passive: true });

      // Prevent long-press context menu and gesture zoom on game viewport
      document.addEventListener('contextmenu', function (ev) {
        if (
          ev.target &&
          ev.target.tagName !== 'INPUT' &&
          !(ev.target.closest && ev.target.closest('.guide-code'))
        ) {
          ev.preventDefault();
        }
      });

      global.addEventListener('keydown', function (ev) {
        // Ignore game shortcuts while typing channel name
        var activeTag = document.activeElement ? document.activeElement.tagName : '';
        if (activeTag === 'INPUT' || activeTag === 'SELECT') return;

        keys[ev.code] = true;

        if (ev.key === 'F2') {
          ev.preventDefault();
          settings.showHitboxes = !settings.showHitboxes;
          ui.syncSettingsControls(settings);
          ui.showToast(settings.showHitboxes ? 'Hitbox Görünümü Açık (F2)' : 'Hitbox Görünümü Kapalı', 'info');
          return;
        }

        if (ev.code === 'Escape') {
          if (ui && ui.isChatGuideOpen && ui.isChatGuideOpen()) {
            ui.setChatGuideOpen(false);
            return;
          }
          if (ui && ui.isSettingsOpen && ui.isSettingsOpen()) {
            ui.setSettingsOpen(false);
            return;
          }
        }

        if (ev.code === 'Escape' || ev.code === 'KeyP') {
          if (
            ui &&
            ((ui.isChatGuideOpen && ui.isChatGuideOpen()) || (ui.isSettingsOpen && ui.isSettingsOpen()))
          ) {
            return;
          }
          if (gameState === 'playing') {
            gameState = 'paused';
            ui.showScreen('pause');
            updateTouchVisibility();
          } else if (gameState === 'paused' && !pausedByPortrait) {
            gameState = 'playing';
            ui.showScreen('playing');
            updateTouchVisibility();
          }
          return;
        }

        if (gameState !== 'playing') return;

        if (ev.code === 'Space' || ev.code === 'ArrowDown' || ev.code === 'KeyS') {
          ev.preventDefault();
          dropCurrentItem();
        } else if (ev.code === 'KeyQ' || ev.code === 'KeyE') {
          Audio.playRotate();
        }
      });

      global.addEventListener('keyup', function (ev) {
        keys[ev.code] = false;
      });

      if (canvas) {
        canvas.addEventListener('pointerdown', function (ev) {
          if (gameState !== 'playing') return;
          pointer.down = true;
          pointer.startX = ev.clientX;
          pointer.startY = ev.clientY;
          pointer.moved = false;
          dropperX = clientToLogicalX(ev.clientX);
        });

        canvas.addEventListener('pointermove', function (ev) {
          var rect = canvas.getBoundingClientRect();
          if (rect.width > 0 && rect.height > 0) {
            pointer.lookX = clamp(((ev.clientX - rect.left) / rect.width - 0.5) * 2, -1, 1);
            pointer.lookY = clamp(((ev.clientY - rect.top) / rect.height - 0.5) * 2, -1, 1);
          }
          if (gameState !== 'playing') return;
          if (ev.pointerType === 'mouse' || pointer.down) {
            if (pointer.down && Math.hypot(ev.clientX - pointer.startX, ev.clientY - pointer.startY) > 10) {
              pointer.moved = true;
            }
            dropperX = clientToLogicalX(ev.clientX);
          }
        });

        global.addEventListener('pointerup', function (ev) {
          if (!pointer.down) return;
          var wasTap = !pointer.moved;
          pointer.down = false;
          if (wasTap && gameState === 'playing' && ev.target === canvas) {
            dropCurrentItem();
          }
        });

        canvas.addEventListener(
          'wheel',
          function (ev) {
            if (gameState !== 'playing') return;
            ev.preventDefault();
            var wDir = ev.deltaY > 0 ? 1 : -1;
            if (sabotageInvertTimer > 0) wDir = -wDir;
            dropperAngle += wDir * CONFIG.gameplay.rotateStepRad;
            Audio.playRotate();
          },
          { passive: false }
        );
      }

      document.addEventListener('visibilitychange', function () {
        if (document.hidden && gameState === 'playing') {
          gameState = 'paused';
          ui.showScreen('pause');
          updateTouchVisibility();
        }
      });

      global.addEventListener('resize', resizeViewport);
      global.addEventListener('orientationchange', resizeViewport);
      document.addEventListener('fullscreenchange', resizeViewport);
    }

    function getEventLabel(cmdId) {
      var list = (CONFIG.chat && CONFIG.chat.events) || [];
      for (var i = 0; i < list.length; i++) {
        if (list[i].id === cmdId) return list[i].label;
      }
      return '!' + cmdId;
    }

    function init() {
      if (isObsMode) {
        document.documentElement.classList.add('obs-mode');
        document.body.classList.add('obs-mode');
      }

      setupPhysics();

      chat = YigYik.Chat.createChatClient({
        onStatusChange: function (status, detail, platform) {
          ui.updateChatStatus(status, detail, platform || settings.platform);
        },
        onVoteUpdate: function (poll) {
          ui.updateVotePanel(playMode === 'chat' || chat.isActive(), poll);
        },
        onEventVoteStart: function () {
          ui.showToast('Olay Oylaması Başladı! (' + ((CONFIG.chat && CONFIG.chat.eventVoteDurationSec) || 10) + 's)', 'info');
        },
        onVoteComplete: function (result) {
          if (!result || !result.item) return;
          Audio.playVoteWin();
          var plat = result.platform || settings.platform;
          chatQueue.push({
            item: result.item,
            viewerName: result.viewerName || '',
            viewerPlatform: plat,
            isHeavySabotage: false,
            scale: 1
          });
          if (chatQueue.length > 3) {
            chatQueue.shift();
          }
          if (result.viewerName) {
            ui.showToast('Sohbet seçti: ' + result.item.name + ' (' + result.viewerName + ')', 'info');
          }
        },
        onSabotage: function (cmd, username, meta) {
          var m = meta || {};
          var plat = m.platform || settings.platform;
          var giftNote = m.giftName ? m.giftName + ' hediyesiyle ' : '';
          var evLabel = getEventLabel(cmd);
          var variant = cmd === 'denge' ? 'win' : 'danger';
          Audio.playSabotage(cmd);

          if (cmd === 'ruzgar') {
            sabotageWindForce = (Math.random() < 0.5 ? -1 : 1) * 3.8;
            sabotageWindTimer = 7.0;
          } else if (cmd === 'deprem') {
            sabotageQuakeTimer = 5.0;
            spawnBurstParticles(CONFIG.physics.platformPivotX, CONFIG.physics.platformPivotY, 10, ['fx_dust', 'fx_starburst'], 1.2);
          } else if (cmd === 'agir') {
            var heavyPool = ['piano', 'anchor', 'fridge', 'brick'];
            var pickId = heavyPool[Math.floor(Math.random() * heavyPool.length)];
            var heavyItem = YigYik.ITEM_MAP[pickId];
            if (heavyItem) {
              heavySabotageQueue.push({
                item: heavyItem,
                viewerName: username,
                viewerPlatform: plat,
                isHeavySabotage: true,
                scale: 1
              });
            }
          } else if (cmd === 'buz') {
            sabotageIceTimer = 8.0;
            spawnBurstParticles(CONFIG.physics.platformPivotX, CONFIG.physics.platformPivotY - 25, 10, ['fx_dust'], 1.1);
          } else if (cmd === 'zipla') {
            sabotageBounceTimer = 7.0;
            physics.triggerBouncePulse(3.4);
            spawnBurstParticles(CONFIG.physics.platformPivotX, CONFIG.physics.platformPivotY - 20, 12, ['fx_starburst'], 1.3);
          } else if (cmd === 'dev') {
            var devPool = YigYik.ITEMS;
            var devItem = devPool[Math.floor(Math.random() * devPool.length)];
            if (devItem) {
              giantSabotageQueue.push({
                item: devItem,
                viewerName: username,
                viewerPlatform: plat,
                isHeavySabotage: false,
                scale: 1.45
              });
            }
          } else if (cmd === 'uzay') {
            sabotageSpaceTimer = 8.0;
            spawnBurstParticles(LOGICAL_W * 0.5, LOGICAL_H * 0.45, 12, ['fx_starburst'], 1.1);
          } else if (cmd === 'ters') {
            sabotageInvertTimer = 7.0;
          } else if (cmd === 'denge') {
            sabotageShieldTimer = 7.0;
            spawnConfettiRain(18);
          }

          if (m.fromEventVote) {
            var who = username ? ' (' + username + ')' : '';
            ui.showToast('Sohbet seçti (' + (m.votes || 0) + ' oy): ' + evLabel + who, variant);
          } else {
            ui.showToast((username || 'İzleyici') + ' ' + giftNote + '!' + cmd + ' (' + evLabel + ') attı!', variant);
          }
        }
      });

      ui = YigYik.UI.createUI({
        onStartNormal: function () {
          startSession('normal');
        },
        onStartDaily: function () {
          startSession('daily', { seed: todaySeed });
        },
        onStartChat: function (payload) {
          var isObj = payload && typeof payload === 'object';
          var plat = YigYik.Chat.sanitizePlatform(isObj ? payload.platform : settings.platform);
          var rawCh = isObj ? payload.channel : payload;
          var directWs = YigYik.Chat.sanitizeBridgeUrl(rawCh);
          var clean = directWs ? '' : YigYik.Chat.sanitizeChannel(rawCh, plat);
          var bridge =
            YigYik.Chat.sanitizeBridgeUrl(isObj ? payload.bridgeUrl : settings.bridgeUrl) ||
            directWs;
          if (!clean && !((plat === 'kick' || plat === 'tiktok') && bridge)) {
            var msg =
              plat === 'kick'
                ? 'Lütfen geçerli bir Kick kanal adı veya Chatroom ID yazın'
                : plat === 'tiktok'
                  ? 'Lütfen TikTok kullanıcı adı veya köprü WS adresi yazın'
                  : 'Lütfen geçerli bir Twitch kanal adı yazın';
            ui.showToast(msg, 'danger');
            return;
          }
          startSession('chat', { platform: plat, channel: clean, bridgeUrl: bridge });
        },
        onToggleSound: function () {
          settings.sound = Audio.toggle();
          ui.updateSoundIcon(settings.sound);
        },
        onToggleFullscreen: toggleFullscreen,
        onOpenSettings: function () {
          ui.syncSettingsControls(settings);
          ui.setSettingsOpen(true);
        },
        onCloseSettings: function () {
          ui.setSettingsOpen(false);
        },
        onOpenChatGuide: function () {
          if (gameState === 'playing') {
            pausedByGuide = true;
            gameState = 'paused';
            updateTouchVisibility();
          }
        },
        onCloseChatGuide: function () {
          if (pausedByGuide && gameState === 'paused') {
            pausedByGuide = false;
            gameState = 'playing';
            ui.showScreen('playing');
            updateTouchVisibility();
          }
        },
        onTogglePause: function () {
          if (gameState === 'playing') {
            gameState = 'paused';
            ui.showScreen('pause');
          } else if (gameState === 'paused') {
            gameState = 'playing';
            ui.showScreen('playing');
          }
          updateTouchVisibility();
        },
        onResume: function () {
          if (gameState === 'paused') {
            gameState = 'playing';
            ui.showScreen('playing');
            updateTouchVisibility();
          }
        },
        onRestart: function () {
          startSession(playMode, {
            platform: settings.platform,
            channel: settings.channel,
            bridgeUrl: settings.bridgeUrl,
            seed: activeSeed,
            difficulty: settings.difficulty
          });
        },
        onGoMenu: function () {
          gameState = 'menu';
          if (chat.isActive()) chat.disconnect();
          ui.updateVotePanel(false, null);
          ui.updateMenuStats(bestScore, dailyBest, todaySeed);
          ui.showScreen('menu');
          updateTouchVisibility();
        },
        onIgnoreRotate: function () {
          ignoreRotatePrompt = true;
          ui.setRotateVisible(false);
          if (pausedByPortrait && gameState === 'paused') {
            pausedByPortrait = false;
            gameState = 'playing';
            ui.showScreen('playing');
          }
          updateTouchVisibility();
        },
        onEnableLowFx: function () {
          settings.lowFx = true;
          Storage.set('lowFx', '1');
          ui.syncSettingsControls(settings);
          ui.setLowFxPromptVisible(false);
          ui.showToast('Düşük efekt modu açıldı', 'info');
        },
        onSettingChange: function (key, val) {
          settings[key] = val;
          if (key === 'sound') {
            Audio.setEnabled(val);
            ui.updateSoundIcon(val);
          } else if (key === 'streamerMode') {
            Storage.set('streamerMode', val ? '1' : '0');
            document.body.classList.toggle('streamer-mode', !!val);
          } else if (key === 'lowFx') {
            Storage.set('lowFx', val ? '1' : '0');
          } else if (key === 'touchMode') {
            Storage.set('touchMode', val);
            updateTouchVisibility();
          } else if (key === 'difficulty') {
            var diffVal = YigYik.sanitizeDifficulty(val);
            settings.difficulty = diffVal;
            Storage.set('difficulty', diffVal);
            ui.setSelectedDifficulty(diffVal);
            if (gameState !== 'menu') {
              ui.showToast(
                'Zorluk: ' + YigYik.getDifficultyConfig(diffVal).label + ' (yeni oyunda geçerli)',
                'info'
              );
            }
          } else if (key === 'platform') {
            var platVal = YigYik.Chat.sanitizePlatform(val);
            settings.platform = platVal;
            Storage.set('platform', platVal);
            var prof = (settings.chatProfiles && settings.chatProfiles[platVal]) || { channel: '', bridgeUrl: '' };
            settings.channel = prof.channel;
            settings.bridgeUrl = platVal === 'twitch' ? '' : prof.bridgeUrl;
            if (ui && ui.setChatInputs) {
              ui.setChatInputs(settings.channel, settings.bridgeUrl);
            }
          } else if (key === 'channel') {
            savePlatformProfile(settings.platform, val, settings.bridgeUrl);
          } else if (key === 'bridgeUrl') {
            if (settings.platform === 'twitch') {
              savePlatformProfile('twitch', settings.channel, '');
            } else if (!String(val || '').trim()) {
              savePlatformProfile(settings.platform, settings.channel, '');
            } else if (YigYik.Chat.sanitizeBridgeUrl(val)) {
              savePlatformProfile(settings.platform, settings.channel, val);
            }
          }
        },
        onClearChatInputs: function (plat) {
          var targetPlat = YigYik.Chat.sanitizePlatform(plat || settings.platform);
          clearPlatformProfile(targetPlat);
          if (ui && ui.setChatInputs && targetPlat === settings.platform) {
            ui.setChatInputs('', '');
          }
          var platLabel = targetPlat === 'kick' ? 'Kick' : targetPlat === 'tiktok' ? 'TikTok' : 'Twitch';
          ui.showToast(platLabel + ' kayıtlı sohbet bilgileri temizlendi', 'info');
        },
        onConnectChat: function (payload) {
          var isObj = payload && typeof payload === 'object';
          var plat = YigYik.Chat.sanitizePlatform(isObj ? payload.platform : settings.platform);
          var rawCh = isObj ? payload.channel : payload;
          var directWs = YigYik.Chat.sanitizeBridgeUrl(rawCh);
          var clean = directWs ? '' : YigYik.Chat.sanitizeChannel(rawCh, plat);
          var bridge =
            YigYik.Chat.sanitizeBridgeUrl(isObj ? payload.bridgeUrl : settings.bridgeUrl) ||
            directWs;
          if (!clean && !((plat === 'kick' || plat === 'tiktok') && bridge)) {
            ui.showToast('Lütfen geçerli bir kanal adı veya köprü girin', 'danger');
            return;
          }
          var savedBridge = plat === 'twitch' ? '' : bridge;
          settings.platform = plat;
          Storage.set('platform', plat);
          savePlatformProfile(plat, clean, savedBridge);
          ui.setSelectedPlatform(plat);
          ui.setChatInputs(clean, savedBridge);
          playMode = 'chat';
          chat.connect(
            { platform: plat, channel: clean, bridgeUrl: savedBridge },
            activeRng || RNG.create(todaySeed)
          );
          syncHudDisplay();
        },
        onDisconnectChat: function () {
          chat.disconnect();
          if (playMode === 'chat') playMode = 'normal';
          syncHudDisplay();
        },
        onTouchMove: function (dir, active) {
          touchState[dir] = active;
        },
        onTouchRotate: function (dir, active) {
          touchState.rotDir = active ? dir : 0;
          if (active) Audio.playRotate();
        },
        onDropAction: dropCurrentItem
      });

      ui.setFullscreenSupported(isFullscreenSupported());
      ui.bindEvents();
      bindInputs();
      resizeViewport();

      // Load all 48 SVG data URIs while showing progress bar
      var progressPoll = global.setInterval(function () {
        ui.setLoadingProgress(Art.getLoadedCount(), Art.getTotalCount());
      }, 40);

      Art.loadAll()
        .then(function () {
          global.clearInterval(progressPoll);
          ui.setLoadingProgress(Art.getTotalCount(), Art.getTotalCount());
          ui.populateIcons();
          ui.updateSoundIcon(settings.sound);
          ui.updateChatStatus('idle', '', settings.platform);
          ui.updateMenuStats(bestScore, dailyBest, todaySeed);
          ui.syncSettingsControls(settings);
          ui.hideLoading();

          // URL-driven auto start (?obs=1, ?platform=..., ?channel=..., ?kick=..., ?tiktok=..., ?bridge=..., ?seed=..., ?zorluk=...)
          var hasAutoChat = !!(urlChannel || (resolvedPlatform !== 'twitch' && urlBridge));
          if (hasAutoChat && urlSeed) {
            startSession('chat', {
              platform: resolvedPlatform,
              channel: urlChannel,
              bridgeUrl: settings.bridgeUrl,
              seed: urlSeed,
              difficulty: settings.difficulty
            });
          } else if (hasAutoChat) {
            startSession('chat', {
              platform: resolvedPlatform,
              channel: urlChannel,
              bridgeUrl: settings.bridgeUrl,
              difficulty: settings.difficulty
            });
          } else if (urlSeed) {
            startSession('seeded', { seed: urlSeed, difficulty: settings.difficulty });
          } else if (isObsMode) {
            startSession('normal', { difficulty: settings.difficulty });
          } else {
            ui.showScreen('menu');
          }

          global.requestAnimationFrame(mainLoop);
        })
        .catch(function (err) {
          global.clearInterval(progressPoll);
          console.error(err);
        });
    }

    return {
      init: init,
      getDebugState: function () {
        return {
          gameState: gameState,
          playMode: playMode,
          difficulty: activeDiff.id,
          maxLives: activeDiff.maxLives,
          roundDurationSec: activeDiff.roundDurationSec,
          platform: settings.platform,
          round: round,
          score: score,
          lives: lives,
          isObsMode: isObsMode,
          seed: activeSeed,
          itemCount: physics ? physics.getItems().length : 0
        };
      }
    };
  }

  YigYik.Game = {
    boot: function () {
      var ctrl = GameController();
      ctrl.init();
      YigYik.instance = ctrl;
      return ctrl;
    }
  };
})(window);

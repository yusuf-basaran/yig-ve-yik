(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var Art = YigYik.Art;

  function $(id) {
    return document.getElementById(id);
  }

  var PLATFORM_META = {
    twitch: {
      label: 'Twitch',
      iconKey: 'icon_platform_twitch',
      placeholder: 'Twitch kanal adı (ör: elraenn)',
      bridgePlaceholder: 'Özel WebSocket köprüsü (isteğe bağlı)',
      hint: 'Twitch: Kanal adını yazman yeterli, şifre veya OAuth gerekmez.',
      showBridge: false
    },
    kick: {
      label: 'Kick',
      iconKey: 'icon_platform_kick',
      placeholder: 'Kick kanal adı / ID',
      bridgePlaceholder: 'İsteğe bağlı WS köprüsü (CORS engeli çıkarsa)',
      hint: 'Kick: Kanal adını veya doğrudan Chatroom ID gir. Tarayıcı CORS engellerse Chatroom ID ya da WS köprüsü kullan.',
      showBridge: true
    },
    tiktok: {
      label: 'TikTok',
      iconKey: 'icon_platform_tiktok',
      placeholder: 'TikTok kullanıcı adı (@örnek)',
      bridgePlaceholder: 'Köprü WS (TikFinity: ws://localhost:21213)',
      hint: 'TikTok: TikFinity / IndoFinity / Social Stream Ninja yerel WS köprüsüyle bağlanır. Hediyeler de sabotaj tetikler!',
      showBridge: true
    }
  };

  function normalizePlatform(raw) {
    if (YigYik.Chat && typeof YigYik.Chat.sanitizePlatform === 'function') {
      return YigYik.Chat.sanitizePlatform(raw);
    }
    var p = String(raw || '').toLowerCase().trim();
    if (p === 'kick' || p === 'tiktok') return p;
    return 'twitch';
  }

  function formatTime(sec) {
    var s = Math.max(0, Math.ceil(sec || 0));
    var m = Math.floor(s / 60);
    var r = s % 60;
    return m + ':' + (r < 10 ? '0' + r : r);
  }

  function createUI(handlers) {
    var h = handlers || {};
    var toastTimer = null;
    var voteOptionEls = [];
    var eventChipEls = [];
    var selectedPlatform = 'twitch';
    var selectedDifficulty = 'medium';
    var activeGuideTab = 'twitch';
    var lastChatPlatform = 'twitch';
    var chatGuideOpen = false;
    var settingsOpen = false;

    var els = {
      loadingScreen: $('loading-screen'),
      loadingBarFill: $('loading-bar-fill'),
      loadingStatusText: $('loading-status-text'),

      hud: $('hud'),
      hudHearts: $('hud-hearts'),
      hudRound: $('hud-round'),
      hudDifficulty: $('hud-difficulty'),
      hudScore: $('hud-score'),
      hudBest: $('hud-best'),
      hudSeedPill: $('hud-seed-pill'),
      hudTimerIcon: $('hud-timer-icon'),
      hudTimerText: $('hud-timer-text'),
      hudModifiers: $('hud-modifiers'),
      chatStatus: $('chat-status'),
      chatStatusText: $('chat-status-text'),
      btnHudChatGuide: $('btn-hud-chat-guide'),
      hudNextImg: $('hud-next-img'),
      hudNextName: $('hud-next-name'),
      btnSound: $('btn-sound'),
      btnSoundIcon: $('btn-sound-icon'),
      btnFullscreen: $('btn-fullscreen'),
      btnSettings: $('btn-settings'),
      btnSettingsIcon: $('btn-settings-icon'),
      btnPause: $('btn-pause'),
      hudToast: $('hud-toast'),

      votePanel: $('vote-panel'),
      voteIcon: $('vote-icon'),
      votePlatformBadge: $('vote-platform-badge'),
      votePlatformImg: $('vote-platform-img'),
      votePlatformLabel: $('vote-platform-label'),
      voteTimerFill: $('vote-timer-fill'),
      voteTimerText: $('vote-timer-text'),
      voteCards: $('vote-cards'),
      eventVoteTitle: $('event-vote-title'),
      eventVoteStatus: $('event-vote-status'),
      eventTimerFill: $('event-timer-fill'),
      eventVoteGrid: $('event-vote-grid'),
      voteGiftChip: $('vote-gift-chip'),

      touchControls: $('touch-controls'),
      touchLeft: $('touch-left'),
      touchRight: $('touch-right'),
      touchRotL: $('touch-rot-l'),
      touchRotR: $('touch-rot-r'),
      touchDrop: $('touch-drop'),

      rotateOverlay: $('rotate-overlay'),
      btnIgnoreRotate: $('btn-ignore-rotate'),

      menuOverlay: $('menu-overlay'),
      menuLogo: $('menu-logo'),
      menuBestScore: $('menu-best-score'),
      menuDailyBest: $('menu-daily-best'),
      menuDailyDate: $('menu-daily-date'),
      menuTrophyIcon: $('menu-trophy-icon'),
      menuStarIcon: $('menu-star-icon'),
      menuChatIcon: $('menu-chat-icon'),
      diffBtnEasy: $('diff-btn-easy'),
      diffBtnMedium: $('diff-btn-medium'),
      diffBtnHard: $('diff-btn-hard'),
      diffSummaryText: $('diff-summary-text'),
      btnPlayNormal: $('btn-play-normal'),
      btnPlayDaily: $('btn-play-daily'),
      platBtnTwitch: $('plat-btn-twitch'),
      platBtnKick: $('plat-btn-kick'),
      platBtnTiktok: $('plat-btn-tiktok'),
      twitchInput: $('twitch-channel-input'),
      menuBridgeRow: $('menu-bridge-row'),
      chatBridgeInput: $('chat-bridge-input'),
      chatPlatformHint: $('chat-platform-hint'),
      btnMenuChatGuide: $('btn-menu-chat-guide'),
      btnMenuChatGuideLabel: $('btn-menu-chat-guide-label'),
      menuGuideIcon: $('menu-guide-icon'),
      btnMenuObsGuide: $('btn-menu-obs-guide'),
      menuObsGuideIcon: $('menu-obs-guide-icon'),
      btnMenuClearChat: $('btn-menu-clear-chat'),
      btnPlayChat: $('btn-play-chat'),
      btnMenuSettings: $('btn-menu-settings'),
      btnMenuFullscreen: $('btn-menu-fullscreen'),
      menuSigIcon: $('menu-sig-icon'),
      menuCreditLink: $('menu-credit-link'),
      menuCreditText: $('menu-credit-text'),
      watermarkSigIcon: $('watermark-sig-icon'),
      watermarkCreditText: $('watermark-credit-text'),

      settingsOverlay: $('settings-overlay'),
      setSound: $('set-sound'),
      setStreamer: $('set-streamer'),
      setLowFx: $('set-lowfx'),
      setHitbox: $('set-hitbox'),
      setDifficulty: $('set-difficulty'),
      setTouch: $('set-touch'),
      setPlatform: $('set-platform'),
      btnSetChatGuide: $('btn-set-chat-guide'),
      btnSetChatGuideLabel: $('btn-set-chat-guide-label'),
      setGuideIcon: $('set-guide-icon'),
      setBridgeRow: $('set-bridge-row'),
      setBridge: $('set-bridge'),
      setChannel: $('set-channel'),
      btnSetClearChat: $('btn-set-clear-chat'),
      btnSetConnect: $('btn-set-connect'),
      btnSetDisconnect: $('btn-set-disconnect'),
      btnSettingsClose: $('btn-settings-close'),

      chatGuideOverlay: $('chat-guide-overlay'),
      guideHeaderIcon: $('guide-header-icon'),
      btnGuideClose: $('btn-guide-close'),
      guideTabTwitch: $('guide-tab-twitch'),
      guideTabKick: $('guide-tab-kick'),
      guideTabTiktok: $('guide-tab-tiktok'),
      guideTabObs: $('guide-tab-obs'),
      guidePanelTwitch: $('guide-panel-twitch'),
      guidePanelKick: $('guide-panel-kick'),
      guidePanelTiktok: $('guide-panel-tiktok'),
      guidePanelObs: $('guide-panel-obs'),
      guideKickSlug: $('guide-kick-slug'),
      guideKickApiUrl: $('guide-kick-api-url'),
      guideKickHelperNote: $('guide-kick-helper-note'),
      btnGuideKickOpen: $('btn-guide-kick-open'),
      btnGuideKickCopy: $('btn-guide-kick-copy'),
      btnGuideApplyTwitch: $('btn-guide-apply-twitch'),
      btnGuideApplyKick: $('btn-guide-apply-kick'),
      btnGuideApplyTiktok: $('btn-guide-apply-tiktok'),
      btnGuideFillTiktok: $('btn-guide-fill-tiktok'),
      guideObsUrl: $('guide-obs-url'),
      btnGuideCopyObs: $('btn-guide-copy-obs'),

      pauseOverlay: $('pause-overlay'),
      btnResume: $('btn-resume'),
      btnRestart: $('btn-restart'),
      btnPauseMenu: $('btn-pause-menu'),

      endOverlay: $('end-overlay'),
      endTitle: $('end-title'),
      endSubtitle: $('end-subtitle'),
      endScore: $('end-score'),
      endRound: $('end-round'),
      endBest: $('end-best'),
      endDifficulty: $('end-difficulty'),
      endDifficultyBadge: $('end-difficulty-badge'),
      endNewRecord: $('end-new-record'),
      endRecordStar: $('end-record-star'),
      endReplayPill: $('end-replay-pill'),
      btnPlayAgain: $('btn-play-again'),
      btnEndMenu: $('btn-end-menu'),

      lowFxPrompt: $('low-fx-prompt'),
      btnEnableLowFx: $('btn-enable-lowfx'),
      btnDismissLowFx: $('btn-dismiss-lowfx')
    };

    function setPlatformIcon(btn, uri) {
      if (!btn || !uri) return;
      var icon = btn.querySelector('.plat-btn-icon');
      if (icon) icon.src = uri;
    }

    function populateIcons() {
      var uris = Art.dataUris;
      var credits = YigYik.CONFIG && YigYik.CONFIG.credits;
      if (els.menuLogo && uris.logo) els.menuLogo.src = uris.logo;
      if (els.hudTimerIcon && uris.icon_timer) els.hudTimerIcon.src = uris.icon_timer;
      if (els.btnSettingsIcon && uris.icon_settings) els.btnSettingsIcon.src = uris.icon_settings;
      if (els.voteIcon && uris.icon_vote) els.voteIcon.src = uris.icon_vote;
      if (els.menuTrophyIcon && uris.icon_trophy) els.menuTrophyIcon.src = uris.icon_trophy;
      if (els.menuStarIcon && uris.icon_star) els.menuStarIcon.src = uris.icon_star;
      if (els.menuChatIcon && uris.icon_chat) els.menuChatIcon.src = uris.icon_chat;
      if (els.endRecordStar && uris.icon_star) els.endRecordStar.src = uris.icon_star;
      if (els.menuSigIcon && uris.icon_signature) els.menuSigIcon.src = uris.icon_signature;
      if (els.watermarkSigIcon && uris.icon_signature) els.watermarkSigIcon.src = uris.icon_signature;
      if (els.menuGuideIcon && uris.icon_help) els.menuGuideIcon.src = uris.icon_help;
      if (els.menuObsGuideIcon && uris.icon_help) els.menuObsGuideIcon.src = uris.icon_help;
      if (els.setGuideIcon && uris.icon_help) els.setGuideIcon.src = uris.icon_help;
      if (els.guideHeaderIcon && uris.icon_help) els.guideHeaderIcon.src = uris.icon_help;

      if (credits) {
        if (els.menuCreditLink && credits.url) {
          els.menuCreditLink.href = credits.url;
        }
        if (els.menuCreditText && credits.displayName) {
          els.menuCreditText.innerHTML = 'Tasarım &amp; Kod: <strong></strong>';
          var strong = els.menuCreditText.querySelector('strong');
          if (strong) strong.textContent = credits.displayName;
        }
        if (els.watermarkCreditText && credits.displayName) {
          els.watermarkCreditText.textContent = 'by ' + credits.displayName;
        }
      }

      setPlatformIcon(els.platBtnTwitch, uris.icon_platform_twitch);
      setPlatformIcon(els.platBtnKick, uris.icon_platform_kick);
      setPlatformIcon(els.platBtnTiktok, uris.icon_platform_tiktok);
      setPlatformIcon(els.guideTabTwitch, uris.icon_platform_twitch);
      setPlatformIcon(els.guideTabKick, uris.icon_platform_kick);
      setPlatformIcon(els.guideTabTiktok, uris.icon_platform_tiktok);
      setPlatformIcon(els.guideTabObs, uris.icon_chat);
      if (els.votePlatformImg && uris.icon_platform_twitch) {
        els.votePlatformImg.src = uris.icon_platform_twitch;
      }

      // Build 3 heart elements inside #hud-hearts
      if (els.hudHearts) {
        els.hudHearts.innerHTML = '';
        for (var i = 0; i < 3; i++) {
          var img = document.createElement('img');
          img.className = 'hud-heart';
          img.alt = 'Can';
          img.src = uris.icon_heart;
          els.hudHearts.appendChild(img);
        }
      }

      // Build 3 vote option cards
      if (els.voteCards) {
        els.voteCards.innerHTML = '';
        voteOptionEls = [];
        for (var j = 0; j < 3; j++) {
          var card = document.createElement('div');
          card.className = 'vote-option';
          card.innerHTML =
            '<div class="vote-opt-top">' +
              '<span class="vote-cmd">!' + (j + 1) + '</span>' +
              '<span class="vote-count">0</span>' +
            '</div>' +
            '<img class="vote-item-img" alt="Eşya" />' +
            '<div class="vote-item-name">-</div>' +
            '<div class="vote-bar-track"><div class="vote-bar-fill"></div></div>';
          els.voteCards.appendChild(card);
          voteOptionEls.push({
            root: card,
            count: card.querySelector('.vote-count'),
            img: card.querySelector('.vote-item-img'),
            name: card.querySelector('.vote-item-name'),
            fill: card.querySelector('.vote-bar-fill')
          });
        }
      }

      // Build 9 Olay Oylaması event chips dynamically from YigYik.CONFIG.chat.events
      if (els.eventVoteGrid) {
        els.eventVoteGrid.innerHTML = '';
        eventChipEls = [];
        var evDefs =
          (YigYik.CONFIG && YigYik.CONFIG.chat && Array.isArray(YigYik.CONFIG.chat.events) && YigYik.CONFIG.chat.events) ||
          [];
        for (var k = 0; k < evDefs.length; k++) {
          var def = evDefs[k];
          if (!def) continue;
          var chip = document.createElement('div');
          chip.className = 'event-chip' + (def.kind === 'help' ? ' is-help' : '');
          chip.setAttribute('data-event-id', def.id);
          chip.title = def.label;

          var top = document.createElement('div');
          top.className = 'event-chip-top';
          var cmdEl = document.createElement('span');
          cmdEl.className = 'event-chip-cmd';
          cmdEl.textContent = def.shortLabel || def.cmd || ('!' + def.id);
          var countEl = document.createElement('span');
          countEl.className = 'event-chip-count';
          countEl.textContent = '0';
          top.appendChild(cmdEl);
          top.appendChild(countEl);

          var bar = document.createElement('div');
          bar.className = 'event-chip-bar';
          var fill = document.createElement('div');
          fill.className = 'event-chip-fill';
          bar.appendChild(fill);

          chip.appendChild(top);
          chip.appendChild(bar);
          els.eventVoteGrid.appendChild(chip);

          eventChipEls.push({
            id: def.id,
            root: chip,
            count: countEl,
            fill: fill
          });
        }
      }
    }

    function setLoadingProgress(loaded, total) {
      var pct = total > 0 ? Math.round((loaded / total) * 100) : 100;
      if (els.loadingBarFill) {
        els.loadingBarFill.style.width = pct + '%';
      }
      if (els.loadingStatusText) {
        els.loadingStatusText.textContent = 'Çizimler yükleniyor (' + loaded + '/' + total + ')...';
      }
    }

    function hideLoading() {
      if (els.loadingScreen) {
        els.loadingScreen.classList.add('hidden');
      }
    }

    function showScreen(name) {
      if (els.menuOverlay) els.menuOverlay.classList.toggle('hidden', name !== 'menu');
      if (els.pauseOverlay) els.pauseOverlay.classList.toggle('hidden', name !== 'pause');
      if (els.endOverlay) els.endOverlay.classList.toggle('hidden', name !== 'end');
      if (els.hud) els.hud.classList.toggle('hidden', name === 'menu');
    }

    function setSettingsOpen(open) {
      settingsOpen = !!open;
      if (els.settingsOverlay) {
        els.settingsOverlay.classList.toggle('hidden', !settingsOpen);
      }
    }

    function updateLives(lives, maxLives) {
      if (!els.hudHearts) return;
      var total = Math.max(1, maxLives || 3);
      var imgs = els.hudHearts.querySelectorAll('img');
      if (imgs.length !== total) {
        els.hudHearts.innerHTML = '';
        for (var hIdx = 0; hIdx < total; hIdx++) {
          var heartImg = document.createElement('img');
          heartImg.className = 'hud-heart';
          heartImg.alt = 'Can';
          els.hudHearts.appendChild(heartImg);
        }
        imgs = els.hudHearts.querySelectorAll('img');
      }
      for (var i = 0; i < imgs.length; i++) {
        var alive = i < lives;
        imgs[i].src = alive ? Art.dataUris.icon_heart : Art.dataUris.icon_heart_empty;
        imgs[i].classList.toggle('lost', !alive);
        imgs[i].style.display = '';
      }
    }

    function updateSoundIcon(soundOn) {
      if (els.btnSoundIcon) {
        els.btnSoundIcon.src = soundOn ? Art.dataUris.icon_sound_on : Art.dataUris.icon_sound_off;
      }
      if (els.setSound) {
        els.setSound.checked = !!soundOn;
      }
    }

    function updateHud(data) {
      if (els.hudRound) els.hudRound.textContent = 'TUR ' + data.round;
      if (els.hudDifficulty && data.difficultyId) {
        els.hudDifficulty.textContent = data.difficultyLabel || 'Orta';
        els.hudDifficulty.className = 'hud-diff-badge diff-' + data.difficultyId;
      }
      if (els.hudScore) els.hudScore.textContent = String(data.score);
      if (els.hudBest) els.hudBest.textContent = 'En Yüksek: ' + data.bestScore;
      if (els.hudTimerText) {
        els.hudTimerText.textContent = formatTime(data.timeLeft);
        els.hudTimerText.classList.toggle('urgent', data.timeLeft <= 15);
      }

      if (els.hudSeedPill) {
        if (data.seedLabel) {
          els.hudSeedPill.textContent = data.seedLabel;
          els.hudSeedPill.classList.remove('hidden');
        } else {
          els.hudSeedPill.classList.add('hidden');
        }
      }

      if (data.nextItem && els.hudNextImg && els.hudNextName) {
        var uri = Art.dataUris[data.nextItem.id];
        if (uri && els.hudNextImg.getAttribute('data-item-id') !== data.nextItem.id) {
          els.hudNextImg.src = uri;
          els.hudNextImg.setAttribute('data-item-id', data.nextItem.id);
        }
        els.hudNextName.textContent = data.nextItem.name;
      }

      if (els.hudModifiers) {
        var tags = [];
        if (data.windLabel) tags.push('<span class="mod-chip wind">' + data.windLabel + '</span>');
        if (data.slippery) tags.push('<span class="mod-chip slip">Kaygan Zemin</span>');
        if (data.quakeActive) {
          var qt = data.quakeTime > 0 ? ' ' + Math.ceil(data.quakeTime) + 's' : '';
          tags.push('<span class="mod-chip quake">Deprem' + qt + '!</span>');
        }
        if (data.iceActive) {
          tags.push('<span class="mod-chip ice">Buz Devri ' + Math.ceil(data.iceTime || 0) + 's</span>');
        }
        if (data.bouncyActive) {
          tags.push('<span class="mod-chip bounce">Trambolin ' + Math.ceil(data.bouncyTime || 0) + 's</span>');
        }
        if (data.spaceActive) {
          tags.push('<span class="mod-chip space">Ay Yerçekimi ' + Math.ceil(data.spaceTime || 0) + 's</span>');
        }
        if (data.invertActive) {
          tags.push('<span class="mod-chip invert">Ters Kontrol ' + Math.ceil(data.invertTime || 0) + 's</span>');
        }
        if (data.shieldActive) {
          tags.push('<span class="mod-chip shield">Kalkan ' + Math.ceil(data.shieldTime || 0) + 's</span>');
        }
        if (data.heavyQueued) tags.push('<span class="mod-chip heavy">Ağır Eşya!</span>');
        if (data.giantQueued) tags.push('<span class="mod-chip giant">Dev Eşya!</span>');
        els.hudModifiers.innerHTML = tags.join('');
      }
    }

    function updateChatStatus(status, detail, platform) {
      if (!els.chatStatus || !els.chatStatusText) return;
      var plat = normalizePlatform(platform || selectedPlatform);
      var platLabel = (PLATFORM_META[plat] && PLATFORM_META[plat].label) || 'Twitch';
      lastChatPlatform = plat;
      if (status === 'idle') {
        els.chatStatus.className = 'chat-pill status-idle hidden';
        els.chatStatusText.textContent = 'Sohbet: Kapalı';
        if (els.btnHudChatGuide) {
          els.btnHudChatGuide.classList.remove('needs-help');
          els.btnHudChatGuide.textContent = '?';
        }
        return;
      }
      els.chatStatus.className = 'chat-pill status-' + status + ' plat-' + plat;
      var label = 'Sohbet: Kapalı';
      if (status === 'connecting') label = platLabel + ' bağlanıyor...';
      else if (status === 'connected') label = platLabel + ' Canlı ' + (detail || '');
      else if (status === 'reconnecting') label = platLabel + ' yeniden bağlanıyor (' + (detail || '...') + ')';
      else if (status === 'cors_hint') label = 'Kick: ' + (detail || 'Chatroom ID / köprü gerekli');
      else if (status === 'bridge_wait') label = platLabel + ': Köprü WS bekleniyor';
      else if (status === 'error') label = platLabel + ' bağlantı hatası';
      els.chatStatusText.textContent = label;
      if (els.btnHudChatGuide) {
        var needsHelp =
          status === 'cors_hint' ||
          status === 'bridge_wait' ||
          status === 'reconnecting' ||
          status === 'error';
        els.btnHudChatGuide.classList.toggle('needs-help', needsHelp);
        els.btnHudChatGuide.textContent = needsHelp ? 'Rehber ?' : '?';
      }
    }

    function updateVotePanel(visible, poll) {
      if (!els.votePanel) return;
      els.votePanel.classList.toggle('hidden', !visible);
      if (!visible || !poll) return;

      var plat = normalizePlatform(poll.platform || selectedPlatform);
      var meta = PLATFORM_META[plat] || PLATFORM_META.twitch;
      els.votePanel.classList.remove('plat-twitch', 'plat-kick', 'plat-tiktok');
      els.votePanel.classList.add('plat-' + plat);

      if (els.votePlatformImg && Art.dataUris[meta.iconKey]) {
        els.votePlatformImg.src = Art.dataUris[meta.iconKey];
      }
      if (els.votePlatformLabel) {
        els.votePlatformLabel.textContent = meta.label;
      }
      if (els.voteGiftChip) {
        els.voteGiftChip.classList.toggle('hidden', plat !== 'tiktok');
      }

      var pctTime = poll.duration > 0 ? Math.max(0, Math.min(100, (poll.timeLeft / poll.duration) * 100)) : 0;
      if (els.voteTimerFill) els.voteTimerFill.style.width = pctTime + '%';
      if (els.voteTimerText) els.voteTimerText.textContent = Math.ceil(poll.timeLeft) + 's';

      for (var i = 0; i < 3; i++) {
        var el = voteOptionEls[i];
        var opt = poll.options[i];
        if (!el || !opt) continue;
        var count = poll.counts[i] || 0;
        var share = poll.totalVotes > 0 ? Math.round((count / poll.totalVotes) * 100) : 0;
        var uri = Art.dataUris[opt.id];
        if (uri && el.img.getAttribute('data-item-id') !== opt.id) {
          el.img.src = uri;
          el.img.setAttribute('data-item-id', opt.id);
        }
        el.name.textContent = opt.name;
        el.count.textContent = String(count);
        el.fill.style.width = share + '%';
      }

      var ep = poll.eventPoll;
      if (ep) {
        if (els.eventVoteStatus) {
          if (ep.phase === 'voting') {
            els.eventVoteStatus.textContent = Math.ceil(ep.timeLeft) + 's • ' + ep.totalVotes + ' oy';
            els.eventVoteStatus.className = 'event-vote-status voting';
          } else if (ep.phase === 'cooldown') {
            els.eventVoteStatus.textContent = 'Bekleme ' + Math.ceil(ep.cooldownLeft) + 's';
            els.eventVoteStatus.className = 'event-vote-status cooldown';
          } else {
            els.eventVoteStatus.textContent = 'Komut yaz!';
            els.eventVoteStatus.className = 'event-vote-status ready';
          }
        }
        if (els.eventTimerFill) {
          var evPct = 0;
          if (ep.phase === 'voting' && ep.duration > 0) {
            evPct = Math.max(0, Math.min(100, (ep.timeLeft / ep.duration) * 100));
          } else if (ep.phase === 'cooldown' && ep.cooldownDuration > 0) {
            evPct = Math.max(0, Math.min(100, (ep.cooldownLeft / ep.cooldownDuration) * 100));
          }
          els.eventTimerFill.style.width = evPct + '%';
          els.eventTimerFill.classList.toggle('cooldown', ep.phase === 'cooldown');
          els.eventTimerFill.classList.toggle('voting', ep.phase === 'voting');
        }
        var evCounts = ep.counts || {};
        var isCooling = ep.phase === 'cooldown';
        for (var eIdx = 0; eIdx < eventChipEls.length; eIdx++) {
          var ce = eventChipEls[eIdx];
          var c = evCounts[ce.id] || 0;
          var sharePct = ep.totalVotes > 0 ? Math.round((c / ep.totalVotes) * 100) : 0;
          ce.count.textContent = String(c);
          ce.fill.style.width = sharePct + '%';
          ce.root.classList.toggle('leading', !isCooling && ep.leaderId === ce.id && c > 0);
          ce.root.classList.toggle('cooldown', isCooling);
        }
      }
    }

    function showToast(message, variant) {
      if (!els.hudToast) return;
      els.hudToast.textContent = message;
      els.hudToast.className = 'hud-toast ' + (variant || 'info');
      if (toastTimer) {
        global.clearTimeout(toastTimer);
      }
      toastTimer = global.setTimeout(function () {
        if (els.hudToast) {
          els.hudToast.classList.add('hidden');
        }
      }, 2400);
    }

    function updateMenuStats(bestScore, dailyBest, dailyDate) {
      if (els.menuBestScore) els.menuBestScore.textContent = String(bestScore || 0);
      if (els.menuDailyBest) els.menuDailyBest.textContent = String(dailyBest || 0);
      if (els.menuDailyDate) els.menuDailyDate.textContent = dailyDate || '';
    }

    function showEndOverlay(summary) {
      if (els.endTitle) els.endTitle.textContent = summary.title || 'KULE ÇÖKTÜ!';
      if (els.endSubtitle) els.endSubtitle.textContent = summary.subtitle || '';
      if (els.endScore) els.endScore.textContent = String(summary.score || 0);
      if (els.endRound) els.endRound.textContent = String(summary.round || 1);
      if (els.endBest) els.endBest.textContent = String(summary.bestScore || 0);
      if (els.endDifficulty && summary.difficultyLabel) {
        els.endDifficulty.textContent = summary.difficultyLabel;
      }
      if (els.endNewRecord) els.endNewRecord.classList.toggle('hidden', !summary.isNewRecord);
      if (els.endReplayPill) els.endReplayPill.classList.toggle('hidden', !summary.replayActive);
      showScreen('end');
    }

    function setTouchVisible(visible) {
      if (els.touchControls) {
        els.touchControls.classList.toggle('hidden', !visible);
      }
      if (document.body) {
        document.body.classList.toggle('touch-active', !!visible);
      }
    }

    function setRotateVisible(visible) {
      if (els.rotateOverlay) {
        els.rotateOverlay.classList.toggle('hidden', !visible);
      }
    }

    function setLowFxPromptVisible(visible) {
      if (els.lowFxPrompt) {
        els.lowFxPrompt.classList.toggle('hidden', !visible);
      }
    }

    function fallbackCopyText(text, successMsg) {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        ta.style.top = '0';
        document.body.appendChild(ta);
        ta.select();
        ta.setSelectionRange(0, text.length);
        var ok = false;
        try {
          ok = document.execCommand('copy');
        } catch (err) {
          ok = false;
        }
        document.body.removeChild(ta);
        showToast(ok ? successMsg : 'Kopyalanamadı — metni elle seçip kopyala', ok ? 'win' : 'danger');
      } catch (err2) {
        showToast('Kopyalanamadı — metni elle seçip kopyala', 'danger');
      }
    }

    function copyTextToClipboard(text, successMsg) {
      var val = String(text || '');
      if (!val) return;
      if (global.navigator && global.navigator.clipboard && global.navigator.clipboard.writeText) {
        global.navigator.clipboard.writeText(val).then(
          function () {
            showToast(successMsg, 'win');
          },
          function () {
            fallbackCopyText(val, successMsg);
          }
        );
      } else {
        fallbackCopyText(val, successMsg);
      }
    }

    function sanitizeKickSlugForApi(raw) {
      var s = String(raw || '').trim();
      s = s.replace(/^https?:\/\/(www\.)?kick\.com\//i, '');
      s = s.replace(/^@+/, '');
      s = s.split(/[/?#\s]/)[0] || '';
      return s.replace(/[^a-zA-Z0-9_-]/g, '');
    }

    function updateKickApiHelper() {
      var rawVal = els.guideKickSlug ? els.guideKickSlug.value : '';
      var slug = sanitizeKickSlugForApi(rawVal);
      var isNumericId = /^\d{4,}$/.test(slug);
      var displaySlug = !slug || isNumericId ? 'kanaladi' : slug;
      if (els.guideKickApiUrl) {
        els.guideKickApiUrl.textContent = 'https://kick.com/api/v2/channels/' + displaySlug;
      }
      if (els.guideKickHelperNote) {
        if (isNumericId) {
          els.guideKickHelperNote.textContent =
            'Girdiğin sayı (' + slug + ') zaten bir Chatroom ID gibi görünüyor! Bunu doğrudan Kick kanal kutusuna yazabilirsin.';
        } else if (slug) {
          els.guideKickHelperNote.textContent =
            '"API Sayfasını Aç" ile açılan metinde "chatroom":{"id":123456} sayısını bul ve kanal kutusuna yapıştır.';
        } else {
          els.guideKickHelperNote.textContent =
            'Kanal adını yaz, API sayfasını aç ve açılan sayfada "chatroom":{"id":123456} sayısını al.';
        }
      }
      return { slug: slug, isNumericId: isNumericId };
    }

    function buildObsPreviewUrl() {
      var loc = global.location;
      var base =
        loc && (loc.protocol === 'http:' || loc.protocol === 'https:')
          ? loc.origin + loc.pathname
          : 'https://SENIN-SITEN.vercel.app/';
      var qs = new URLSearchParams();
      qs.set('obs', '1');

      var rawCh = settingsOpen
        ? (els.setChannel && els.setChannel.value) || (els.twitchInput && els.twitchInput.value) || ''
        : (els.twitchInput && els.twitchInput.value) || (els.setChannel && els.setChannel.value) || '';
      var rawBr = settingsOpen
        ? (els.setBridge && els.setBridge.value) || (els.chatBridgeInput && els.chatBridgeInput.value) || ''
        : (els.chatBridgeInput && els.chatBridgeInput.value) || (els.setBridge && els.setBridge.value) || '';

      var cleanCh = YigYik.Chat
        ? YigYik.Chat.sanitizeChannel(rawCh, selectedPlatform)
        : String(rawCh || '').trim();
      var cleanBr = YigYik.Chat
        ? YigYik.Chat.sanitizeBridgeUrl(rawBr)
        : String(rawBr || '').trim();

      if (cleanCh || (selectedPlatform !== 'twitch' && cleanBr)) {
        qs.set('platform', selectedPlatform);
        if (cleanCh) qs.set('channel', cleanCh);
        if (selectedPlatform !== 'twitch' && cleanBr) qs.set('bridge', cleanBr);
      }
      if (selectedDifficulty && selectedDifficulty !== 'medium') {
        qs.set('difficulty', selectedDifficulty);
      }
      return base + '?' + qs.toString();
    }

    function updateObsPreviewUrl() {
      if (els.guideObsUrl) {
        els.guideObsUrl.textContent = buildObsPreviewUrl();
      }
    }

    function setGuideTab(tab) {
      var target = String(tab || '').toLowerCase();
      if (target !== 'kick' && target !== 'tiktok' && target !== 'obs') {
        target = 'twitch';
      }
      activeGuideTab = target;

      var entries = [
        { id: 'twitch', btn: els.guideTabTwitch, panel: els.guidePanelTwitch },
        { id: 'kick', btn: els.guideTabKick, panel: els.guidePanelKick },
        { id: 'tiktok', btn: els.guideTabTiktok, panel: els.guidePanelTiktok },
        { id: 'obs', btn: els.guideTabObs, panel: els.guidePanelObs }
      ];
      for (var i = 0; i < entries.length; i++) {
        var isActive = entries[i].id === target;
        if (entries[i].btn) {
          entries[i].btn.classList.toggle('active', isActive);
          entries[i].btn.setAttribute('aria-selected', isActive ? 'true' : 'false');
        }
        if (entries[i].panel) {
          entries[i].panel.classList.toggle('hidden', !isActive);
        }
      }

      if (target === 'kick' && els.guideKickSlug && !els.guideKickSlug.value.trim()) {
        var existingCh =
          (els.twitchInput && els.twitchInput.value) ||
          (els.setChannel && els.setChannel.value) ||
          '';
        var cleanExisting = sanitizeKickSlugForApi(existingCh);
        if (cleanExisting && !/^\d{4,}$/.test(cleanExisting)) {
          els.guideKickSlug.value = cleanExisting;
        }
      }
      updateKickApiHelper();
      updateObsPreviewUrl();
    }

    function setChatGuideOpen(open, initialTab) {
      var nextOpen = !!open;
      var wasOpen = chatGuideOpen;
      chatGuideOpen = nextOpen;
      if (els.chatGuideOverlay) {
        els.chatGuideOverlay.classList.toggle('hidden', !nextOpen);
      }
      if (nextOpen) {
        setGuideTab(initialTab || selectedPlatform || 'twitch');
      }
      if (nextOpen && !wasOpen && h.onOpenChatGuide) {
        h.onOpenChatGuide();
      } else if (!nextOpen && wasOpen && h.onCloseChatGuide) {
        h.onCloseChatGuide();
      }
    }

    function setSelectedDifficulty(difficulty) {
      var diffId =
        typeof YigYik.sanitizeDifficulty === 'function'
          ? YigYik.sanitizeDifficulty(difficulty)
          : 'medium';
      var diffCfg =
        typeof YigYik.getDifficultyConfig === 'function'
          ? YigYik.getDifficultyConfig(diffId)
          : null;
      selectedDifficulty = diffId;

      var btns = [
        { el: els.diffBtnEasy, id: 'easy' },
        { el: els.diffBtnMedium, id: 'medium' },
        { el: els.diffBtnHard, id: 'hard' }
      ];
      for (var i = 0; i < btns.length; i++) {
        var btn = btns[i].el;
        if (!btn) continue;
        var active = btns[i].id === diffId;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }

      if (els.setDifficulty && els.setDifficulty.value !== diffId) {
        els.setDifficulty.value = diffId;
      }
      if (els.diffSummaryText && diffCfg && diffCfg.summary) {
        els.diffSummaryText.textContent = diffCfg.summary;
      }
      updateObsPreviewUrl();
    }

    function updateClearButtonsState() {
      var meta = PLATFORM_META[selectedPlatform] || PLATFORM_META.twitch;
      var hasCh = Boolean(
        (els.twitchInput && els.twitchInput.value.trim()) ||
        (els.setChannel && els.setChannel.value.trim())
      );
      var hasBr = Boolean(
        meta.showBridge &&
        ((els.chatBridgeInput && els.chatBridgeInput.value.trim()) ||
          (els.setBridge && els.setBridge.value.trim()))
      );
      var hasVal = hasCh || hasBr;
      if (els.btnMenuClearChat) els.btnMenuClearChat.disabled = !hasVal;
      if (els.btnSetClearChat) els.btnSetClearChat.disabled = !hasVal;
    }

    function setChatInputs(channelVal, bridgeVal) {
      var ch = String(channelVal || '');
      var br = selectedPlatform === 'twitch' ? '' : String(bridgeVal || '');
      if (els.twitchInput) els.twitchInput.value = ch;
      if (els.setChannel) els.setChannel.value = ch;
      if (els.chatBridgeInput) els.chatBridgeInput.value = br;
      if (els.setBridge) els.setBridge.value = br;
      updateClearButtonsState();
      updateObsPreviewUrl();
    }

    function setSelectedPlatform(platform) {
      selectedPlatform = normalizePlatform(platform);
      var meta = PLATFORM_META[selectedPlatform] || PLATFORM_META.twitch;

      var tabs = [
        { el: els.platBtnTwitch, id: 'twitch' },
        { el: els.platBtnKick, id: 'kick' },
        { el: els.platBtnTiktok, id: 'tiktok' }
      ];
      for (var i = 0; i < tabs.length; i++) {
        var btn = tabs[i].el;
        if (!btn) continue;
        var active = tabs[i].id === selectedPlatform;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      }

      if (els.setPlatform && els.setPlatform.value !== selectedPlatform) {
        els.setPlatform.value = selectedPlatform;
      }
      if (els.twitchInput) {
        els.twitchInput.placeholder = meta.placeholder;
      }
      if (els.setChannel) {
        els.setChannel.placeholder = meta.placeholder;
      }
      if (els.chatPlatformHint) {
        els.chatPlatformHint.textContent = meta.hint;
      }
      if (els.btnMenuChatGuideLabel) {
        els.btnMenuChatGuideLabel.textContent = meta.label + ' Nasıl Bağlanır?';
      }
      if (els.btnSetChatGuideLabel) {
        els.btnSetChatGuideLabel.textContent = meta.label + ' Rehberi';
      }
      if (els.menuBridgeRow) {
        els.menuBridgeRow.classList.toggle('hidden', !meta.showBridge);
      }
      if (els.setBridgeRow) {
        els.setBridgeRow.classList.toggle('hidden', !meta.showBridge);
      }
      if (els.chatBridgeInput) {
        els.chatBridgeInput.placeholder = meta.bridgePlaceholder;
      }
      if (els.setBridge) {
        els.setBridge.placeholder = meta.bridgePlaceholder;
      }
      updateClearButtonsState();
      updateObsPreviewUrl();
    }

    function syncSettingsControls(cfg) {
      if (els.setSound) els.setSound.checked = !!cfg.sound;
      if (els.setStreamer) els.setStreamer.checked = !!cfg.streamerMode;
      if (els.setLowFx) els.setLowFx.checked = !!cfg.lowFx;
      if (els.setHitbox) els.setHitbox.checked = !!cfg.showHitboxes;
      if (els.setTouch) els.setTouch.value = cfg.touchMode || 'auto';
      setSelectedDifficulty(cfg.difficulty || 'medium');
      setSelectedPlatform(cfg.platform || 'twitch');
      setChatInputs(
        cfg.channel !== undefined ? cfg.channel : '',
        cfg.bridgeUrl !== undefined ? cfg.bridgeUrl : ''
      );
      document.body.classList.toggle('streamer-mode', !!cfg.streamerMode);
      updateObsPreviewUrl();
    }

    function setFullscreenSupported(supported) {
      if (els.btnFullscreen) els.btnFullscreen.classList.toggle('hidden', !supported);
      if (els.btnMenuFullscreen) els.btnMenuFullscreen.classList.toggle('hidden', !supported);
    }

    function bindHoldButton(el, onStateChange) {
      if (!el) return;
      function down(ev) {
        ev.preventDefault();
        el.classList.add('pressed');
        onStateChange(true);
      }
      function up(ev) {
        if (ev) ev.preventDefault();
        el.classList.remove('pressed');
        onStateChange(false);
      }
      el.addEventListener('pointerdown', down);
      el.addEventListener('pointerup', up);
      el.addEventListener('pointercancel', up);
      el.addEventListener('pointerleave', up);
    }

    function bindEvents() {
      var diffButtons = [els.diffBtnEasy, els.diffBtnMedium, els.diffBtnHard];
      for (var di = 0; di < diffButtons.length; di++) {
        (function (btn) {
          if (!btn) return;
          btn.addEventListener('click', function () {
            var d = btn.getAttribute('data-difficulty') || 'medium';
            setSelectedDifficulty(d);
            if (h.onSettingChange) h.onSettingChange('difficulty', d);
          });
        })(diffButtons[di]);
      }

      if (els.btnPlayNormal) {
        els.btnPlayNormal.addEventListener('click', function () {
          if (h.onStartNormal) h.onStartNormal();
        });
      }
      if (els.btnPlayDaily) {
        els.btnPlayDaily.addEventListener('click', function () {
          if (h.onStartDaily) h.onStartDaily();
        });
      }
      function triggerMenuChatStart() {
        var ch = els.twitchInput ? els.twitchInput.value : '';
        var bridge = els.chatBridgeInput ? els.chatBridgeInput.value : '';
        if (els.setChannel) els.setChannel.value = ch;
        if (els.setBridge) els.setBridge.value = bridge;
        if (h.onStartChat) {
          h.onStartChat({
            platform: selectedPlatform,
            channel: ch,
            bridgeUrl: bridge
          });
        }
      }

      var platButtons = [els.platBtnTwitch, els.platBtnKick, els.platBtnTiktok];
      for (var pi = 0; pi < platButtons.length; pi++) {
        (function (btn) {
          if (!btn) return;
          btn.addEventListener('click', function () {
            var p = btn.getAttribute('data-platform') || 'twitch';
            setSelectedPlatform(p);
            if (h.onSettingChange) h.onSettingChange('platform', selectedPlatform);
          });
        })(platButtons[pi]);
      }

      if (els.btnMenuClearChat) {
        els.btnMenuClearChat.addEventListener('click', function () {
          if (h.onClearChatInputs) h.onClearChatInputs(selectedPlatform);
        });
      }
      if (els.btnPlayChat) {
        els.btnPlayChat.addEventListener('click', triggerMenuChatStart);
      }
      if (els.twitchInput) {
        els.twitchInput.addEventListener('input', function () {
          if (els.setChannel) els.setChannel.value = els.twitchInput.value;
          if (h.onSettingChange) h.onSettingChange('channel', els.twitchInput.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.twitchInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerMenuChatStart();
          }
        });
      }
      if (els.chatBridgeInput) {
        els.chatBridgeInput.addEventListener('input', function () {
          if (els.setBridge) els.setBridge.value = els.chatBridgeInput.value;
          if (h.onSettingChange) h.onSettingChange('bridgeUrl', els.chatBridgeInput.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.chatBridgeInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerMenuChatStart();
          }
        });
      }

      if (els.btnMenuChatGuide) {
        els.btnMenuChatGuide.addEventListener('click', function () {
          setChatGuideOpen(true, selectedPlatform);
        });
      }
      if (els.btnMenuObsGuide) {
        els.btnMenuObsGuide.addEventListener('click', function () {
          setChatGuideOpen(true, 'obs');
        });
      }
      if (els.btnSetChatGuide) {
        els.btnSetChatGuide.addEventListener('click', function () {
          setChatGuideOpen(true, selectedPlatform);
        });
      }
      if (els.btnHudChatGuide) {
        els.btnHudChatGuide.addEventListener('click', function (ev) {
          ev.stopPropagation();
          setChatGuideOpen(true, lastChatPlatform || selectedPlatform);
        });
      }
      if (els.btnGuideClose) {
        els.btnGuideClose.addEventListener('click', function () {
          setChatGuideOpen(false);
        });
      }
      if (els.chatGuideOverlay) {
        els.chatGuideOverlay.addEventListener('click', function (ev) {
          if (ev.target === els.chatGuideOverlay) {
            setChatGuideOpen(false);
          }
        });
      }

      var guideTabs = [els.guideTabTwitch, els.guideTabKick, els.guideTabTiktok, els.guideTabObs];
      for (var gt = 0; gt < guideTabs.length; gt++) {
        (function (btn) {
          if (!btn) return;
          btn.addEventListener('click', function () {
            var tab = btn.getAttribute('data-guide-tab') || 'twitch';
            setGuideTab(tab);
          });
        })(guideTabs[gt]);
      }

      if (els.guideKickSlug) {
        els.guideKickSlug.addEventListener('input', updateKickApiHelper);
      }
      if (els.btnGuideKickOpen) {
        els.btnGuideKickOpen.addEventListener('click', function () {
          var info = updateKickApiHelper();
          if (!info.slug) {
            showToast('Lütfen önce Kick kanal adını yaz', 'danger');
            return;
          }
          if (info.isNumericId) {
            showToast('Bu zaten Chatroom ID! Doğrudan Kick kutusuna yazabilirsin.', 'info');
            return;
          }
          var apiUrl = 'https://kick.com/api/v2/channels/' + info.slug;
          var win = global.open(apiUrl, '_blank', 'noopener,noreferrer');
          if (!win) {
            copyTextToClipboard(apiUrl, 'Pop-up engellendi; API linki kopyalandı!');
          }
        });
      }
      if (els.btnGuideKickCopy) {
        els.btnGuideKickCopy.addEventListener('click', function () {
          updateKickApiHelper();
          var apiUrl = els.guideKickApiUrl ? els.guideKickApiUrl.textContent : '';
          copyTextToClipboard(apiUrl, 'Kick API linki kopyalandı!');
        });
      }

      function applyGuidePlatformAndFocus(plat) {
        setSelectedPlatform(plat);
        if (h.onSettingChange) h.onSettingChange('platform', plat);
        setChatGuideOpen(false);
        var focusTarget = null;
        if (settingsOpen && els.setChannel) {
          focusTarget = els.setChannel;
        } else if (
          els.menuOverlay &&
          !els.menuOverlay.classList.contains('hidden') &&
          els.twitchInput
        ) {
          focusTarget = els.twitchInput;
        }
        if (focusTarget) {
          try {
            focusTarget.focus();
          } catch (err) {
            // Ignore focus error
          }
        }
      }

      if (els.btnGuideApplyTwitch) {
        els.btnGuideApplyTwitch.addEventListener('click', function () {
          applyGuidePlatformAndFocus('twitch');
        });
      }
      if (els.btnGuideApplyKick) {
        els.btnGuideApplyKick.addEventListener('click', function () {
          applyGuidePlatformAndFocus('kick');
        });
      }
      if (els.btnGuideApplyTiktok) {
        els.btnGuideApplyTiktok.addEventListener('click', function () {
          applyGuidePlatformAndFocus('tiktok');
        });
      }
      if (els.btnGuideFillTiktok) {
        els.btnGuideFillTiktok.addEventListener('click', function () {
          var defaultBridge = 'ws://localhost:21213';
          setSelectedPlatform('tiktok');
          if (h.onSettingChange) {
            h.onSettingChange('platform', 'tiktok');
          }
          if (els.chatBridgeInput) els.chatBridgeInput.value = defaultBridge;
          if (els.setBridge) els.setBridge.value = defaultBridge;
          if (h.onSettingChange) {
            h.onSettingChange('bridgeUrl', defaultBridge);
          }
          updateClearButtonsState();
          updateObsPreviewUrl();
          showToast('TikFinity köprü adresi dolduruldu!', 'win');
        });
      }
      if (els.btnGuideCopyObs) {
        els.btnGuideCopyObs.addEventListener('click', function () {
          copyTextToClipboard(buildObsPreviewUrl(), 'OBS tarayıcı kaynağı linki kopyalandı!');
        });
      }

      if (els.btnSound) {
        els.btnSound.addEventListener('click', function () {
          if (h.onToggleSound) h.onToggleSound();
        });
      }
      if (els.btnFullscreen) {
        els.btnFullscreen.addEventListener('click', function () {
          if (h.onToggleFullscreen) h.onToggleFullscreen();
        });
      }
      if (els.btnMenuFullscreen) {
        els.btnMenuFullscreen.addEventListener('click', function () {
          if (h.onToggleFullscreen) h.onToggleFullscreen();
        });
      }
      if (els.btnSettings) {
        els.btnSettings.addEventListener('click', function () {
          if (h.onOpenSettings) h.onOpenSettings();
        });
      }
      if (els.btnMenuSettings) {
        els.btnMenuSettings.addEventListener('click', function () {
          if (h.onOpenSettings) h.onOpenSettings();
        });
      }
      if (els.btnSettingsClose) {
        els.btnSettingsClose.addEventListener('click', function () {
          if (h.onCloseSettings) h.onCloseSettings();
        });
      }
      if (els.btnPause) {
        els.btnPause.addEventListener('click', function () {
          if (h.onTogglePause) h.onTogglePause();
        });
      }
      if (els.btnResume) {
        els.btnResume.addEventListener('click', function () {
          if (h.onResume) h.onResume();
        });
      }
      if (els.btnRestart) {
        els.btnRestart.addEventListener('click', function () {
          if (h.onRestart) h.onRestart();
        });
      }
      if (els.btnPauseMenu) {
        els.btnPauseMenu.addEventListener('click', function () {
          if (h.onGoMenu) h.onGoMenu();
        });
      }
      if (els.btnPlayAgain) {
        els.btnPlayAgain.addEventListener('click', function () {
          if (h.onRestart) h.onRestart();
        });
      }
      if (els.btnEndMenu) {
        els.btnEndMenu.addEventListener('click', function () {
          if (h.onGoMenu) h.onGoMenu();
        });
      }
      if (els.btnIgnoreRotate) {
        els.btnIgnoreRotate.addEventListener('click', function () {
          if (h.onIgnoreRotate) h.onIgnoreRotate();
        });
      }
      if (els.btnEnableLowFx) {
        els.btnEnableLowFx.addEventListener('click', function () {
          if (h.onEnableLowFx) h.onEnableLowFx();
        });
      }
      if (els.btnDismissLowFx) {
        els.btnDismissLowFx.addEventListener('click', function () {
          setLowFxPromptVisible(false);
        });
      }

      // Settings changes
      if (els.setSound) {
        els.setSound.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('sound', els.setSound.checked);
        });
      }
      if (els.setStreamer) {
        els.setStreamer.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('streamerMode', els.setStreamer.checked);
        });
      }
      if (els.setLowFx) {
        els.setLowFx.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('lowFx', els.setLowFx.checked);
        });
      }
      if (els.setHitbox) {
        els.setHitbox.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('showHitboxes', els.setHitbox.checked);
        });
      }
      if (els.setDifficulty) {
        els.setDifficulty.addEventListener('change', function () {
          setSelectedDifficulty(els.setDifficulty.value);
          if (h.onSettingChange) h.onSettingChange('difficulty', els.setDifficulty.value);
        });
      }
      if (els.setTouch) {
        els.setTouch.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('touchMode', els.setTouch.value);
        });
      }
      function triggerSettingsConnect() {
        var ch = els.setChannel ? els.setChannel.value : '';
        var bridge = els.setBridge ? els.setBridge.value : '';
        if (els.twitchInput) els.twitchInput.value = ch;
        if (els.chatBridgeInput) els.chatBridgeInput.value = bridge;
        if (h.onConnectChat) {
          h.onConnectChat({
            platform: selectedPlatform,
            channel: ch,
            bridgeUrl: bridge
          });
        }
      }

      if (els.setPlatform) {
        els.setPlatform.addEventListener('change', function () {
          setSelectedPlatform(els.setPlatform.value);
          if (h.onSettingChange) h.onSettingChange('platform', selectedPlatform);
        });
      }
      if (els.setBridge) {
        els.setBridge.addEventListener('input', function () {
          if (els.chatBridgeInput) els.chatBridgeInput.value = els.setBridge.value;
          if (h.onSettingChange) h.onSettingChange('bridgeUrl', els.setBridge.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.setBridge.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerSettingsConnect();
          }
        });
      }
      if (els.setChannel) {
        els.setChannel.addEventListener('input', function () {
          if (els.twitchInput) els.twitchInput.value = els.setChannel.value;
          if (h.onSettingChange) h.onSettingChange('channel', els.setChannel.value);
          updateClearButtonsState();
          updateObsPreviewUrl();
        });
        els.setChannel.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            triggerSettingsConnect();
          }
        });
      }
      if (els.btnSetClearChat) {
        els.btnSetClearChat.addEventListener('click', function () {
          if (h.onClearChatInputs) h.onClearChatInputs(selectedPlatform);
        });
      }
      if (els.btnSetConnect) {
        els.btnSetConnect.addEventListener('click', triggerSettingsConnect);
      }
      if (els.btnSetDisconnect) {
        els.btnSetDisconnect.addEventListener('click', function () {
          if (h.onDisconnectChat) h.onDisconnectChat();
        });
      }

      // Touch buttons
      bindHoldButton(els.touchLeft, function (active) {
        if (h.onTouchMove) h.onTouchMove('left', active);
      });
      bindHoldButton(els.touchRight, function (active) {
        if (h.onTouchMove) h.onTouchMove('right', active);
      });
      bindHoldButton(els.touchRotL, function (active) {
        if (h.onTouchRotate) h.onTouchRotate(-1, active);
      });
      bindHoldButton(els.touchRotR, function (active) {
        if (h.onTouchRotate) h.onTouchRotate(1, active);
      });
      if (els.touchDrop) {
        els.touchDrop.addEventListener('pointerdown', function (ev) {
          ev.preventDefault();
          els.touchDrop.classList.add('pressed');
          if (h.onDropAction) h.onDropAction();
        });
        els.touchDrop.addEventListener('pointerup', function () {
          els.touchDrop.classList.remove('pressed');
        });
        els.touchDrop.addEventListener('pointercancel', function () {
          els.touchDrop.classList.remove('pressed');
        });
      }
    }

    return {
      populateIcons: populateIcons,
      bindEvents: bindEvents,
      setLoadingProgress: setLoadingProgress,
      hideLoading: hideLoading,
      showScreen: showScreen,
      setSettingsOpen: setSettingsOpen,
      setChatGuideOpen: setChatGuideOpen,
      isChatGuideOpen: function () {
        return chatGuideOpen;
      },
      isSettingsOpen: function () {
        return settingsOpen;
      },
      setSelectedDifficulty: setSelectedDifficulty,
      setSelectedPlatform: setSelectedPlatform,
      setChatInputs: setChatInputs,
      updateLives: updateLives,
      updateSoundIcon: updateSoundIcon,
      updateHud: updateHud,
      updateChatStatus: updateChatStatus,
      updateVotePanel: updateVotePanel,
      showToast: showToast,
      updateMenuStats: updateMenuStats,
      showEndOverlay: showEndOverlay,
      setTouchVisible: setTouchVisible,
      setRotateVisible: setRotateVisible,
      setLowFxPromptVisible: setLowFxPromptVisible,
      syncSettingsControls: syncSettingsControls,
      setFullscreenSupported: setFullscreenSupported
    };
  }

  YigYik.UI = {
    createUI: createUI
  };
})(window);

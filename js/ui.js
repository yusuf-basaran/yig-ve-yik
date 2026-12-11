(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var Art = YigYik.Art;

  function $(id) {
    return document.getElementById(id);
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

    var els = {
      loadingScreen: $('loading-screen'),
      loadingBarFill: $('loading-bar-fill'),
      loadingStatusText: $('loading-status-text'),

      hud: $('hud'),
      hudHearts: $('hud-hearts'),
      hudRound: $('hud-round'),
      hudScore: $('hud-score'),
      hudBest: $('hud-best'),
      hudSeedPill: $('hud-seed-pill'),
      hudTimerIcon: $('hud-timer-icon'),
      hudTimerText: $('hud-timer-text'),
      hudModifiers: $('hud-modifiers'),
      chatStatus: $('chat-status'),
      chatStatusText: $('chat-status-text'),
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
      voteTimerFill: $('vote-timer-fill'),
      voteTimerText: $('vote-timer-text'),
      voteCards: $('vote-cards'),
      sabotageRuzgar: $('sab-ruzgar'),
      sabotageDeprem: $('sab-deprem'),
      sabotageAgir: $('sab-agir'),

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
      btnPlayNormal: $('btn-play-normal'),
      btnPlayDaily: $('btn-play-daily'),
      twitchInput: $('twitch-channel-input'),
      btnPlayChat: $('btn-play-chat'),
      btnMenuSettings: $('btn-menu-settings'),
      btnMenuFullscreen: $('btn-menu-fullscreen'),

      settingsOverlay: $('settings-overlay'),
      setSound: $('set-sound'),
      setStreamer: $('set-streamer'),
      setLowFx: $('set-lowfx'),
      setHitbox: $('set-hitbox'),
      setTouch: $('set-touch'),
      setChannel: $('set-channel'),
      btnSetConnect: $('btn-set-connect'),
      btnSetDisconnect: $('btn-set-disconnect'),
      btnSettingsClose: $('btn-settings-close'),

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
      endNewRecord: $('end-new-record'),
      endRecordStar: $('end-record-star'),
      endReplayPill: $('end-replay-pill'),
      btnPlayAgain: $('btn-play-again'),
      btnEndMenu: $('btn-end-menu'),

      lowFxPrompt: $('low-fx-prompt'),
      btnEnableLowFx: $('btn-enable-lowfx'),
      btnDismissLowFx: $('btn-dismiss-lowfx')
    };

    function populateIcons() {
      var uris = Art.dataUris;
      if (els.menuLogo && uris.logo) els.menuLogo.src = uris.logo;
      if (els.hudTimerIcon && uris.icon_timer) els.hudTimerIcon.src = uris.icon_timer;
      if (els.btnSettingsIcon && uris.icon_settings) els.btnSettingsIcon.src = uris.icon_settings;
      if (els.voteIcon && uris.icon_vote) els.voteIcon.src = uris.icon_vote;
      if (els.menuTrophyIcon && uris.icon_trophy) els.menuTrophyIcon.src = uris.icon_trophy;
      if (els.menuStarIcon && uris.icon_star) els.menuStarIcon.src = uris.icon_star;
      if (els.menuChatIcon && uris.icon_chat) els.menuChatIcon.src = uris.icon_chat;
      if (els.endRecordStar && uris.icon_star) els.endRecordStar.src = uris.icon_star;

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
      if (els.settingsOverlay) {
        els.settingsOverlay.classList.toggle('hidden', !open);
      }
    }

    function updateLives(lives, maxLives) {
      if (!els.hudHearts) return;
      var imgs = els.hudHearts.querySelectorAll('img');
      for (var i = 0; i < imgs.length; i++) {
        var alive = i < lives;
        imgs[i].src = alive ? Art.dataUris.icon_heart : Art.dataUris.icon_heart_empty;
        imgs[i].classList.toggle('lost', !alive);
        if (i >= (maxLives || 3)) {
          imgs[i].style.display = 'none';
        }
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
        if (data.quakeActive) tags.push('<span class="mod-chip quake">Deprem!</span>');
        if (data.heavyQueued) tags.push('<span class="mod-chip heavy">Ağır Eşya!</span>');
        els.hudModifiers.innerHTML = tags.join('');
      }
    }

    function updateChatStatus(status, detail) {
      if (!els.chatStatus || !els.chatStatusText) return;
      if (status === 'idle') {
        els.chatStatus.className = 'chat-pill status-idle hidden';
        els.chatStatusText.textContent = 'Sohbet: Kapalı';
        return;
      }
      els.chatStatus.className = 'chat-pill status-' + status;
      var label = 'Sohbet: Kapalı';
      if (status === 'connecting') label = 'Bağlanıyor...';
      else if (status === 'connected') label = 'Canlı ' + (detail || '');
      else if (status === 'reconnecting') label = 'Yeniden bağlanıyor (' + (detail || '...') + ')';
      else if (status === 'error') label = 'Bağlantı hatası';
      els.chatStatusText.textContent = label;
    }

    function updateVotePanel(visible, poll) {
      if (!els.votePanel) return;
      els.votePanel.classList.toggle('hidden', !visible);
      if (!visible || !poll) return;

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

      if (poll.cooldowns) {
        updateCooldownChip(els.sabotageRuzgar, '!ruzgar', poll.cooldowns.ruzgar);
        updateCooldownChip(els.sabotageDeprem, '!deprem', poll.cooldowns.deprem);
        updateCooldownChip(els.sabotageAgir, '!agir', poll.cooldowns.agir);
      }
    }

    function updateCooldownChip(el, label, cd) {
      if (!el) return;
      var ready = !cd || cd <= 0;
      el.textContent = ready ? label + ' Hazır' : label + ' ' + cd + 's';
      el.classList.toggle('ready', ready);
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
      if (els.endNewRecord) els.endNewRecord.classList.toggle('hidden', !summary.isNewRecord);
      if (els.endReplayPill) els.endReplayPill.classList.toggle('hidden', !summary.replayActive);
      showScreen('end');
    }

    function setTouchVisible(visible) {
      if (els.touchControls) {
        els.touchControls.classList.toggle('hidden', !visible);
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

    function syncSettingsControls(cfg) {
      if (els.setSound) els.setSound.checked = !!cfg.sound;
      if (els.setStreamer) els.setStreamer.checked = !!cfg.streamerMode;
      if (els.setLowFx) els.setLowFx.checked = !!cfg.lowFx;
      if (els.setHitbox) els.setHitbox.checked = !!cfg.showHitboxes;
      if (els.setTouch) els.setTouch.value = cfg.touchMode || 'auto';
      if (els.setChannel && cfg.channel !== undefined) els.setChannel.value = cfg.channel;
      if (els.twitchInput && cfg.channel !== undefined && !els.twitchInput.value) {
        els.twitchInput.value = cfg.channel;
      }
      document.body.classList.toggle('streamer-mode', !!cfg.streamerMode);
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
      if (els.btnPlayChat) {
        els.btnPlayChat.addEventListener('click', function () {
          var ch = els.twitchInput ? els.twitchInput.value : '';
          if (h.onStartChat) h.onStartChat(ch);
        });
      }
      if (els.twitchInput) {
        els.twitchInput.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            if (h.onStartChat) h.onStartChat(els.twitchInput.value);
          }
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
      if (els.setTouch) {
        els.setTouch.addEventListener('change', function () {
          if (h.onSettingChange) h.onSettingChange('touchMode', els.setTouch.value);
        });
      }
      if (els.btnSetConnect) {
        els.btnSetConnect.addEventListener('click', function () {
          var ch = els.setChannel ? els.setChannel.value : '';
          if (h.onConnectChat) h.onConnectChat(ch);
        });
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

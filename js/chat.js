(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var CONFIG = YigYik.CONFIG;

  var PLATFORMS = {
    twitch: { id: 'twitch', label: 'Twitch' },
    kick: { id: 'kick', label: 'Kick' },
    tiktok: { id: 'tiktok', label: 'TikTok' }
  };

  function sanitizePlatform(raw) {
    var s = String(raw || '').trim().toLowerCase();
    if (s === 'kick') return 'kick';
    if (s === 'tiktok') return 'tiktok';
    return 'twitch';
  }

  function sanitizeBridgeUrl(raw) {
    var s = String(raw || '').trim();
    if (!s) return '';
    if (/^wss?:\/\/[^\s]+$/i.test(s)) return s;
    return '';
  }

  function sanitizeChannel(raw, platform) {
    var str = String(raw || '').trim();
    if (/^wss?:\/\//i.test(str)) return '';
    str = str.replace(/^#/, '').replace(/^@/, '').toLowerCase();
    var p = sanitizePlatform(platform);
    if (p === 'kick') {
      return str.replace(/[^a-z0-9_:-]/g, '');
    }
    if (p === 'tiktok') {
      return str.replace(/[^a-z0-9_.]/g, '');
    }
    return str.replace(/[^a-z0-9_]/g, '');
  }

  function normalizeCommand(rawText) {
    return String(rawText || '')
      .trim()
      .toLowerCase()
      .replace(/ü/g, 'u')
      .replace(/ğ/g, 'g')
      .replace(/ı/g, 'i')
      .replace(/ş/g, 's')
      .replace(/ö/g, 'o')
      .replace(/ç/g, 'c');
  }

  function safeJsonParse(str) {
    if (typeof str !== 'string') return str;
    try {
      return JSON.parse(str);
    } catch (err) {
      return null;
    }
  }

  function createChatClient(callbacks) {
    var cb = callbacks || {};
    var ws = null;
    var platform = 'twitch';
    var channel = '';
    var bridgeUrl = '';
    var shouldStayConnected = false;
    var status = 'idle';
    var reconnectAttempt = 0;
    var reconnectTimer = null;
    var keepaliveTimer = null;
    var buffer = '';
    var activeRng = null;
    var connectionEpoch = 0;
    var everConnectedInSession = false;

    var pollState = {
      active: false,
      options: [],
      counts: [0, 0, 0],
      voters: Object.create(null),
      timeLeft: CONFIG.chat.voteDurationSec
    };

    var cooldowns = {
      ruzgar: 0,
      deprem: 0,
      agir: 0
    };

    function setStatus(nextStatus, detail) {
      status = nextStatus;
      if (cb.onStatusChange) {
        cb.onStatusChange(status, detail || '', platform);
      }
    }

    function clearTimers() {
      if (reconnectTimer) {
        global.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (keepaliveTimer) {
        global.clearInterval(keepaliveTimer);
        keepaliveTimer = null;
      }
    }

    function closeSocketOnly() {
      if (keepaliveTimer) {
        global.clearInterval(keepaliveTimer);
        keepaliveTimer = null;
      }
      if (ws) {
        try {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          ws.close();
        } catch (err) {
          // Ignore close cleanup error
        }
        ws = null;
      }
    }

    function scheduleReconnect(waitStatus) {
      if (reconnectTimer) {
        global.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
      if (!shouldStayConnected) return;
      var base = 1500 * Math.pow(2, reconnectAttempt);
      var jitter = Math.floor(Math.random() * 400);
      var delay = Math.min(30000, base) + jitter;
      reconnectAttempt += 1;
      setStatus(waitStatus || 'reconnecting', Math.ceil(delay / 1000) + 's');
      var capturedEpoch = connectionEpoch;
      reconnectTimer = global.setTimeout(function () {
        if (shouldStayConnected && capturedEpoch === connectionEpoch) {
          openTransport(capturedEpoch);
        }
      }, delay);
    }

    function startVoteIfNeeded() {
      if (!pollState.active) {
        startVote(activeRng);
      }
    }

    // -----------------------------------------------------------------------
    // 1. TWITCH ANONYMOUS IRC TRANSPORT
    // -----------------------------------------------------------------------
    function openTwitchSocket(epoch) {
      closeSocketOnly();
      if (!global.WebSocket) {
        setStatus('error', 'WebSocket desteklenmiyor');
        return;
      }

      setStatus('connecting', '#' + channel);
      buffer = '';

      try {
        ws = new global.WebSocket('wss://irc-ws.chat.twitch.tv:443');
      } catch (err) {
        scheduleReconnect();
        return;
      }

      ws.onopen = function () {
        if (epoch !== connectionEpoch) return;
        var anonId = 10000 + Math.floor(Math.random() * 89999);
        try {
          ws.send('PASS SCHMOOPIIE\r\n');
          ws.send('NICK justinfan' + anonId + '\r\n');
          ws.send('JOIN #' + channel + '\r\n');
        } catch (err) {
          scheduleReconnect();
        }
      };

      ws.onmessage = function (ev) {
        if (epoch !== connectionEpoch) return;
        buffer += String(ev.data || '');
        var lines = buffer.split('\r\n');
        buffer = lines.pop() || '';
        for (var i = 0; i < lines.length; i++) {
          if (lines[i]) {
            handleIrcLine(lines[i]);
          }
        }
      };

      ws.onerror = function () {};

      ws.onclose = function () {
        if (epoch !== connectionEpoch) return;
        ws = null;
        if (shouldStayConnected) {
          scheduleReconnect();
        } else {
          setStatus('idle', '');
        }
      };
    }

    function handleIrcLine(line) {
      if (line.indexOf('PING') === 0) {
        var payload = line.slice(4).trim() || ':tmi.twitch.tv';
        if (ws && ws.readyState === 1) {
          try {
            ws.send('PONG ' + payload + '\r\n');
          } catch (err) {
            // Ignore send error
          }
        }
        return;
      }

      if (
        line.indexOf(' 001 ') !== -1 ||
        (line.indexOf(' JOIN #' + channel) !== -1 && line.indexOf('PRIVMSG') === -1)
      ) {
        reconnectAttempt = 0;
        everConnectedInSession = true;
        setStatus('connected', '#' + channel);
        return;
      }

      var msgIdx = line.indexOf(' PRIVMSG ');
      if (msgIdx === -1) return;

      var prefixEnd = line.indexOf('!');
      var user = 'izleyici';
      if (line.charAt(0) === ':' && prefixEnd > 1 && prefixEnd < msgIdx) {
        user = line.slice(1, prefixEnd);
      } else {
        var bang = line.indexOf('!');
        var colon = line.lastIndexOf(':', bang);
        if (bang !== -1 && colon !== -1 && colon < bang) {
          user = line.slice(colon + 1, bang);
        }
      }

      var textIdx = line.indexOf(' :', msgIdx);
      if (textIdx === -1) return;
      var text = line.slice(textIdx + 2);
      processMessage(user, text);
    }

    // -----------------------------------------------------------------------
    // 2. KICK TRANSPORT (Bridge WS, Centrifugo, Pusher + Chatroom ID)
    // -----------------------------------------------------------------------
    function parseKickNumericId(val) {
      var m = String(val || '').match(/^(?:chatroom:)?(\d+)$/);
      return m ? m[1] : '';
    }

    function resolveKickChannelIds(slug) {
      if (!global.fetch) {
        return Promise.resolve(null);
      }
      var urls = [
        'https://kick.com/api/v2/channels/' + encodeURIComponent(slug),
        'https://kick.com/api/v1/channels/' + encodeURIComponent(slug)
      ];

      function tryNext(idx) {
        if (idx >= urls.length) return Promise.resolve(null);
        return global
          .fetch(urls[idx], { method: 'GET' })
          .then(function (res) {
            if (!res.ok) return tryNext(idx + 1);
            return res.json();
          })
          .then(function (data) {
            if (data && data.chatroom && data.chatroom.id) {
              return {
                channelId: data.id ? String(data.id) : '',
                chatroomId: String(data.chatroom.id)
              };
            }
            return tryNext(idx + 1);
          })
          .catch(function () {
            return tryNext(idx + 1);
          });
      }

      return tryNext(0);
    }

    function negotiateKickRealtime(channelId) {
      if (!global.fetch || !channelId) return Promise.resolve(null);
      return global
        .fetch('https://web.kick.com/api/v1/realtime/channels/' + encodeURIComponent(channelId) + '/chat/connection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: '{}'
        })
        .then(function (res) {
          if (!res.ok) return null;
          return res.json();
        })
        .then(function (json) {
          if (!json) return null;
          var d = json.data || json;
          if (d && d.url && d.provider === 'centrifugo') {
            return { provider: 'centrifugo', url: d.url, token: d.token || '' };
          }
          if (d && (d.key || d.app_key)) {
            return {
              provider: 'pusher',
              key: d.key || d.app_key,
              cluster: d.cluster || 'us2'
            };
          }
          return null;
        })
        .catch(function () {
          return null;
        });
    }

    function openKickRealtimeSocket(epoch, ids, descriptor) {
      closeSocketOnly();
      if (epoch !== connectionEpoch || !shouldStayConnected) return;
      if (!global.WebSocket) {
        setStatus('error', 'WebSocket desteklenmiyor');
        return;
      }

      var useCentrifugo = descriptor && descriptor.provider === 'centrifugo' && descriptor.url;
      var wsUrl;
      if (useCentrifugo) {
        wsUrl = descriptor.url;
      } else {
        var key = (descriptor && descriptor.key) || '32cbd69e4b950bf97679';
        var cluster = (descriptor && descriptor.cluster) || 'us2';
        wsUrl =
          'wss://ws-' +
          cluster +
          '.pusher.com/app/' +
          encodeURIComponent(key) +
          '?protocol=7&client=js&version=8.4.0&flash=false';
      }

      var roomLabel = channel || ('#' + ids.chatroomId);
      setStatus('connecting', roomLabel);

      try {
        ws = new global.WebSocket(wsUrl);
      } catch (err) {
        scheduleReconnect();
        return;
      }

      ws.onopen = function () {
        if (epoch !== connectionEpoch) return;
        if (useCentrifugo) {
          try {
            ws.send(JSON.stringify({ connect: { token: descriptor.token || '' }, id: 1 }));
            ws.send(
              JSON.stringify({
                subscribe: { channel: 'chatrooms.' + ids.chatroomId + '.v2', flag: 1 },
                id: 2
              })
            );
            everConnectedInSession = true;
            reconnectAttempt = 0;
            setStatus('connected', roomLabel);
          } catch (err) {
            scheduleReconnect();
          }
          return;
        }

        // Pusher subscribe & 30s heartbeat
        try {
          ws.send(
            JSON.stringify({
              event: 'pusher:subscribe',
              data: { auth: '', channel: 'chatrooms.' + ids.chatroomId + '.v2' }
            })
          );
          if (ids.channelId) {
            ws.send(
              JSON.stringify({
                event: 'pusher:subscribe',
                data: { auth: '', channel: 'channel.' + ids.channelId }
              })
            );
          }
        } catch (err) {
          scheduleReconnect();
        }

        keepaliveTimer = global.setInterval(function () {
          if (ws && ws.readyState === 1) {
            try {
              ws.send(JSON.stringify({ event: 'pusher:ping', data: {} }));
            } catch (err) {
              // Ignore ping failure
            }
          }
        }, 30000);
      };

      ws.onmessage = function (ev) {
        if (epoch !== connectionEpoch) return;
        handleRawMessage(ev.data, roomLabel);
      };

      ws.onerror = function () {};

      ws.onclose = function () {
        if (epoch !== connectionEpoch) return;
        if (keepaliveTimer) {
          global.clearInterval(keepaliveTimer);
          keepaliveTimer = null;
        }
        ws = null;
        if (shouldStayConnected) {
          scheduleReconnect();
        } else {
          setStatus('idle', '');
        }
      };
    }

    function startKickTransport(epoch) {
      if (bridgeUrl) {
        openJsonBridgeSocket(epoch, bridgeUrl, channel || 'Kick Köprü', 'reconnecting');
        return;
      }

      var directId = parseKickNumericId(channel);
      if (directId) {
        openKickRealtimeSocket(epoch, { chatroomId: directId, channelId: '' }, null);
        return;
      }

      setStatus('connecting', channel);
      resolveKickChannelIds(channel).then(function (ids) {
        if (epoch !== connectionEpoch || !shouldStayConnected) return;
        if (!ids || !ids.chatroomId) {
          // Cloudflare/CORS blocked browser slug lookup; stay safe without spinning forever
          setStatus('cors_hint', 'Chatroom ID veya WS Köprüsü gerekli');
          return;
        }
        negotiateKickRealtime(ids.channelId).then(function (descriptor) {
          if (epoch !== connectionEpoch || !shouldStayConnected) return;
          openKickRealtimeSocket(epoch, ids, descriptor);
        });
      });
    }

    // -----------------------------------------------------------------------
    // 3. TIKTOK & MULTI-CHAT BRIDGE TRANSPORT (TikFinity / IndoFinity / SSN)
    // -----------------------------------------------------------------------
    function startTikTokTransport(epoch) {
      var targetUrl = bridgeUrl;
      if (!targetUrl && channel) {
        targetUrl = 'ws://localhost:21213/?uniqueId=' + encodeURIComponent(channel);
      }
      if (!targetUrl) {
        setStatus('bridge_wait', 'WS Köprüsü bekleniyor');
        return;
      }
      var label = channel ? '@' + channel : 'WS Köprü';
      openJsonBridgeSocket(epoch, targetUrl, label, 'bridge_wait');
    }

    function openJsonBridgeSocket(epoch, url, label, failWaitStatus) {
      closeSocketOnly();
      if (!global.WebSocket) {
        setStatus('error', 'WebSocket desteklenmiyor');
        return;
      }

      setStatus('connecting', label);

      try {
        ws = new global.WebSocket(url);
      } catch (err) {
        scheduleReconnect(failWaitStatus);
        return;
      }

      ws.onopen = function () {
        if (epoch !== connectionEpoch) return;
        reconnectAttempt = 0;
        everConnectedInSession = true;
        setStatus('connected', label);
      };

      ws.onmessage = function (ev) {
        if (epoch !== connectionEpoch) return;
        handleRawMessage(ev.data, label);
      };

      ws.onerror = function () {};

      ws.onclose = function () {
        if (epoch !== connectionEpoch) return;
        ws = null;
        if (shouldStayConnected) {
          scheduleReconnect(everConnectedInSession ? 'reconnecting' : failWaitStatus);
        } else {
          setStatus('idle', '');
        }
      };
    }

    // -----------------------------------------------------------------------
    // 4. UNIFIED JSON / BRIDGE MESSAGE PARSER
    // -----------------------------------------------------------------------
    function handleRawMessage(rawData, labelHint) {
      if (typeof rawData === 'string' && rawData.indexOf('PRIVMSG ') !== -1) {
        handleIrcLine(rawData);
        return;
      }

      var str = typeof rawData === 'string' ? rawData : '';
      // Centrifugo servers sometimes delimit multiple JSON frames by newline
      if (str && str.indexOf('\n') !== -1) {
        var parts = str.split('\n');
        for (var p = 0; p < parts.length; p++) {
          var line = parts[p].trim();
          if (line) handleSingleJsonFrame(safeJsonParse(line), labelHint);
        }
        return;
      }

      var obj = typeof rawData === 'object' && rawData !== null ? rawData : safeJsonParse(str);
      handleSingleJsonFrame(obj, labelHint);
    }

    function handleSingleJsonFrame(frame, labelHint) {
      if (!frame || typeof frame !== 'object') return;

      // Centrifugo empty ping {} -> reply {}
      if (Object.keys(frame).length === 0) {
        if (ws && ws.readyState === 1) {
          try {
            ws.send('{}');
          } catch (err) {
            // Ignore send error
          }
        }
        return;
      }

      // Pusher protocol frames
      if (frame.event === 'pusher:ping') {
        if (ws && ws.readyState === 1) {
          try {
            ws.send(JSON.stringify({ event: 'pusher:pong', data: {} }));
          } catch (err) {
            // Ignore send error
          }
        }
        return;
      }
      if (
        frame.event === 'pusher:connection_established' ||
        frame.event === 'pusher_internal:subscription_succeeded'
      ) {
        reconnectAttempt = 0;
        everConnectedInSession = true;
        setStatus('connected', labelHint || channel);
        return;
      }
      if (frame.event === 'pusher:error') {
        setStatus('cors_hint', 'WS Köprüsü veya yeni kanal gerekli');
        return;
      }

      // Kick Pusher chat events
      if (
        frame.event === 'App\\Events\\ChatMessageEvent' ||
        frame.event === 'App\\Events\\ChatMessageSentEvent'
      ) {
        var kickPayload = safeJsonParse(frame.data) || frame.data;
        if (kickPayload && kickPayload.content) {
          var senderName =
            (kickPayload.sender && (kickPayload.sender.username || kickPayload.sender.slug)) ||
            'izleyici';
          processMessage(senderName, kickPayload.content);
        }
        return;
      }

      // Centrifugo push publication wrapper
      if (frame.push && frame.push.pub && frame.push.pub.data) {
        var pubData = safeJsonParse(frame.push.pub.data) || frame.push.pub.data;
        if (pubData && pubData.event && pubData.data) {
          handleSingleJsonFrame(pubData, labelHint);
        } else if (pubData && pubData.content) {
          var cSender =
            (pubData.sender && (pubData.sender.username || pubData.sender.slug)) || 'izleyici';
          processMessage(cSender, pubData.content);
        }
        return;
      }

      // TikFinity / IndoFinity / TikTools / tiktok-live-connector format
      var evName = String(frame.event || frame.type || '').toLowerCase();
      var evData = frame.data && typeof frame.data === 'object' ? frame.data : frame;

      if (evName === 'chat' || evName === 'comment') {
        var chatUser =
          evData.uniqueId ||
          evData.nickname ||
          (evData.user && (evData.user.uniqueId || evData.user.nickname)) ||
          evData.username ||
          'izleyici';
        var chatMsg = evData.comment || evData.message || evData.content || evData.text || '';
        if (chatMsg) {
          processMessage(chatUser, chatMsg);
        }
        return;
      }

      if (evName === 'gift') {
        var giftUser =
          evData.uniqueId ||
          evData.nickname ||
          (evData.user && (evData.user.uniqueId || evData.user.nickname)) ||
          evData.username ||
          'izleyici';
        var diamonds = Number(evData.diamondCount || evData.coins || 1) || 1;
        var repeat = Number(evData.repeatCount || 1) || 1;
        var totalDiamonds = diamonds * repeat;
        var giftName = String(evData.giftName || evData.name || 'Hediye');
        var mappedCmd = totalDiamonds >= 50 ? 'deprem' : totalDiamonds >= 10 ? 'agir' : 'ruzgar';
        triggerSabotage(mappedCmd, giftUser, giftName);
        return;
      }

      // Social Stream Ninja (SSN) format
      if (frame.chatmessage !== undefined) {
        processMessage(frame.chatname || 'izleyici', frame.chatmessage);
        return;
      }

      // Generic JSON fallback
      var genText = frame.text || frame.message || frame.comment || frame.content;
      if (genText) {
        var genUser = frame.username || frame.user || frame.sender || frame.author || 'izleyici';
        processMessage(genUser, genText);
      }
    }

    // -----------------------------------------------------------------------
    // 5. VOTING & SABOTAGE LOGIC
    // -----------------------------------------------------------------------
    function triggerSabotage(cmd, username, giftName) {
      if (cooldowns[cmd] > 0) return false;
      cooldowns[cmd] = CONFIG.chat.cooldowns[cmd] || 20;
      if (cb.onSabotage) {
        cb.onSabotage(cmd, '@' + String(username || 'izleyici').replace(/^@/, ''), {
          platform: platform,
          giftName: giftName || ''
        });
      }
      return true;
    }

    function processMessage(username, text) {
      var cleanUser = String(username || 'izleyici').replace(/^@/, '');
      var cleanText = normalizeCommand(text);
      if (!cleanText) return;
      var token = cleanText.split(/\s+/)[0];

      // Vote commands: !1, !2, !3
      if (pollState.active && (token === '!1' || token === '!2' || token === '!3')) {
        var choiceIdx = Number(token.charAt(1)) - 1;
        if (choiceIdx >= 0 && choiceIdx < pollState.options.length) {
          var prev = pollState.voters[cleanUser];
          if (prev !== undefined && pollState.counts[prev] > 0) {
            pollState.counts[prev] -= 1;
          }
          pollState.voters[cleanUser] = choiceIdx;
          pollState.counts[choiceIdx] += 1;
          if (cb.onVoteUpdate) {
            cb.onVoteUpdate(getPollSnapshot());
          }
        }
        return;
      }

      // Sabotage commands with independent cooldowns
      if (token === '!ruzgar' || token === '!deprem' || token === '!agir') {
        triggerSabotage(token.slice(1), cleanUser, '');
      }
    }

    function pickThreeDistinctItems(rng) {
      var pool = YigYik.ITEMS.slice();
      var chosen = [];
      for (var i = 0; i < 3 && pool.length > 0; i++) {
        var r = rng ? rng.next() : Math.random();
        var idx = Math.floor(r * pool.length);
        chosen.push(pool.splice(idx, 1)[0]);
      }
      return chosen;
    }

    function startVote(rng) {
      activeRng = rng || activeRng;
      pollState.active = true;
      pollState.options = pickThreeDistinctItems(activeRng);
      pollState.counts = [0, 0, 0];
      pollState.voters = Object.create(null);
      pollState.timeLeft = CONFIG.chat.voteDurationSec;
      if (cb.onVoteUpdate) {
        cb.onVoteUpdate(getPollSnapshot());
      }
    }

    function finishVote() {
      if (!pollState.active || pollState.options.length === 0) return;

      var bestCount = -1;
      var leaders = [];
      for (var i = 0; i < pollState.options.length; i++) {
        var c = pollState.counts[i];
        if (c > bestCount) {
          bestCount = c;
          leaders = [i];
        } else if (c === bestCount) {
          leaders.push(i);
        }
      }

      var r = activeRng ? activeRng.next() : Math.random();
      var winIdx = leaders[Math.floor(r * leaders.length)] || 0;
      var winItem = pollState.options[winIdx];

      var winVoters = [];
      var voterNames = Object.keys(pollState.voters);
      for (var v = 0; v < voterNames.length; v++) {
        if (pollState.voters[voterNames[v]] === winIdx) {
          winVoters.push(voterNames[v]);
        }
      }
      var pickedViewer = '';
      if (winVoters.length > 0) {
        var vr = activeRng ? activeRng.next() : Math.random();
        pickedViewer = '@' + winVoters[Math.floor(vr * winVoters.length)];
      }

      if (cb.onVoteComplete) {
        cb.onVoteComplete({
          item: winItem,
          viewerName: pickedViewer,
          platform: platform,
          counts: pollState.counts.slice(),
          totalVotes: bestCount > 0 ? voterNames.length : 0
        });
      }

      startVote(activeRng);
    }

    function tick(dtSec) {
      if (cooldowns.ruzgar > 0) cooldowns.ruzgar = Math.max(0, cooldowns.ruzgar - dtSec);
      if (cooldowns.deprem > 0) cooldowns.deprem = Math.max(0, cooldowns.deprem - dtSec);
      if (cooldowns.agir > 0) cooldowns.agir = Math.max(0, cooldowns.agir - dtSec);

      if (!pollState.active) return;
      pollState.timeLeft -= dtSec;
      if (pollState.timeLeft <= 0) {
        finishVote();
      }
    }

    function getPollSnapshot() {
      var total = pollState.counts[0] + pollState.counts[1] + pollState.counts[2];
      return {
        active: pollState.active,
        platform: platform,
        options: pollState.options,
        counts: pollState.counts.slice(),
        totalVotes: total,
        timeLeft: Math.max(0, pollState.timeLeft),
        duration: CONFIG.chat.voteDurationSec,
        cooldowns: {
          ruzgar: Math.ceil(cooldowns.ruzgar),
          deprem: Math.ceil(cooldowns.deprem),
          agir: Math.ceil(cooldowns.agir)
        }
      };
    }

    function openTransport(epoch) {
      if (platform === 'kick') {
        startKickTransport(epoch);
      } else if (platform === 'tiktok') {
        startTikTokTransport(epoch);
      } else {
        openTwitchSocket(epoch);
      }
    }

    function connect(targetOrOpts, rng) {
      var opts =
        typeof targetOrOpts === 'object' && targetOrOpts !== null
          ? targetOrOpts
          : { platform: 'twitch', channel: targetOrOpts };

      var nextPlatform = sanitizePlatform(opts.platform);
      var rawTarget = String(opts.channel || '').trim();
      var directWs = sanitizeBridgeUrl(rawTarget);
      var cleanBridge = sanitizeBridgeUrl(opts.bridgeUrl || '') || directWs;
      var cleanChannel = sanitizeChannel(rawTarget, nextPlatform);

      activeRng = rng || activeRng;

      if (!cleanChannel && !cleanBridge) {
        disconnect();
        return false;
      }

      connectionEpoch += 1;
      clearTimers();
      closeSocketOnly();

      platform = nextPlatform;
      channel = cleanChannel;
      bridgeUrl = cleanBridge;
      shouldStayConnected = true;
      everConnectedInSession = false;
      reconnectAttempt = 0;

      startVote(activeRng);
      openTransport(connectionEpoch);
      return true;
    }

    function disconnect() {
      connectionEpoch += 1;
      shouldStayConnected = false;
      channel = '';
      bridgeUrl = '';
      everConnectedInSession = false;
      pollState.active = false;
      clearTimers();
      closeSocketOnly();
      setStatus('idle', '');
    }

    return {
      connect: connect,
      disconnect: disconnect,
      tick: tick,
      startVote: startVote,
      simulateMessage: processMessage,
      simulateBridgePayload: handleRawMessage,
      handleRawMessage: handleRawMessage,
      getPollSnapshot: getPollSnapshot,
      getStatus: function () {
        return status;
      },
      getPlatform: function () {
        return platform;
      },
      getChannel: function () {
        return channel;
      },
      getBridgeUrl: function () {
        return bridgeUrl;
      },
      isActive: function () {
        return shouldStayConnected && !!(channel || bridgeUrl);
      }
    };
  }

  YigYik.Chat = {
    PLATFORMS: PLATFORMS,
    sanitizePlatform: sanitizePlatform,
    sanitizeChannel: sanitizeChannel,
    sanitizeBridgeUrl: sanitizeBridgeUrl,
    createChatClient: createChatClient
  };
})(window);

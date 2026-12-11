(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var CONFIG = YigYik.CONFIG;

  function sanitizeChannel(raw) {
    return String(raw || '')
      .trim()
      .replace(/^#/, '')
      .replace(/^@/, '')
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, '');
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

  function createChatClient(callbacks) {
    var cb = callbacks || {};
    var ws = null;
    var channel = '';
    var shouldStayConnected = false;
    var status = 'idle';
    var reconnectAttempt = 0;
    var reconnectTimer = null;
    var buffer = '';
    var activeRng = null;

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
        cb.onStatusChange(status, detail || '');
      }
    }

    function clearReconnectTimer() {
      if (reconnectTimer) {
        global.clearTimeout(reconnectTimer);
        reconnectTimer = null;
      }
    }

    function scheduleReconnect() {
      clearReconnectTimer();
      if (!shouldStayConnected || !channel) return;
      var base = 1500 * Math.pow(2, reconnectAttempt);
      var jitter = Math.floor(Math.random() * 400);
      var delay = Math.min(30000, base) + jitter;
      reconnectAttempt += 1;
      setStatus('reconnecting', Math.ceil(delay / 1000) + 's');
      reconnectTimer = global.setTimeout(function () {
        if (shouldStayConnected && channel) {
          openSocket();
        }
      }, delay);
    }

    function openSocket() {
      clearReconnectTimer();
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

      if (!global.WebSocket) {
        setStatus('error', 'WebSocket desteklenmiyor');
        return;
      }

      setStatus('connecting', channel);
      buffer = '';

      try {
        ws = new global.WebSocket('wss://irc-ws.chat.twitch.tv:443');
      } catch (err) {
        scheduleReconnect();
        return;
      }

      ws.onopen = function () {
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
        buffer += String(ev.data || '');
        var lines = buffer.split('\r\n');
        buffer = lines.pop() || '';
        for (var i = 0; i < lines.length; i++) {
          if (lines[i]) {
            handleIrcLine(lines[i]);
          }
        }
      };

      ws.onerror = function () {
        // Reconnect logic handled in onclose
      };

      ws.onclose = function () {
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

      // Check successful IRC welcome or room JOIN
      if (
        line.indexOf(' 001 ') !== -1 ||
        (line.indexOf(' JOIN #' + channel) !== -1 && line.indexOf('PRIVMSG') === -1)
      ) {
        reconnectAttempt = 0;
        setStatus('connected', '#' + channel);
        return;
      }

      // Parse PRIVMSG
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

    function processMessage(username, text) {
      var cleanText = normalizeCommand(text);
      if (!cleanText) return;
      var token = cleanText.split(/\s+/)[0];

      // Vote commands: !1, !2, !3
      if (pollState.active && (token === '!1' || token === '!2' || token === '!3')) {
        var choiceIdx = Number(token.charAt(1)) - 1;
        if (choiceIdx >= 0 && choiceIdx < pollState.options.length) {
          var prev = pollState.voters[username];
          if (prev !== undefined && pollState.counts[prev] > 0) {
            pollState.counts[prev] -= 1;
          }
          pollState.voters[username] = choiceIdx;
          pollState.counts[choiceIdx] += 1;
          if (cb.onVoteUpdate) {
            cb.onVoteUpdate(getPollSnapshot());
          }
        }
        return;
      }

      // Sabotage commands with independent cooldowns
      if (token === '!ruzgar' || token === '!deprem' || token === '!agir') {
        var cmd = token.slice(1);
        if (cooldowns[cmd] <= 0) {
          cooldowns[cmd] = CONFIG.chat.cooldowns[cmd] || 20;
          if (cb.onSabotage) {
            cb.onSabotage(cmd, '@' + username);
          }
        }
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

      // Pick a voter who voted for the winning option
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
          counts: pollState.counts.slice(),
          totalVotes: bestCount > 0 ? voterNames.length : 0
        });
      }

      startVote(activeRng);
    }

    function tick(dtSec) {
      // Tick sabotage cooldowns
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

    function connect(rawChannel, rng) {
      var clean = sanitizeChannel(rawChannel);
      activeRng = rng || activeRng;
      if (!clean) {
        disconnect();
        return false;
      }
      channel = clean;
      shouldStayConnected = true;
      reconnectAttempt = 0;
      startVote(activeRng);
      openSocket();
      return true;
    }

    function disconnect() {
      shouldStayConnected = false;
      channel = '';
      pollState.active = false;
      clearReconnectTimer();
      if (ws) {
        try {
          ws.onopen = null;
          ws.onmessage = null;
          ws.onerror = null;
          ws.onclose = null;
          ws.close();
        } catch (err) {
          // Ignore close error
        }
        ws = null;
      }
      setStatus('idle', '');
    }

    return {
      connect: connect,
      disconnect: disconnect,
      tick: tick,
      startVote: startVote,
      simulateMessage: processMessage,
      getPollSnapshot: getPollSnapshot,
      getStatus: function () {
        return status;
      },
      getChannel: function () {
        return channel;
      },
      isActive: function () {
        return shouldStayConnected && !!channel;
      }
    };
  }

  YigYik.Chat = {
    sanitizeChannel: sanitizeChannel,
    createChatClient: createChatClient
  };
})(window);

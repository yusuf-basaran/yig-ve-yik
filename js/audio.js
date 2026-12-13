(function (global) {
  'use strict';

  var YigYik = (global.YigYik = global.YigYik || {});
  var Storage = YigYik.Storage;

  var ctx = null;
  var noiseBuffer = null;
  var enabled = Storage ? Storage.get('sound', '1') !== '0' : true;
  var unlocked = false;

  function ensureContext() {
    if (!enabled) return null;
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return null;

    if (!ctx) {
      try {
        ctx = new AudioCtx();
      } catch (err) {
        return null;
      }
    }
    if (ctx && ctx.state === 'suspended') {
      try {
        ctx.resume();
      } catch (err) {
        // Ignore resume failure until next gesture
      }
    }
    return ctx;
  }

  function unlock() {
    var AudioCtx = global.AudioContext || global.webkitAudioContext;
    if (!AudioCtx) return false;
    try {
      if (!ctx) {
        ctx = new AudioCtx();
      }
      if (ctx.state === 'suspended') {
        ctx.resume();
      }
      if (!unlocked && ctx.state !== 'closed') {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        g.gain.value = 0.0001;
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(0);
        osc.stop(ctx.currentTime + 0.01);
        unlocked = true;
      }
    } catch (err) {
      return false;
    }
    return true;
  }

  function getNoiseBuffer(ac) {
    if (noiseBuffer) return noiseBuffer;
    var length = Math.floor(ac.sampleRate * 0.6);
    var buf = ac.createBuffer(1, length, ac.sampleRate);
    var data = buf.getChannelData(0);
    for (var i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
    return buf;
  }

  function playTone(opts) {
    var ac = ensureContext();
    if (!ac || ac.state !== 'running') return;

    var now = ac.currentTime + (opts.delay || 0);
    var dur = opts.duration || 0.14;
    var osc = ac.createOscillator();
    var gain = ac.createGain();

    osc.type = opts.type || 'sine';
    osc.frequency.setValueAtTime(opts.freqStart || 320, now);
    if (opts.freqEnd) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), now + dur);
    }

    var vol = Math.max(0.001, Math.min(0.35, opts.gain || 0.12));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  function playNoiseBurst(opts) {
    var ac = ensureContext();
    if (!ac || ac.state !== 'running') return;

    var now = ac.currentTime + (opts.delay || 0);
    var dur = opts.duration || 0.25;
    var src = ac.createBufferSource();
    src.buffer = getNoiseBuffer(ac);

    var filter = ac.createBiquadFilter();
    filter.type = opts.filterType || 'lowpass';
    filter.frequency.setValueAtTime(opts.filterFreq || 600, now);

    var gain = ac.createGain();
    var vol = Math.max(0.001, Math.min(0.3, opts.gain || 0.12));
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ac.destination);
    src.start(now);
    src.stop(now + dur + 0.02);
  }

  YigYik.Audio = {
    unlock: unlock,
    isEnabled: function () {
      return enabled;
    },
    setEnabled: function (val) {
      enabled = !!val;
      if (Storage) {
        Storage.set('sound', enabled ? '1' : '0');
      }
      if (enabled) {
        unlock();
      }
      return enabled;
    },
    toggle: function () {
      return this.setEnabled(!enabled);
    },
    playDrop: function () {
      playTone({ type: 'triangle', freqStart: 480, freqEnd: 190, duration: 0.14, gain: 0.1 });
    },
    playRotate: function () {
      playTone({ type: 'sine', freqStart: 560, freqEnd: 680, duration: 0.055, gain: 0.06 });
    },
    playImpact: function (intensity, itemId) {
      var vol = Math.max(0.04, Math.min(0.22, (intensity || 1) * 0.032));
      if (itemId === 'duck' || itemId === 'rubber_ball' || itemId === 'balloon') {
        playTone({ type: 'sine', freqStart: 310, freqEnd: 560, duration: 0.14, gain: vol * 0.9 });
      } else if (itemId === 'teapot' || itemId === 'anchor') {
        playTone({ type: 'triangle', freqStart: 780, freqEnd: 520, duration: 0.16, gain: vol * 0.85 });
      } else if (itemId === 'piano' || itemId === 'fridge' || itemId === 'brick') {
        playTone({ type: 'sine', freqStart: 135, freqEnd: 52, duration: 0.18, gain: Math.min(0.26, vol * 1.15) });
      } else {
        playTone({ type: 'triangle', freqStart: 240, freqEnd: 110, duration: 0.1, gain: vol });
      }
    },
    playHoldTick: function (secondIndex) {
      var freqs = [523.25, 659.25, 783.99];
      var f = freqs[Math.max(0, Math.min(2, (secondIndex || 1) - 1))];
      playTone({ type: 'sine', freqStart: f, freqEnd: f * 1.06, duration: 0.16, gain: 0.13 });
    },
    playWin: function () {
      var notes = [523.25, 659.25, 783.99, 1046.5];
      for (var i = 0; i < notes.length; i++) {
        playTone({
          type: 'triangle',
          freqStart: notes[i],
          freqEnd: notes[i] * 1.02,
          duration: 0.18,
          delay: i * 0.085,
          gain: 0.14
        });
      }
    },
    playLifeLost: function () {
      playTone({ type: 'sawtooth', freqStart: 340, freqEnd: 240, duration: 0.16, gain: 0.09 });
      playTone({ type: 'sawtooth', freqStart: 230, freqEnd: 135, duration: 0.24, delay: 0.15, gain: 0.09 });
    },
    playCollapse: function () {
      playNoiseBurst({ filterType: 'lowpass', filterFreq: 480, duration: 0.45, gain: 0.24 });
      playTone({ type: 'sawtooth', freqStart: 160, freqEnd: 42, duration: 0.42, gain: 0.16 });
    },
    playVoteWin: function () {
      playTone({ type: 'sine', freqStart: 660, freqEnd: 740, duration: 0.09, gain: 0.09 });
      playTone({ type: 'sine', freqStart: 880, freqEnd: 940, duration: 0.12, delay: 0.08, gain: 0.1 });
    },
    playSabotage: function (kind) {
      if (kind === 'ruzgar') {
        playNoiseBurst({ filterType: 'bandpass', filterFreq: 760, duration: 0.44, gain: 0.17 });
      } else if (kind === 'deprem') {
        playNoiseBurst({ filterType: 'lowpass', filterFreq: 210, duration: 0.52, gain: 0.24 });
        playTone({ type: 'sine', freqStart: 78, freqEnd: 38, duration: 0.48, gain: 0.18 });
      } else if (kind === 'agir') {
        playTone({ type: 'square', freqStart: 190, freqEnd: 78, duration: 0.22, gain: 0.12 });
        playNoiseBurst({ filterType: 'lowpass', filterFreq: 320, duration: 0.18, delay: 0.04, gain: 0.14 });
      } else if (kind === 'buz') {
        var icy = [1318.5, 1760.0, 2093.0];
        for (var i = 0; i < icy.length; i++) {
          playTone({ type: 'sine', freqStart: icy[i], freqEnd: icy[i] * 1.05, duration: 0.13, delay: i * 0.065, gain: 0.11 });
        }
      } else if (kind === 'zipla') {
        playTone({ type: 'sine', freqStart: 220, freqEnd: 690, duration: 0.18, gain: 0.14 });
        playTone({ type: 'triangle', freqStart: 340, freqEnd: 820, duration: 0.16, delay: 0.11, gain: 0.11 });
      } else if (kind === 'dev') {
        playTone({ type: 'sawtooth', freqStart: 110, freqEnd: 82, duration: 0.34, gain: 0.13 });
        playTone({ type: 'triangle', freqStart: 165, freqEnd: 123, duration: 0.3, delay: 0.04, gain: 0.11 });
      } else if (kind === 'uzay') {
        playTone({ type: 'sine', freqStart: 280, freqEnd: 940, duration: 0.38, gain: 0.12 });
        playTone({ type: 'triangle', freqStart: 420, freqEnd: 1260, duration: 0.32, delay: 0.06, gain: 0.08 });
      } else if (kind === 'ters') {
        playTone({ type: 'square', freqStart: 620, freqEnd: 290, duration: 0.11, gain: 0.08 });
        playTone({ type: 'square', freqStart: 310, freqEnd: 670, duration: 0.12, delay: 0.1, gain: 0.08 });
        playTone({ type: 'square', freqStart: 580, freqEnd: 260, duration: 0.11, delay: 0.21, gain: 0.07 });
      } else if (kind === 'denge') {
        var shieldNotes = [523.25, 659.25, 783.99, 1046.5];
        for (var j = 0; j < shieldNotes.length; j++) {
          playTone({ type: 'triangle', freqStart: shieldNotes[j], freqEnd: shieldNotes[j] * 1.02, duration: 0.16, delay: j * 0.06, gain: 0.12 });
        }
      } else {
        playTone({ type: 'square', freqStart: 220, freqEnd: 110, duration: 0.18, gain: 0.1 });
      }
    }
  };
})(window);

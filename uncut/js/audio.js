/* ============================================================
   《终电少女》音频管理（HTMLAudioElement 方案，file:// 直接可用）
   - BGM：双通道淡入淡出（title / game / warm）
   - 环境循环：station / train / home / street / wind
   - 音效：一次性播放，支持延迟 d、音量 v、截断 cut
   - 自动播放策略：首次用户手势自动解锁并继续播放
   ============================================================ */
window.TramAudio = (function () {
  'use strict';

  var BASE = 'assets/audio/';

  var BGM = {
    title: { src: 'bgm/title.wav', factor: 0.85 },
    game: { src: 'bgm/game.wav', factor: 0.8 },
    warm: { src: 'bgm/warm.wav', factor: 0.85 }
  };

  var AMB = {
    station: { src: 'amb/station.wav', factor: 0.7 },
    train: { src: 'amb/train.wav', factor: 0.55 },
    home: { src: 'amb/home.wav', factor: 0.6 },
    street: { src: 'amb/street.wav', factor: 0.65 },
    wind: { src: 'amb/wind.wav', factor: 0.75 }
  };

  var SFX = {
    ui_click: 'sfx/ui_click.wav',
    ui_hover: 'sfx/ui_hover.wav',
    ui_confirm: 'sfx/ui_confirm.wav',
    choice_appear: 'sfx/choice_appear.wav',
    choice_select: 'sfx/choice_select.wav',
    sting_scare: 'sfx/sting_scare.wav',
    sting_surprise: 'sfx/sting_surprise.wav',
    sting_comic: 'sfx/sting_comic.wav',
    blink_ding: 'sfx/blink_ding.wav',
    warm_sparkle: 'sfx/warm_sparkle.wav',
    rewind: 'sfx/rewind.wav',
    ear_ring: 'sfx/ear_ring.wav',
    heartbeat: 'sfx/heartbeat.wav',
    roll_ball: 'sfx/roll_ball.wav',
    body_thud: 'sfx/body_thud.wav',
    bone_crack: 'sfx/bone_crack.wav',
    bag_rustle: 'sfx/bag_rustle.wav',
    footsteps_walk: 'sfx/footsteps_walk.wav',
    footsteps_run: 'sfx/footsteps_run.wav',
    crowd_murmur: 'sfx/crowd_murmur.wav',
    train_chime: 'sfx/train_chime.wav',
    train_brake: 'sfx/train_brake.wav',
    knock_soft: 'sfx/knock_soft.wav',
    knock_hard: 'sfx/knock_hard.wav',
    metal_tear: 'sfx/metal_tear.wav',
    growl: 'sfx/growl.wav',
    phone_dial: 'sfx/phone_dial.wav',
    chomp: 'sfx/chomp.wav',
    whoosh_flash: 'sfx/whoosh_flash.wav',
    ending_dark: 'sfx/ending_dark.wav',
    ending_true: 'sfx/ending_true.wav',
    save_ok: 'sfx/save_ok.wav',
    intro_train_arrive: 'sfx/intro_train_arrive.wav',
    intro_door: 'sfx/intro_door.wav',
    intro_glitch: 'sfx/intro_glitch.wav',
    intro_whoosh: 'sfx/intro_whoosh.wav',
    intro_title_hit: 'sfx/intro_title_hit.wav',
    scream_girl: 'voice/scream_girl.mp3',
    scream_female: 'voice/scream_female.mp3',
    laugh_insane: 'voice/laugh_insane.mp3',
    laugh_creepy: 'voice/laugh_creepy.mp3',
    whisper_creepy: 'voice/whisper_creepy.mp3',
    phone_ring: 'voice/phone_ring.mp3'
  };

  function clamp01(v) {
    return v < 0 ? 0 : (v > 1 ? 1 : v);
  }

  function playSafe(el) {
    try {
      var p = el.play();
      if (p && p.catch) p.catch(function () {});
    } catch (e) {}
  }

  /* 可淡入淡出的循环通道 */
  function LoopChannel() {
    var el = new Audio();
    el.loop = true;
    el.preload = 'auto';
    el.volume = 0;
    var timer = null;
    this.el = el;
    this.factor = 1;
    this.startFade = function (to, ms) {
      var target = clamp01(to);
      if (timer) { clearInterval(timer); timer = null; }
      if (!ms || ms <= 0) { el.volume = target; return; }
      var from = el.volume;
      var steps = Math.max(1, Math.round(ms / 45));
      var i = 0;
      timer = setInterval(function () {
        i++;
        var k = Math.min(1, i / steps);
        el.volume = clamp01(from + (target - from) * k);
        if (k >= 1) { clearInterval(timer); timer = null; }
      }, 45);
    };
    this.stop = function () {
      if (timer) { clearInterval(timer); timer = null; }
      try { el.pause(); } catch (e) {}
      try { el.currentTime = 0; } catch (e) {}
    };
    this.loadSrc = function (src) {
      try { el.pause(); } catch (e) {}
      el.src = src;
      el.currentTime = 0;
      el.volume = 0;
      try { el.load(); } catch (e) {}
    };
  }

  var state = { bgmVol: 0.72, sfxVol: 0.85, unlocked: false };

  var bgmChannels = [new LoopChannel(), new LoopChannel()];
  var bgmActive = null;
  var bgmName = null;

  var ambChannel = new LoopChannel();
  var ambName = null;
  var ambToken = 0;

  var activeSfx = [];
  var pendingSfxTimeouts = [];
  var unlockCallbacks = [];

  /* ---------------- BGM ---------------- */
  function setBgm(name, ms) {
    if (ms == null) ms = 700;
    if (name === bgmName) {
      if (bgmActive && bgmActive.el.paused) playSafe(bgmActive.el);
      return;
    }
    var old = bgmActive;
    var oldEl = old ? old.el : null;
    bgmName = name;
    if (old) {
      old.startFade(0, ms);
      setTimeout(function () {
        if (bgmActive !== old) old.stop();
      }, ms + 150);
    }
    if (!name) {
      bgmActive = null;
      return;
    }
    var cfg = BGM[name];
    if (!cfg) { bgmActive = null; return; }
    var ch = (old === bgmChannels[0]) ? bgmChannels[1] : bgmChannels[0];
    ch.stop();
    ch.loadSrc(BASE + cfg.src);
    ch.factor = cfg.factor;
    ch.startFade(state.bgmVol * cfg.factor, ms);
    playSafe(ch.el);
    bgmActive = ch;
    void oldEl;
  }

  /* ---------------- 环境循环 ---------------- */
  function setAmb(name) {
    if (name === ambName) {
      if (ambChannel.el.paused && ambName) playSafe(ambChannel.el);
      return;
    }
    var token = ++ambToken;
    var hadAmb = !!ambName;
    ambName = name;
    if (!hadAmb) {
      // 当前没有环境音：直接切歌
      ambChannel.stop();
      if (name && AMB[name]) {
        var cfg0 = AMB[name];
        ambChannel.loadSrc(BASE + cfg0.src);
        ambChannel.factor = cfg0.factor;
        ambChannel.startFade(state.sfxVol * cfg0.factor, 700);
        playSafe(ambChannel.el);
      }
      return;
    }
    ambChannel.startFade(0, 420);
    setTimeout(function () {
      if (token !== ambToken) return;
      ambChannel.stop();
      if (name && AMB[name]) {
        var cfg = AMB[name];
        ambChannel.loadSrc(BASE + cfg.src);
        ambChannel.factor = cfg.factor;
        ambChannel.startFade(state.sfxVol * cfg.factor, 600);
        playSafe(ambChannel.el);
      }
    }, 440);
  }

  /* ---------------- 音效 ---------------- */
  function sfx(name, opts) {
    opts = opts || {};
    var src = SFX[name];
    if (!src) return;
    var vol = clamp01((opts.v == null ? 1 : opts.v) * state.sfxVol * 0.95);
    function run() {
      var a = new Audio(BASE + src);
      a.preload = 'auto';
      a.volume = vol;
      playSafe(a);
      var rec = { el: a, timers: [] };
      activeSfx.push(rec);
      function cleanup() {
        var i = activeSfx.indexOf(rec);
        if (i !== -1) activeSfx.splice(i, 1);
        for (var j = 0; j < rec.timers.length; j++) clearTimeout(rec.timers[j]);
        rec.timers = [];
      }
      a.addEventListener('ended', cleanup);
      if (opts.cut) {
        var t1 = setTimeout(function () {
          var t0 = performance.now();
          var iv = setInterval(function () {
            var k = Math.min(1, (performance.now() - t0) / 220);
            try { a.volume = vol * (1 - k); } catch (e) {}
            if (k >= 1) {
              clearInterval(iv);
              try { a.pause(); } catch (e) {}
              cleanup();
            }
          }, 30);
          rec.timers.push(iv);
        }, opts.cut);
        rec.timers.push(t1);
      }
    }
    if (opts.d) {
      pendingSfxTimeouts.push(setTimeout(run, opts.d));
    } else {
      run();
    }
  }

  function stopAllSfx() {
    for (var i = 0; i < pendingSfxTimeouts.length; i++) clearTimeout(pendingSfxTimeouts[i]);
    pendingSfxTimeouts = [];
    activeSfx.forEach(function (rec) {
      try { rec.el.pause(); } catch (e) {}
      rec.timers.forEach(clearTimeout);
    });
    activeSfx = [];
  }

  /* ---------------- 音量 ---------------- */
  function setVolumes(v) {
    if (v && typeof v.bgmVol === 'number') state.bgmVol = clamp01(v.bgmVol);
    if (v && typeof v.sfxVol === 'number') state.sfxVol = clamp01(v.sfxVol);
    if (bgmActive && bgmActive.factor) {
      bgmActive.startFade(state.bgmVol * bgmActive.factor, 220);
    }
    if (ambName && ambChannel.factor && !ambChannel.el.paused) {
      ambChannel.startFade(state.sfxVol * ambChannel.factor, 220);
    }
  }

  function getVolumes() {
    return { bgmVol: state.bgmVol, sfxVol: state.sfxVol };
  }

  /* ---------------- 自动播放解锁 ---------------- */
  function unlock() {
    if (state.unlocked) return;
    state.unlocked = true;
    if (bgmActive && bgmActive.el.paused) playSafe(bgmActive.el);
    if (ambName && ambChannel.el.paused) playSafe(ambChannel.el);
    unlockCallbacks.forEach(function (fn) {
      try { fn(); } catch (e) {}
    });
    unlockCallbacks = [];
  }

  ['pointerdown', 'keydown', 'touchstart'].forEach(function (ev) {
    document.addEventListener(ev, unlock, { capture: true, passive: true });
  });

  function onUnlock(fn) {
    if (state.unlocked) {
      try { fn(); } catch (e) {}
      return;
    }
    unlockCallbacks.push(fn);
  }

  function isPlaying() {
    return !!(bgmActive && !bgmActive.el.paused && !bgmActive.el.ended);
  }

  function isUnlocked() {
    return state.unlocked;
  }

  function getState() {
    return {
      bgm: bgmName,
      amb: ambName,
      playing: isPlaying(),
      unlocked: state.unlocked,
      volumes: getVolumes()
    };
  }

  return {
    sfx: sfx,
    setBgm: setBgm,
    setAmb: setAmb,
    setVolumes: setVolumes,
    getVolumes: getVolumes,
    stopAllSfx: stopAllSfx,
    isPlaying: isPlaying,
    isUnlocked: isUnlocked,
    onUnlock: onUnlock,
    getState: getState
  };
})();

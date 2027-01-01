/* ============================================================
   《终电少女》交互式入场动画
   - 实拍夜景（Pexels 免费授权）+ 故障排版 + 2ch 怪谈实况风 HUD
   - 双模式：window.TRAM_INTRO_MODE = 'gentle'（合规温和版） / 'full'（无修完整版）
   - 交互流程：开始实况 → 按下发车铃上车 → 点击车窗 → 长按抬头看站名 → 标题卡 → 进入标题页
   - 首次打开自动播放（同一标签页 sessionStorage 记忆）；可跳过；标题页可重看
   依赖：window.TramAudio（音效/环境音）、game.js（onFinish -> goTitle）
   ============================================================ */
window.TramIntro = (function () {
  'use strict';

  var AUDIO = window.TramAudio;
  var MODE = (window.TRAM_INTRO_MODE === 'full') ? 'full' : 'gentle';
  var KEY_SEEN = 'tram_intro_seen_v1';

  var PHOTOS = {
    platform: 'assets/img/intro/platform.jpg',
    carriage: 'assets/img/intro/carriage.jpg',
    tunnel: 'assets/img/intro/tunnel.jpg',
    tracks: 'assets/img/intro/tracks.jpg'
  };
  var SCARE_FRAMES = ['assets/img/cg_bag_head.png', 'assets/img/cg_gap_hang.png'];

  var preloadPromise = null;
  var session = null;
  var dom = null;
  var photoIdx = 0;
  var photoKey = null;
  var typingToken = 0;

  function el(id) { return document.getElementById(id); }

  function cacheDom() {
    if (dom) return dom;
    dom = {
      screen: el('screen-intro'),
      root: el('intro-root'),
      photos: [el('intro-photo-a'), el('intro-photo-b')],
      board: el('intro-board'),
      posts: el('intro-posts'),
      caption: el('intro-caption'),
      hotspot: el('intro-hotspot'),
      action: el('intro-action'),
      actionBtn: el('intro-action-btn'),
      btnText: el('intro-btn-text'),
      ghost: el('intro-ghost'),
      flash: el('intro-flash'),
      titlecard: el('intro-titlecard'),
      clock: el('intro-clock'),
      liveText: el('intro-live-text'),
      skip: el('intro-skip')
    };
    return dom;
  }

  /* ---------------- 预加载 ---------------- */
  function preload() {
    var urls = [];
    Object.keys(PHOTOS).forEach(function (k) { urls.push(PHOTOS[k]); });
    SCARE_FRAMES.forEach(function (u) { urls.push(u); });
    return Promise.all(urls.map(function (u) {
      return new Promise(function (res) {
        var im = new Image();
        im.onload = im.onerror = function () { res(); };
        im.src = u;
      });
    }));
  }
  function ready() {
    if (!preloadPromise) preloadPromise = preload();
    return preloadPromise;
  }
  function shouldPlay() {
    try { return !sessionStorage.getItem(KEY_SEEN); } catch (e) { return true; }
  }
  function markSeen() {
    try { sessionStorage.setItem(KEY_SEEN, '1'); } catch (e) {}
  }

  /* ---------------- 计时器（统一清理） ---------------- */
  function later(fn, ms) {
    var s = session;
    var id = setTimeout(function () {
      if (session && session === s && !session.finished) fn();
    }, ms);
    if (session) session.timers.push(id);
    return id;
  }
  function every(fn, ms) {
    var s = session;
    var id = setInterval(function () {
      if (session && session === s && !session.finished) fn();
    }, ms);
    if (session) session.intervals.push(id);
    return id;
  }

  /* ---------------- 场景工具 ---------------- */
  function setScene(name) {
    cacheDom().root.setAttribute('data-scene', name);
  }

  function setPhoto(key) {
    var d = cacheDom();
    if (key === photoKey) return;
    photoKey = key;
    var next = d.photos[1 - photoIdx];
    var cur = d.photos[photoIdx];
    var done = false;
    function swap() {
      if (done) return;
      done = true;
      next.classList.add('is-on');
      cur.classList.remove('is-on');
      photoIdx = 1 - photoIdx;
      next.onload = null;
    }
    next.onload = swap;
    next.onerror = swap;
    next.src = PHOTOS[key] || '';
    if (next.complete && next.naturalWidth) swap();
  }

  function glitch(ms) {
    var d = cacheDom();
    d.root.classList.remove('is-glitching');
    void d.root.offsetWidth;
    d.root.classList.add('is-glitching');
    later(function () { d.root.classList.remove('is-glitching'); }, ms || 520);
  }

  function flash(kind, ms) {
    var f = cacheDom().flash;
    f.className = 'intro-flash';
    void f.offsetWidth;
    f.className = 'intro-flash ' + (kind === 'red' ? 'is-red' : 'is-white');
    later(function () {
      if (f.className !== 'intro-flash') f.className = 'intro-flash';
    }, ms || 800);
  }

  function typeText(text, opts) {
    opts = opts || {};
    var d = cacheDom();
    var token = ++typingToken;
    var speed = opts.speed || 26;
    d.caption.textContent = '';
    d.caption.classList.add('is-typing');
    var i = 0;
    (function step() {
      if (!session || session.finished || token !== typingToken) return;
      if (i >= text.length) {
        d.caption.classList.remove('is-typing');
        if (opts.done) opts.done();
        return;
      }
      i++;
      d.caption.textContent = text.slice(0, i);
      var ch = text[i - 1];
      var wait = speed;
      if (ch === '\n') wait += 150;
      if ('。！？…'.indexOf(ch) >= 0) wait += 150;
      later(step, wait);
    })();
  }

  function renderBoard(lines, ticker) {
    var d = cacheDom();
    d.board.className = 'intro-board is-on' + (ticker ? ' is-ticker' : '');
    d.board.innerHTML = '';
    lines.forEach(function (pair, i) {
      var row = document.createElement('div');
      row.className = 'b-line' + (i === 0 && !ticker ? ' b-main' : '');
      if (Array.isArray(pair)) {
        var a = document.createElement('span');
        a.className = 'b-label';
        a.textContent = pair[0];
        var b = document.createElement('span');
        b.className = 'b-val';
        b.textContent = pair[1];
        row.appendChild(a);
        row.appendChild(b);
      } else {
        row.textContent = pair;
      }
      d.board.appendChild(row);
    });
  }

  /* ---------------- 交互控件 ---------------- */
  function clearAction() {
    var d = cacheDom();
    d.action.classList.remove('is-on');
    d.actionBtn.classList.remove('is-hold', 'is-holding');
    d.actionBtn.onclick = null;
    d.actionBtn.onpointerdown = null;
    d.actionBtn.onpointerup = null;
    d.actionBtn.onpointercancel = null;
    d.actionBtn.onpointerleave = null;
    d.actionBtn.style.setProperty('--p', '0');
    if (session) {
      if (session.holdRAF) { clearInterval(session.holdRAF); session.holdRAF = null; }
      session.actionMode = null;
      session.actionHandler = null;
      session.holdStart = null;
      session.holdEnd = null;
    }
  }

  function runAction() {
    if (!session || session.finished || session.actionMode !== 'click') return;
    var h = session.actionHandler;
    clearAction();
    if (h) h();
  }

  function setAction(label, handler) {
    var d = cacheDom();
    clearAction();
    if (!session || session.finished) return;
    d.btnText.textContent = label;
    d.action.classList.add('is-on');
    session.actionMode = 'click';
    session.actionHandler = handler;
    d.actionBtn.onclick = function (e) {
      if (e) e.stopPropagation();
      runAction();
    };
  }

  function setHoldAction(label, ms, handler) {
    var d = cacheDom();
    clearAction();
    if (!session || session.finished) return;
    d.btnText.textContent = label;
    d.actionBtn.classList.add('is-hold');
    d.action.classList.add('is-on');
    session.actionMode = 'hold';
    session.actionHandler = handler;

    function end(complete) {
      if (!session) return;
      if (session.holdRAF) { clearInterval(session.holdRAF); session.holdRAF = null; }
      d.actionBtn.classList.remove('is-holding');
      if (complete && session.actionMode === 'hold' && session.actionHandler) {
        var h = session.actionHandler;
        clearAction();
        h();
      } else if (!complete) {
        d.actionBtn.style.setProperty('--p', '0');
      }
    }
    function start(e) {
      if (e && e.preventDefault) e.preventDefault();
      if (!session || session.actionMode !== 'hold' || session.holdRAF) return;
      var t0 = performance.now();
      d.actionBtn.classList.add('is-holding');
      session.holdRAF = setInterval(function () {
        if (!session || session.actionMode !== 'hold') { clearInterval(session.holdRAF); session.holdRAF = null; return; }
        var k = Math.min(1, (performance.now() - t0) / ms);
        d.actionBtn.style.setProperty('--p', String(Math.round(k * 100)));
        if (k >= 1) end(true);
      }, 30);
    }
    d.actionBtn.onpointerdown = start;
    d.actionBtn.onpointerup = function () { end(false); };
    d.actionBtn.onpointercancel = function () { end(false); };
    d.actionBtn.onpointerleave = function () { end(false); };
    session.holdStart = start;
    session.holdEnd = end;
  }

  function showHotspot(onClick) {
    var d = cacheDom();
    d.hotspot.classList.add('is-on');
    d.hotspot.onclick = function (e) {
      if (e) e.stopPropagation();
      hideHotspot();
      onClick();
    };
  }
  function hideHotspot() {
    var d = cacheDom();
    d.hotspot.classList.remove('is-on');
    d.hotspot.onclick = null;
  }

  /* ---------------- 键盘 / 根点击 ---------------- */
  function onRootClick() {
    if (!session || session.finished) return;
    if (session.actionMode === 'title') { finish(); return; }
    if (session.actionMode === 'click') { runAction(); }
  }

  function onKeyDown(e) {
    if (!session || session.finished) return;
    if (e.key === 'Escape') {
      e.preventDefault();
      finish();
      return;
    }
    if (e.key === ' ' || e.key === 'Enter') {
      if (session.actionMode === 'title') {
        e.preventDefault();
        finish();
      } else if (session.actionMode === 'click') {
        e.preventDefault();
        runAction();
      } else if (session.actionMode === 'hold' && e.key === ' ') {
        e.preventDefault();
        if (!e.repeat && session.holdStart) session.holdStart();
      }
    }
  }
  function onKeyUp(e) {
    if (!session || session.finished) return;
    if (e.key === ' ' && session.actionMode === 'hold' && session.holdEnd) {
      session.holdEnd(false);
    }
  }

  /* ---------------- 剧情节拍 ---------------- */
  function beatStandby() {
    var d = cacheDom();
    session.stage = 'standby';
    setScene('standby');
    setPhoto('platform');
    d.clock.textContent = '23:47';
    d.liveText.textContent = '実況中継';
    typeText('末班车还有 4 分钟到站。\n站台上，只剩我一个人。', { speed: 30 });
    later(function () {
      setAction('点击屏幕 · 开始今晚的实况', function () {
        AUDIO.setAmb('station');
        AUDIO.sfx('heartbeat', { v: 0.35 });
        beatPlatform();
      });
    }, 1300);
  }

  function beatPlatform() {
    var d = cacheDom();
    clearAction();
    hideHotspot();
    session.stage = 'platform';
    setScene('platform');
    setPhoto('platform');
    d.liveText.textContent = '実況中継';
    d.clock.textContent = '23:47';
    renderBoard([
      ['終電 23:51発', '各駅停車'],
      ['行先', '— — —'],
      ['遅延', '20分以上']
    ], false);
    AUDIO.sfx('intro_train_arrive', { v: 0.8 });
    glitch(360);
    typeText('发车屏上的目的地，一直是乱码。\n……大概，只是故障吧。', { speed: 27 });
    later(function () {
      setAction('按下发车铃 · 乘上末班车', function () {
        if (!session || session.finished) return;
        AUDIO.sfx('train_chime', { v: 0.85 });
        AUDIO.sfx('intro_door', { v: 0.8 });
        flash('white', 820);
        glitch(560);
        later(function () { beatCarriage(); }, 640);
      });
    }, 2000);
  }

  function windowAction() {
    if (!session || session.finished || session.stage !== 'carriage') return;
    session.stage = 'zooming';
    hideHotspot();
    clearAction();
    AUDIO.sfx('intro_whoosh', { v: 0.8 });
    AUDIO.sfx('intro_glitch', { v: 0.5 });
    cacheDom().root.classList.add('is-zoom');
    later(function () { beatTunnel(); }, 860);
  }

  function beatCarriage() {
    var d = cacheDom();
    clearAction();
    hideHotspot();
    session.stage = 'carriage';
    setScene('carriage');
    setPhoto('carriage');
    AUDIO.setAmb('train');
    d.liveText.textContent = '車内';
    d.clock.textContent = '23:52';
    renderBoard([['次は', '— — —']], true);
    var line = MODE === 'full'
      ? '车厢里只有寥寥几人，谁都没有说话。\n……总觉得，有人一直在看着我。'
      : '车厢里只有寥寥几人，谁都没有说话。\n车窗上映着我的影子。';
    typeText(line, { speed: 27 });
    later(function () {
      showHotspot(windowAction);
      setAction('点击车窗 · 看看外面', windowAction);
    }, 2100);
  }

  function revealStation() {
    if (!session || session.finished || session.stage !== 'tunnel') return;
    session.stage = 'reveal';
    var d = cacheDom();
    hideHotspot();
    clearAction();
    AUDIO.sfx('intro_glitch', { v: 0.9 });
    AUDIO.sfx('intro_whoosh', { v: 0.6 });
    glitch(600);
    renderBoard([['まもなく', MODE === 'full' ? 'きさらぎ' : '終電']], false);
    if (MODE === 'full') {
      AUDIO.sfx('sting_scare', { v: 0.5 });
      AUDIO.sfx('whisper_creepy', { v: 0.6 });
      SCARE_FRAMES.forEach(function (src, i) {
        later(function () {
          if (!session || session.finished) return;
          d.ghost.style.backgroundImage = 'url("' + src + '")';
          d.ghost.classList.add('is-on');
          glitch(260);
          later(function () { d.ghost.classList.remove('is-on'); }, 170);
        }, i * 250);
      });
    } else {
      AUDIO.sfx('blink_ding', { v: 0.5 });
    }
    later(function () {
      d.board.classList.remove('is-on');
      d.ghost.classList.remove('is-on');
      beatTitle();
    }, MODE === 'full' ? 940 : 780);
  }

  function beatTunnel() {
    var d = cacheDom();
    clearAction();
    hideHotspot();
    session.stage = 'tunnel';
    setScene('tunnel');
    setPhoto('tunnel');
    d.root.classList.remove('is-zoom');
    AUDIO.setAmb('wind');
    AUDIO.sfx('ear_ring', { v: 0.32 });
    d.liveText.textContent = MODE === 'full' ? '接続不安定' : '記録中';
    d.clock.textContent = '23:52';
    var seq = ['00:14', '00:47', '01:03', '01:47', '02:19', '--:--', '??:??'];
    var si = 0;
    var tk = every(function () {
      if (si < seq.length) {
        d.clock.textContent = seq[si++];
        glitch(160);
      } else {
        clearInterval(tk);
      }
    }, 280);

    var posts = MODE === 'full'
      ? ['電車、20分以上止まらない', 'それ、きさらぎ駅じゃない？', '降りるな。車掌室の扉も開かない', '……こっちを見てる']
      : ['この電車、ずっと止まらないね', '次はどこに着くんだろう', '窓の外、真っ暗だ', '気をつけて'];
    d.posts.innerHTML = '';
    posts.forEach(function (txt, i) {
      later(function () {
        if (!session || session.finished) return;
        var item = document.createElement('div');
        item.className = 'post' + (MODE === 'full' && i === posts.length - 1 ? ' post-red' : '');
        var no = document.createElement('span');
        no.className = 'pno';
        no.textContent = '>>' + (i + 1) + ' ：';
        item.appendChild(no);
        item.appendChild(document.createTextNode(txt));
        d.posts.appendChild(item);
        if (MODE === 'full' && i === posts.length - 1) glitch(420);
      }, 420 + i * 500);
    });

    var cap = MODE === 'full'
      ? '我屏住呼吸，凑近车窗——\n必须看清，下一站到底是哪里——'
      : '我把脸贴近车窗，想看清下一站的站名——';
    typeText(cap, { speed: 25 });
    later(function () {
      setHoldAction('长按 · 抬头看清站名', 1200, revealStation);
    }, 2650);
  }

  function beatTitle() {
    var d = cacheDom();
    clearAction();
    hideHotspot();
    session.stage = 'title';
    setScene('title');
    setPhoto('tracks');
    d.board.className = 'intro-board';
    d.board.innerHTML = '';
    d.posts.innerHTML = '';
    d.caption.textContent = '';
    d.caption.classList.remove('is-typing');
    typingToken++;
    d.titlecard.classList.add('is-on');
    session.actionMode = 'title';
    AUDIO.setAmb(null);
    AUDIO.sfx('intro_title_hit', { v: 0.95 });
    if (MODE === 'full') {
      later(function () { AUDIO.sfx('whisper_creepy', { v: 0.4 }); }, 750);
    }
    later(function () { finish(); }, 9000);
  }

  /* ---------------- 开始 / 结束 ---------------- */
  function resetDom() {
    var d = cacheDom();
    d.root.setAttribute('data-mode', MODE);
    d.root.setAttribute('data-scene', 'standby');
    d.root.classList.remove('is-glitching', 'is-zoom');
    d.photos.forEach(function (p) {
      p.classList.remove('is-on');
      p.onload = null;
      p.onerror = null;
      p.removeAttribute('src');
    });
    photoIdx = 0;
    photoKey = null;
    typingToken++;
    d.board.className = 'intro-board';
    d.board.innerHTML = '';
    d.posts.innerHTML = '';
    d.caption.textContent = '';
    d.caption.classList.remove('is-typing');
    d.clock.textContent = '23:47';
    d.liveText.textContent = '実況中継';
    d.action.classList.remove('is-on');
    d.actionBtn.classList.remove('is-hold', 'is-holding');
    d.actionBtn.style.setProperty('--p', '0');
    d.btnText.textContent = '';
    d.hotspot.classList.remove('is-on');
    d.hotspot.onclick = null;
    d.ghost.classList.remove('is-on');
    d.ghost.style.backgroundImage = '';
    d.flash.className = 'intro-flash';
    d.titlecard.classList.remove('is-on');
  }

  function cleanup() {
    var d = cacheDom();
    if (session) {
      session.timers.forEach(clearTimeout);
      session.intervals.forEach(clearInterval);
      if (session.holdRAF) clearInterval(session.holdRAF);
    }
    clearAction();
    hideHotspot();
    document.removeEventListener('keydown', onKeyDown, true);
    document.removeEventListener('keyup', onKeyUp, true);
    d.root.removeEventListener('click', onRootClick);
    d.flash.className = 'intro-flash';
    d.ghost.classList.remove('is-on');
    d.root.classList.remove('is-glitching', 'is-zoom');
    d.titlecard.classList.remove('is-on');
    d.board.className = 'intro-board';
    d.posts.innerHTML = '';
    d.caption.textContent = '';
    d.caption.classList.remove('is-typing');
    d.screen.classList.remove('is-active');
    session = null;
  }

  function finish() {
    if (!session || session.finished) return;
    session.finished = true;
    markSeen();
    var cb = session.onFinish;
    cleanup();
    if (cb) cb();
  }

  function play(opts) {
    opts = opts || {};
    var d = cacheDom();
    if (session) cleanup();
    session = {
      timers: [],
      intervals: [],
      onFinish: opts.onFinish || function () {},
      finished: false,
      stage: 'standby',
      actionMode: null,
      actionHandler: null,
      holdRAF: null,
      holdStart: null,
      holdEnd: null
    };
    resetDom();
    var all = document.querySelectorAll('.screen');
    for (var i = 0; i < all.length; i++) all[i].classList.remove('is-active');
    d.screen.classList.add('is-active');
    AUDIO.stopAllSfx();
    AUDIO.setBgm(null, 450);
    AUDIO.setAmb(null);
    d.root.addEventListener('click', onRootClick);
    document.addEventListener('keydown', onKeyDown, true);
    document.addEventListener('keyup', onKeyUp, true);
    if (d.skip && !d.skip._bound) {
      d.skip._bound = true;
      d.skip.addEventListener('click', function (e) {
        if (e) e.stopPropagation();
        if (session) {
          AUDIO.sfx('ui_click', { v: 0.6 });
          finish();
        }
      });
    }
    beatStandby();
  }

  return {
    mode: MODE,
    ready: ready,
    shouldPlay: shouldPlay,
    play: play,
    finish: finish
  };
})();

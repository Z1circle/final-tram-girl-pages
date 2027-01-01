/* ============================================================
   《终电少女》游戏核心逻辑
   - 标题画面 / 新游戏 / 对话逐字 / 选项 / 结局
   - 存档：自动存档 + 3 个手动槽位（localStorage）
   - 画面切换、特效、音效触发、BGM 切换
   依赖：js/story.js（window.TRAM_STORY）、js/audio.js（window.TramAudio）
   ============================================================ */
(function () {
  'use strict';

  var STORY = window.TRAM_STORY;
  var PAGES = STORY.pages;
  var META = STORY.meta;
  var AUDIO = window.TramAudio;

  var KEY_AUTO = 'tram_girl_auto_v1';
  var KEY_SLOTS = 'tram_girl_slots_v1';
  var KEY_ENDINGS = 'tram_girl_endings_v1';
  var KEY_SETTINGS = 'tram_girl_settings_v1';
  var SLOT_COUNT = 3;

  var IMG = {
    title_bg: 'assets/img/title_bg.png',
    bg_station_night: 'assets/img/bg_station_night.png',
    bg_street_day: 'assets/img/bg_street_day.png',
    bg_train: 'assets/img/bg_train.png',
    bg_home: 'assets/img/bg_home.png',
    char_maki: 'assets/img/char_maki.png',
    char_yui: 'assets/img/char_yui.png',
    char_yamato: 'assets/img/char_yamato.png',
    char_cloak_bag: 'assets/img/char_cloak_bag.png',
    char_cloak_hood: 'assets/img/char_cloak_hood.png',
    cg_bag_head: 'assets/img/cg_bag_head.png',
    cg_phone_maki_1: 'assets/img/cg_phone_maki_1.png',
    cg_phone_maki_2: 'assets/img/cg_phone_maki_2.png',
    cg_window_dark: 'assets/img/cg_window_dark.png',
    cg_window_red: 'assets/img/cg_window_red.png',
    cg_gap_hang: 'assets/img/cg_gap_hang.png',
    cg_mouth_1: 'assets/img/cg_mouth_1.png',
    cg_mouth_2: 'assets/img/cg_mouth_2.png',
    cg_mouth_3: 'assets/img/cg_mouth_3.png',
    cg_living_room: 'assets/img/cg_living_room.png',
    cg_hug: 'assets/img/cg_hug.png'
  };

  var SP_COLOR = {
    '結衣': '#ffd76a',
    '真紀': '#7fe9f5',
    '大和': '#ffb27a',
    '奇怪的人': '#c6b3ff',
    '真紀、大和': '#ffe0a8'
  };
  var SPEED_MS = { slow: 55, normal: 28, fast: 12, instant: 0 };

  function $(sel) { return document.querySelector(sel); }
  function $$(sel) { return Array.prototype.slice.call(document.querySelectorAll(sel)); }

  function loadJSON(key, fb) {
    try {
      var s = localStorage.getItem(key);
      return s ? JSON.parse(s) : fb;
    } catch (e) { return fb; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (m) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m];
    });
  }
  function pad(n) { return ('000' + n).slice(-3); }
  function hexToRgba(hex, a) {
    var h = hex.replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }
  function fmtTime(ts) {
    var d = new Date(ts);
    function z(n) { return n < 10 ? '0' + n : '' + n; }
    return d.getFullYear() + '/' + z(d.getMonth() + 1) + '/' + z(d.getDate()) + ' ' + z(d.getHours()) + ':' + z(d.getMinutes());
  }

  /* ---------------- 运行状态 ---------------- */
  var mode = 'loading'; // loading | title | game | ending
  var S = null; // 当前周目：{ page, lastChoice, history, startedAt, updatedAt }
  var typing = null;
  var blankTimer = null;
  var advanceLock = 0;
  var bgKeyNow = null;
  var bgCurIdx = 0;
  var charNow = null;
  var audioHintTimer = null;
  var modalOpen = false;

  var settings = (function () {
    var d = { bgmVol: 0.72, sfxVol: 0.85, speed: 'normal' };
    var s = loadJSON(KEY_SETTINGS, null);
    if (s) {
      if (typeof s.bgmVol === 'number') d.bgmVol = s.bgmVol;
      if (typeof s.sfxVol === 'number') d.sfxVol = s.sfxVol;
      if (SPEED_MS[s.speed] != null) d.speed = s.speed;
    }
    return d;
  })();

  var stage = $('#stage');
  var screens = {
    loading: $('#screen-loading'),
    intro: $('#screen-intro'),
    title: $('#screen-title'),
    game: $('#screen-game'),
    ending: $('#screen-ending')
  };
  var modalBackdrop = $('#modal-backdrop');
  var modalEl = $('#modal');

  /* ---------------- 舞台缩放 ---------------- */
  function fitStage() {
    var s = Math.min(window.innerWidth / 1600, window.innerHeight / 900);
    stage.style.transform = 'translate(' + (-800 * s) + 'px,' + (-450 * s) + 'px) scale(' + s + ')';
  }

  function showScreen(name) {
    Object.keys(screens).forEach(function (k) {
      if (k === name) screens[k].classList.add('is-active');
      else screens[k].classList.remove('is-active');
    });
  }

  /* ---------------- 资源预加载 ---------------- */
  function preloadImages(onProgress) {
    var keys = Object.keys(IMG);
    var done = 0;
    return new Promise(function (resolve) {
      if (!keys.length) { resolve(); return; }
      keys.forEach(function (k) {
        var img = new Image();
        function finish() {
          done++;
          if (onProgress) onProgress(done, keys.length);
          if (done >= keys.length) resolve();
        }
        img.onload = finish;
        img.onerror = finish;
        img.src = IMG[k];
      });
    });
  }

  /* ---------------- 存档数据 ---------------- */
  function defaultRun() {
    return { page: META.startPage, lastChoice: null, history: [], startedAt: Date.now(), updatedAt: Date.now() };
  }
  function autoState() {
    var a = loadJSON(KEY_AUTO, null);
    if (!a || typeof a.page !== 'number' || !PAGES[String(a.page)]) return null;
    return a;
  }
  function saveAuto() {
    if (!S) return;
    S.updatedAt = Date.now();
    saveJSON(KEY_AUTO, S);
  }
  function getSlots() {
    var arr = loadJSON(KEY_SLOTS, []);
    if (!Array.isArray(arr)) arr = [];
    while (arr.length < SLOT_COUNT) arr.push(null);
    return arr;
  }
  function setSlots(arr) { saveJSON(KEY_SLOTS, arr); }
  function cloneState(st) { return JSON.parse(JSON.stringify(st)); }
  function getUnlocked() {
    var u = loadJSON(KEY_ENDINGS, {});
    return (u && typeof u === 'object') ? u : {};
  }

  function describeState(st) {
    if (!st) return null;
    var p = PAGES[String(st.page)];
    if (!p) return null;
    var title, sub;
    if (p.type === 'ending') {
      var E = META.endings[p.ending];
      title = '结局' + E.num + '「' + E.name + '」';
      sub = 'P' + pad(st.page) + ' · ' + (p.text || '');
    } else if (p.type === 'choice') {
      title = (p.action ? '行动：' : '选项：') + p.options.map(function (o, i) {
        return (p.options.length > 1 ? 'AB'[i] + ' ' : '') + o.label;
      }).join(' / ');
      sub = 'P' + pad(st.page) + (p.prompt ? ' · ' + p.prompt : '');
    } else {
      title = 'P' + pad(st.page) + ' · ' + (p.speaker ? p.speaker + '：' : '') + (p.text || '');
      sub = p.speaker ? '对白' : '旁白';
    }
    return { title: title, sub: sub, time: fmtTime(st.updatedAt || Date.now()) };
  }

  /* ---------------- 标题画面 ---------------- */
  function refreshTitle() {
    var a = autoState();
    var note = $('#title-save-note');
    if (a) {
      var d = describeState(a);
      note.textContent = '继续 · P' + pad(a.page);
      note.classList.add('has-save');
      if (d) note.title = d.title;
    } else {
      note.textContent = '暂无存档';
      note.classList.remove('has-save');
      note.title = '';
    }
    if (typeof refreshTitleEndings === 'function') refreshTitleEndings();
  }

  /* ---------------- 设置 / 结局收集 / 历史 / 最后选择重来 ---------------- */
  var ENDING_ORDER = ['e1', 'e2', 'e3', 'e4', 'e5', 'e6'];

  function saveSettings() {
    saveJSON(KEY_SETTINGS, { bgmVol: settings.bgmVol, sfxVol: settings.sfxVol, speed: settings.speed });
  }

  function refreshTitleEndings() {
    var box = $('#title-endings');
    if (!box) return;
    var unlocked = getUnlocked();
    var count = ENDING_ORDER.filter(function (id) { return !!unlocked[id]; }).length;
    var html = '<div class="title-endings-head"><span>结局收集</span><b>' + count + ' / 6</b></div><div class="te-grid">';
    ENDING_ORDER.forEach(function (id) {
      var E = META.endings[id];
      var on = !!unlocked[id];
      html += '<div class="te-item kind-' + E.kind + (on ? ' is-on' : '') + '">' +
        '<span>' + E.num + '</span><span>' + (on ? E.name : '？？？') + '</span></div>';
    });
    html += '</div>';
    box.innerHTML = html;
    box.classList.add('is-on');
  }

  function onEndingShown(eid, E, unlocked) {
    var count = ENDING_ORDER.filter(function (id) { return !!unlocked[id]; }).length;
    var pg = $('#ending-progress');
    if (pg) pg.textContent = '结局收集 ' + count + ' / 6';
    var retry = $('#btn-ending-retry');
    if (retry) {
      if (S && S.lastChoice && PAGES[String(S.lastChoice)]) {
        retry.style.display = '';
        retry.onclick = function () {
          AUDIO.sfx('ui_click', { v: 0.7 });
          retryFromChoice();
        };
      } else {
        retry.style.display = 'none';
      }
    }
  }

  function retryFromChoice() {
    if (!S || !S.lastChoice || !PAGES[String(S.lastChoice)]) return;
    mode = 'game';
    showScreen('game');
    gotoPage(S.lastChoice);
  }

  function openSettingsModal() {
    var html = '<h2>设置</h2>' +
      '<div class="modal-sub">音量、文字速度与全屏设置，修改后立即生效并自动保存在本机</div>' +
      '<button class="modal-close" data-close aria-label="关闭">×</button>' +
      '<div class="modal-scroll">' +
      '<div class="set-row"><div class="set-label">BGM 音量</div><div class="set-ctrl">' +
      '<input type="range" id="set-bgm" min="0" max="100" step="1" value="' + Math.round(settings.bgmVol * 100) + '">' +
      '<span class="set-val" id="set-bgm-val">' + Math.round(settings.bgmVol * 100) + '%</span></div></div>' +
      '<div class="set-row"><div class="set-label">音效音量</div><div class="set-ctrl">' +
      '<input type="range" id="set-sfx" min="0" max="100" step="1" value="' + Math.round(settings.sfxVol * 100) + '">' +
      '<span class="set-val" id="set-sfx-val">' + Math.round(settings.sfxVol * 100) + '%</span></div></div>' +
      '<div class="set-row"><div class="set-label">文字速度</div><div class="set-ctrl"><div class="seg" id="set-speed">' +
      [['slow', '慢'], ['normal', '标准'], ['fast', '快'], ['instant', '瞬间']].map(function (it) {
        return '<button type="button" data-speed="' + it[0] + '" class="' + (settings.speed === it[0] ? 'is-on' : '') + '">' + it[1] + '</button>';
      }).join('') +
      '</div></div></div>' +
      '<div class="set-row"><div class="set-label">全屏显示</div><div class="set-ctrl">' +
      '<button type="button" class="btn small" id="btn-fullscreen">' + (document.fullscreenElement ? '退出全屏' : '进入全屏') + '</button>' +
      '<span style="font-size:17px;color:rgba(226,238,255,.48);letter-spacing:1px">也可以用浏览器 F11</span></div></div>' +
      '</div>' +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>完成</button></div>';

    openModal(html, function (root) {
      var bgm = root.querySelector('#set-bgm');
      var sfx = root.querySelector('#set-sfx');
      bgm.addEventListener('input', function () {
        settings.bgmVol = Number(bgm.value) / 100;
        root.querySelector('#set-bgm-val').textContent = bgm.value + '%';
        AUDIO.setVolumes({ bgmVol: settings.bgmVol });
        saveSettings();
      });
      sfx.addEventListener('input', function () {
        settings.sfxVol = Number(sfx.value) / 100;
        root.querySelector('#set-sfx-val').textContent = sfx.value + '%';
        AUDIO.setVolumes({ sfxVol: settings.sfxVol });
        saveSettings();
      });
      sfx.addEventListener('change', function () { AUDIO.sfx('ui_click', { v: 0.75 }); });
      root.querySelectorAll('#set-speed button').forEach(function (b) {
        b.addEventListener('click', function () {
          settings.speed = b.getAttribute('data-speed');
          root.querySelectorAll('#set-speed button').forEach(function (x) {
            x.classList.toggle('is-on', x === b);
          });
          saveSettings();
          AUDIO.sfx('ui_click', { v: 0.6 });
        });
      });
      var fsBtn = root.querySelector('#btn-fullscreen');
      fsBtn.addEventListener('click', function () {
        if (document.fullscreenElement) {
          if (document.exitFullscreen) document.exitFullscreen();
        } else if (document.documentElement.requestFullscreen) {
          var p = document.documentElement.requestFullscreen();
          if (p && p.catch) p.catch(function () {});
        }
      });
    });
  }

  function openHistoryModal() {
    var items = (S && S.history) ? S.history : [];
    var html = '<h2>对话历史</h2>' +
      '<div class="modal-sub">本次游玩已读过的台词与做过的选择（共 ' + items.length + ' 条）</div>' +
      '<button class="modal-close" data-close aria-label="关闭">×</button>' +
      '<div class="modal-scroll history-list">';
    if (!items.length) {
      html += '<div class="h-empty">还没有对话记录</div>';
    } else {
      items.forEach(function (it) {
        if (it.k === 'choice') {
          html += '<div class="h-item h-choice">▶ 选择：' + esc(it.x) + '</div>';
        } else if (it.k === 'say') {
          var col = it.s ? (SP_COLOR[it.s] || '#ffd76a') : 'rgba(226,238,255,.55)';
          html += '<div class="h-item">' +
            '<div class="h-speaker" style="color:' + col + '">' + esc(it.s || '旁白') + '</div>' +
            '<div class="h-text">' + esc(it.x || '') + '</div></div>';
        }
      });
    }
    html += '</div>';
    openModal(html, function (root) {
      var sc = root.querySelector('.history-list');
      if (sc) sc.scrollTop = sc.scrollHeight;
    });
  }

  function scheduleAudioHint() {
    clearTimeout(audioHintTimer);
    var hint = $('#audio-hint');
    hint.classList.remove('is-on');
    if (AUDIO.isPlaying()) return;
    audioHintTimer = setTimeout(function () {
      if (mode === 'title' && !AUDIO.isPlaying()) hint.classList.add('is-on');
    }, 900);
  }

  function goTitle() {
    mode = 'title';
    if (typing) { clearInterval(typing.timer); typing = null; }
    clearTimeout(blankTimer); blankTimer = null;
    closeModal();
    $('#choice-layer').classList.remove('is-on');
    $('#blank-layer').classList.remove('is-on');
    $('#advance-hint').classList.remove('is-on');
    $('#dialogue').classList.remove('is-on');
    $('#next-ind').classList.remove('is-on');
    AUDIO.stopAllSfx();
    AUDIO.setAmb(null);
    AUDIO.setBgm('title', 900);
    refreshTitle();
    showScreen('title');
    scheduleAudioHint();
  }

  function startNewGame() {
    S = defaultRun();
    saveAuto();
    enterGame();
  }

  function enterGame() {
    mode = 'game';
    showScreen('game');
    renderPage(S.page);
  }

  function onStartClick() {
    AUDIO.sfx('ui_click', { v: 0.7 });
    var a = autoState();
    if (a) {
      var d = describeState(a);
      var brief = d ? d.title : ('P' + pad(a.page));
      if (brief.length > 26) brief = brief.slice(0, 26) + '…';
      openConfirm(
        '开始新游戏',
        '已有自动存档：' + brief + '\n开始新游戏会覆盖自动存档；手动存档与已收集结局会保留。是否继续？',
        '开始新游戏', '取消',
        function () { startNewGame(); }
      );
    } else {
      startNewGame();
    }
  }

  /* ---------------- 翻页 ---------------- */
  function gotoPage(page) {
    S.page = page;
    saveAuto();
    renderPage(page);
  }

  function renderPage(page) {
    var p = PAGES[String(page)];
    if (!p) return;
    clearTimeout(blankTimer); blankTimer = null;
    advanceLock = 0;

    setBackground(p.cg || p.bg);
    setSprite(p.char || null);
    $('#scene-vignette').classList.toggle('is-flashback', !!p.flashback);

    AUDIO.setAmb(p.amb || null);
    if (p.type !== 'ending') {
      var bgm = p.bgm || (page >= 109 ? 'warm' : 'game');
      AUDIO.setBgm(bgm, 900);
    }

    if (p.fx) {
      p.fx.forEach(function (fx) { triggerFx(fx); });
    }
    if (p.sfx) {
      p.sfx.forEach(function (c) {
        AUDIO.sfx(c.n, { v: c.v, d: c.d || 0, cut: c.cut || 0 });
      });
    }

    var dlg = $('#dialogue');
    var choiceLayer = $('#choice-layer');
    var blankLayer = $('#blank-layer');
    var advHint = $('#advance-hint');

    if (p.type === 'ending') {
      showEnding(p.ending);
      return;
    }

    choiceLayer.classList.remove('is-on');
    blankLayer.classList.remove('is-on');
    advHint.classList.remove('is-on');
    dlg.classList.remove('is-on');
    $('#next-ind').classList.remove('is-on');
    if (typing) { clearInterval(typing.timer); typing = null; }

    if (p.type === 'blank') {
      blankLayer.classList.add('is-on');
      blankTimer = setTimeout(function () {
        if (mode === 'game' && S && S.page === page) gotoPage(page + 1);
      }, 950);
      return;
    }
    if (p.type === 'choice') {
      renderChoice(p);
      return;
    }
    if (p.type === 'plain') {
      advHint.classList.add('is-on');
      return;
    }
    renderDialogue(page, p);
  }

  function setBackground(key) {
    if (!key) return;
    var url = IMG[key];
    if (!url || key === bgKeyNow) return;
    bgKeyNow = key;
    var imgs = [$('#bg-a'), $('#bg-b')];
    var cur = imgs[bgCurIdx];
    var nxt = imgs[1 - bgCurIdx];
    var swapped = false;
    function swap() {
      if (swapped) return;
      swapped = true;
      nxt.classList.add('is-on');
      cur.classList.remove('is-on');
      bgCurIdx = 1 - bgCurIdx;
    }
    nxt.onload = swap;
    nxt.onerror = swap;
    nxt.src = url;
    if (nxt.complete && nxt.naturalWidth) swap();
  }

  function setSprite(ch) {
    var el = $('#sprite');
    if (ch === charNow) return;
    charNow = ch;
    if (!ch) {
      el.classList.remove('is-on');
      return;
    }
    el.className = 'sprite sp-' + ch;
    el.onload = function () { el.classList.add('is-on'); };
    el.onerror = function () { el.classList.remove('is-on'); };
    el.src = IMG['char_' + ch];
    if (el.complete && el.naturalWidth) {
      el.classList.remove('is-on');
      void el.offsetWidth;
      el.classList.add('is-on');
    }
  }

  function triggerFx(fx) {
    var scene = $('#scene');
    if (fx === 'shake') {
      scene.classList.remove('fx-shake');
      void scene.offsetWidth;
      scene.classList.add('fx-shake');
      setTimeout(function () { scene.classList.remove('fx-shake'); }, 620);
    } else if (fx === 'flashwhite') {
      var f1 = $('#scene-flash');
      f1.classList.remove('fx-flashwhite');
      void f1.offsetWidth;
      f1.classList.add('fx-flashwhite');
      setTimeout(function () { f1.classList.remove('fx-flashwhite'); }, 1220);
    } else if (fx === 'flashred') {
      var f2 = $('#scene-red');
      f2.classList.remove('fx-flashred');
      void f2.offsetWidth;
      f2.classList.add('fx-flashred');
      setTimeout(function () { f2.classList.remove('fx-flashred'); }, 960);
    }
  }

  function renderDialogue(page, p) {
    if (!S.history) S.history = [];
    var last = S.history[S.history.length - 1];
    if (!last || last.k !== 'say' || last.p !== page) {
      S.history.push({ k: 'say', p: page, s: p.speaker || null, x: p.text || '' });
      if (S.history.length > 400) S.history.shift();
      saveAuto();
    }
    var dlg = $('#dialogue');
    var sp = $('#speaker');
    dlg.classList.add('is-on');
    if (p.speaker) {
      dlg.classList.remove('no-speaker');
      sp.textContent = p.speaker;
      var col = SP_COLOR[p.speaker] || '#ffffff';
      sp.style.color = col;
      sp.style.background = hexToRgba(col, 0.14);
    } else {
      dlg.classList.add('no-speaker');
      sp.textContent = '';
    }
    var txt = $('#dialogue-text');
    txt.textContent = '';
    startTyping(txt, p.text || '');
  }

  function startTyping(el, text) {
    var delay = SPEED_MS[settings.speed];
    if (delay == null) delay = SPEED_MS.normal;
    if (typing) { clearInterval(typing.timer); typing = null; }
    var nextInd = $('#next-ind');
    nextInd.classList.remove('is-on');
    if (delay <= 0) {
      el.textContent = text;
      nextInd.classList.add('is-on');
      typing = { full: text, idx: text.length, done: true, timer: null };
      return;
    }
    var t = { full: text, idx: 0, done: false, timer: null };
    typing = t;
    t.timer = setInterval(function () {
      if (typing !== t) { clearInterval(t.timer); return; }
      t.idx++;
      el.textContent = t.full.slice(0, t.idx);
      if (t.idx >= t.full.length) {
        clearInterval(t.timer);
        t.timer = null;
        t.done = true;
        nextInd.classList.add('is-on');
      }
    }, delay);
  }

  function finishTyping() {
    if (!typing || typing.done) return;
    clearInterval(typing.timer);
    typing.timer = null;
    typing.done = true;
    typing.idx = typing.full.length;
    $('#dialogue-text').textContent = typing.full;
    $('#next-ind').classList.add('is-on');
  }

  function renderChoice(p) {
    var layer = $('#choice-layer');
    var promptEl = $('#choice-prompt');
    var list = $('#choice-list');
    promptEl.textContent = p.prompt || '';
    list.innerHTML = '';
    p.options.forEach(function (opt, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cbtn';
      if (!p.action) {
        var badge = document.createElement('span');
        badge.className = 'letter';
        badge.textContent = 'AB'[idx] || String(idx + 1);
        b.appendChild(badge);
      }
      var label = document.createElement('span');
      label.className = 'cbtn-text';
      label.textContent = opt.label;
      b.appendChild(label);
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        chooseOption(p, opt);
      });
      list.appendChild(b);
    });
    layer.classList.add('is-on');
    AUDIO.sfx('choice_appear', { v: 0.85 });
  }

  function chooseOption(p, opt) {
    if (mode !== 'game' || modalOpen) return;
    AUDIO.sfx('choice_select', { v: 0.85 });
    if (p.options.length > 1) S.lastChoice = S.page;
    if (!S.history) S.history = [];
    S.history.push({ k: 'choice', p: S.page, x: opt.label });
    gotoPage(opt.goto);
  }

  function advance() {
    if (mode !== 'game' || modalOpen || !S) return;
    var p = PAGES[String(S.page)];
    if (!p) return;
    if ($('#choice-layer').classList.contains('is-on')) return;
    var now = performance.now();
    if (now - advanceLock < 120) return;
    advanceLock = now;
    if (p.type === 'blank') {
      clearTimeout(blankTimer);
      blankTimer = null;
      gotoPage(S.page + 1);
      return;
    }
    if (p.type === 'plain') {
      gotoPage(S.page + 1);
      return;
    }
    if (p.type === 'say') {
      if (typing && !typing.done) { finishTyping(); return; }
      gotoPage(S.page + 1);
      return;
    }
  }

  /* ---------------- 结局 ---------------- */
  function showEnding(eid) {
    var E = META.endings[eid];
    if (!E) return;
    mode = 'ending';
    if (typing) { clearInterval(typing.timer); typing = null; }
    clearTimeout(blankTimer); blankTimer = null;

    var unlocked = getUnlocked();
    if (!unlocked[eid]) {
      unlocked[eid] = true;
      saveJSON(KEY_ENDINGS, unlocked);
    }

    AUDIO.setBgm(null, 950);
    AUDIO.setAmb(null);
    setTimeout(function () {
      AUDIO.sfx(E.kind === 'true' ? 'ending_true' : 'ending_dark', { v: 0.9 });
    }, 420);

    var scr = $('#screen-ending');
    scr.className = 'screen kind-' + E.kind;
    $('#ending-no').textContent = 'ENDING ' + E.num + ' / 06';
    $('#ending-tag').textContent = E.tag;
    $('#ending-name').textContent = E.name;
    $('#ending-desc').textContent = E.desc;
    $('#ending-cond').textContent = '达成：' + E.condition;
    $('#ending-the-end').textContent = E.title;

    if (typeof onEndingShown === 'function') onEndingShown(eid, E, unlocked);

    showScreen('ending');
  }

  /* ---------------- 弹窗基础 ---------------- */
  function openModal(html, onBind) {
    modalEl.innerHTML = html;
    modalBackdrop.classList.add('is-on');
    modalBackdrop.setAttribute('aria-hidden', 'false');
    modalOpen = true;
    modalEl.querySelectorAll('[data-close]').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        closeModal();
      });
    });
    if (onBind) onBind(modalEl);
  }

  function closeModal() {
    modalOpen = false;
    modalBackdrop.classList.remove('is-on');
    modalBackdrop.setAttribute('aria-hidden', 'true');
    modalEl.innerHTML = '';
  }

  function openConfirm(title, message, okText, cancelText, onOk) {
    var lines = String(message).split('\n').map(function (l) { return esc(l); }).join('<br>');
    var html = '<h2>' + esc(title) + '</h2>' +
      '<button class="modal-close" data-close aria-label="关闭">×</button>' +
      '<p class="confirm-msg">' + lines + '</p>' +
      '<div class="modal-actions">' +
      '<button class="btn" data-act="cancel">' + esc(cancelText) + '</button>' +
      '<button class="btn primary" data-act="ok">' + esc(okText) + '</button></div>';
    openModal(html, function (root) {
      root.querySelector('[data-act="cancel"]').addEventListener('click', function (e) {
        e.stopPropagation();
        closeModal();
      });
      root.querySelector('[data-act="ok"]').addEventListener('click', function (e) {
        e.stopPropagation();
        closeModal();
        if (onOk) onOk();
      });
    });
  }

  /* ---------------- 存档面板 ---------------- */
  function slotCard(kind, idx, st, cls, canSave) {
    var d = describeState(st);
    var empty = !d;
    var html = '<div class="slot ' + cls + (empty ? ' is-empty' : '') + '" data-kind="' + kind + '" data-idx="' + idx + '">';
    html += '<div class="slot-badge">' + (kind === 'auto' ? '自动存档' : '存档 ' + (idx + 1)) + '</div>';
    html += '<div class="slot-info">';
    html += '<div class="slot-title">' + (empty ? '（空）' : esc(d.title)) + '</div>';
    html += '<div class="slot-meta">' + (empty ? '尚未保存进度' : esc(d.time + ' · ' + d.sub)) + '</div>';
    html += '</div><div class="slot-btns">';
    if (canSave && kind === 'slot') {
      html += '<button class="btn small primary" data-act="save">' + (empty ? '保存' : '覆盖保存') + '</button>';
    }
    if (!empty) {
      html += '<button class="btn small" data-act="load">读取</button>';
    }
    html += '</div></div>';
    return html;
  }

  function buildSlotHtml(auto, slots, canSave) {
    var out = [slotCard('auto', 0, auto, 'is-auto', canSave)];
    for (var i = 0; i < SLOT_COUNT; i++) out.push(slotCard('slot', i, slots[i], '', canSave));
    return out.join('');
  }

  function openSaveModal(canSave) {
    var auto = autoState();
    var slots = getSlots();
    var html = '<h2>存档 / 读档</h2>' +
      '<div class="modal-sub">自动存档每翻一页自动更新；手动存档共 3 个槽位</div>' +
      '<button class="modal-close" data-close aria-label="关闭">×</button>' +
      '<div class="slots" id="slot-list">' + buildSlotHtml(auto, slots, canSave) + '</div>' +
      '<div class="modal-foot">' + (canSave ? '点击「保存」写入当前进度，点击「读取」恢复进度' : '选择一个存档继续游戏') + '</div>';
    openModal(html, function (root) {
      root.querySelectorAll('.slot [data-act]').forEach(function (btn) {
        btn.addEventListener('click', function (e) {
          e.stopPropagation();
          var card = btn.closest('.slot');
          var kind = card.getAttribute('data-kind');
          var idx = parseInt(card.getAttribute('data-idx'), 10);
          var act = btn.getAttribute('data-act');
          if (act === 'save') {
            if (kind !== 'slot') return;
            saveToSlot(idx);
            openSaveModal(true);
            toast('已保存到存档 ' + (idx + 1));
          } else if (act === 'load') {
            if (kind === 'auto') loadAuto();
            else loadSlot(idx);
          }
        });
      });
    });
  }

  function saveToSlot(idx) {
    if (!S) return;
    var slots = getSlots();
    var st = cloneState(S);
    st.updatedAt = Date.now();
    slots[idx] = st;
    setSlots(slots);
    AUDIO.sfx('save_ok', { v: 0.85 });
  }

  function loadAuto() {
    var st = autoState();
    if (!st) return;
    resumeState(cloneState(st));
  }

  function loadSlot(idx) {
    var slots = getSlots();
    var st = slots[idx];
    if (!st) return;
    var doLoad = function () { resumeState(cloneState(st)); };
    if (mode === 'game') {
      openConfirm('读取存档', '读取「存档 ' + (idx + 1) + '」将从该进度继续游戏，\n自动存档也会同步更新为读档进度（当前进度将被替换）。', '读取', '取消', doLoad);
    } else {
      doLoad();
    }
  }

  function resumeState(st) {
    S = st;
    if (!S.history) S.history = [];
    saveAuto();
    closeModal();
    enterGame();
  }

  /* ---------------- 提示条 ---------------- */
  var toastTimer = null;
  function toast(msg) {
    var el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-on'); }, 1600);
  }

  /* ---------------- 事件绑定 ---------------- */
  function bindEvents() {
    $('#btn-start').addEventListener('click', onStartClick);
    $('#btn-load-title').addEventListener('click', function () {
      AUDIO.sfx('ui_click', { v: 0.7 });
      openSaveModal(false);
    });
    $('#btn-settings-title').addEventListener('click', function () {
      AUDIO.sfx('ui_click', { v: 0.7 });
      openSettingsModal();
    });
    var replayBtn = $('#btn-intro-replay');
    if (replayBtn) {
      replayBtn.addEventListener('click', function () {
        AUDIO.sfx('ui_click', { v: 0.7 });
        if (window.TramIntro && window.TramIntro.play) {
          window.TramIntro.play({ onFinish: function () { goTitle(); } });
        }
      });
    }
    document.addEventListener('fullscreenchange', function () {
      var b = $('#btn-fullscreen');
      if (b) b.textContent = document.fullscreenElement ? '退出全屏' : '进入全屏';
    });

    $$('#topbar .ibtn').forEach(function (btn) {
      btn.addEventListener('click', function (e) {
        e.stopPropagation();
        AUDIO.sfx('ui_click', { v: 0.65 });
        var act = btn.getAttribute('data-act');
        if (act === 'save') {
          openSaveModal(true);
        } else if (act === 'settings') {
          openSettingsModal();
        } else if (act === 'history') {
          openHistoryModal();
        } else if (act === 'title') {
          openConfirm('返回标题', '返回标题画面？\n当前进度会自动保存，可在「存档」中继续。', '返回标题', '取消', function () {
            goTitle();
          });
        }
      });
    });

    $('#btn-ending-title').addEventListener('click', function () {
      AUDIO.sfx('ui_click', { v: 0.7 });
      goTitle();
    });

    $('#screen-game').addEventListener('click', function (e) {
      if (mode !== 'game' || modalOpen) return;
      if (e.target.closest('#topbar') || e.target.closest('.choice-layer') || e.target.closest('button')) return;
      advance();
    });

    modalBackdrop.addEventListener('click', function (e) {
      if (e.target === modalBackdrop) closeModal();
    });

    document.addEventListener('pointerover', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('button') : null;
      if (b && !(e.relatedTarget && b.contains(e.relatedTarget))) {
        AUDIO.sfx('ui_hover', { v: 0.45 });
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (modalOpen) closeModal();
        return;
      }
      if (modalOpen) return;
      if (mode !== 'game') return;
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advance();
        return;
      }
      if ($('#choice-layer').classList.contains('is-on')) {
        var k = e.key.toLowerCase();
        var idx = -1;
        if (k === 'a' || k === '1') idx = 0;
        else if (k === 'b' || k === '2') idx = 1;
        if (idx >= 0) {
          var btns = $$('#choice-list .cbtn');
          if (btns[idx]) btns[idx].click();
        }
      }
    });
  }

  /* ---------------- 启动 ---------------- */
  function init() {
    fitStage();
    window.addEventListener('resize', fitStage);
    AUDIO.setVolumes({ bgmVol: settings.bgmVol, sfxVol: settings.sfxVol });
    AUDIO.onUnlock(function () {
      var hint = $('#audio-hint');
      if (hint) hint.classList.remove('is-on');
    });
    bindEvents();

    var waits = [
      preloadImages(function (done, total) {
        var pct = Math.round(done / total * 100);
        $('#loading-fill').style.width = pct + '%';
        $('#loading-text').textContent = '正在准备末班电车…… ' + pct + '%';
      })
    ];
    if (window.TramIntro && window.TramIntro.ready) waits.push(window.TramIntro.ready());
    Promise.all(waits).then(function () {
      if (window.TramIntro && window.TramIntro.shouldPlay && window.TramIntro.shouldPlay()) {
        window.TramIntro.play({ onFinish: function () { goTitle(); } });
      } else {
        setTimeout(function () { goTitle(); }, 220);
      }
    });
  }

  init();

})();

/* =========================================================
   米游抽卡分析 · Lite 主交互与 AI 研报控制器
   三步极简流：选队 → 下一金排行 → 整合 AI 深度抽卡报告
   ========================================================= */
(function () {
  'use strict';

  var STORAGE_AI = 'miyou_pull_lite_ai_v1';
  var STORAGE_THEME = 'miyou_pull_lite_theme_v1';

  var PROVIDERS = {
    local: {
      label: '本地引擎研报（免 Key 秒出）',
      needKey: false,
      models: [{ id: 'local-engine', label: '内置乘区与金数分析引擎' }],
      hint: '零配置即可使用，基于当前队伍每金实测数据即时生成结构化抽卡报告。'
    },
    deepseek: {
      label: 'DeepSeek（国内直连推荐）',
      needKey: true,
      endpoint: 'https://api.deepseek.com/chat/completions',
      models: [
        { id: 'deepseek-chat', label: 'DeepSeek-V3 (deepseek-chat)' },
        { id: 'deepseek-reasoner', label: 'DeepSeek-R1 (深度推理)' }
      ],
      placeholder: 'sk-xxxxxxxx（仅存在当前浏览器本地）',
      hint: '国内直连可用，在 platform.deepseek.com 申请 API Key。'
    },
    gemini: {
      label: 'Google Gemini',
      needKey: true,
      models: [
        { id: 'gemini-2.5-flash', label: 'Gemini 2.5 Flash（快速）' },
        { id: 'gemini-2.5-pro', label: 'Gemini 2.5 Pro（深度）' }
      ],
      placeholder: 'AIzaSyxxxxxx（仅存在当前浏览器本地）',
      hint: '在 aistudio.google.com 获取 Key；部署到 Cloudflare Pages 时自动经同源 /api/ai 转发。'
    },
    qwen: {
      label: '通义千问 Qwen（阿里云百炼 · 国内直连）',
      needKey: true,
      endpoint: 'https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions',
      models: [
        { id: 'qwen-plus', label: 'Qwen-Plus' },
        { id: 'qwen-max', label: 'Qwen-Max' }
      ],
      placeholder: 'sk-xxxxxxxx（百炼 API Key）',
      hint: '国内直连无需代理。'
    },
    siliconflow: {
      label: '硅基流动 SiliconFlow（国内直连）',
      needKey: true,
      endpoint: 'https://api.siliconflow.cn/v1/chat/completions',
      models: [
        { id: 'deepseek-ai/DeepSeek-V3', label: 'DeepSeek-V3' },
        { id: 'deepseek-ai/DeepSeek-R1', label: 'DeepSeek-R1' },
        { id: 'Qwen/Qwen2.5-72B-Instruct', label: 'Qwen2.5-72B' }
      ],
      placeholder: 'sk-xxxxxxxx（SiliconFlow Key）',
      hint: '国内直连，一个 Key 可调用 DeepSeek / Qwen。'
    },
    custom: {
      label: '自定义 OpenAI 兼容接口',
      needKey: true,
      models: [{ id: 'custom', label: '自定义模型' }],
      placeholder: 'sk-xxxxxxxx',
      hint: '支持任何兼容 /v1/chat/completions 的中转或国产大模型接口。'
    }
  };

  var ELEM_COLORS = {
    electro: '#a37ee0', hydro: '#5b9ee6', pyro: '#df6b57', cryo: '#7bc6e6',
    anemo: '#5dc2a6', geo: '#d4a955', dendro: '#7ec46b',
    lightning: '#a37ee0', quantum: '#7e7ee6', imaginary: '#d4b555',
    physical: '#9da5b4', fire: '#df6b57', ice: '#7bc6e6', wind: '#5dc2a6',
    ether: '#c46de0', electric: '#5ba8e6'
  };

  var state = {
    gameId: 'genshin',
    teamId: '',
    members: [],
    rotation: [],
    duration: 20,
    editingSlot: -1,
    lastPlan: null,
    lastMd: '',
    originals: {}
  };

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function fmt(n) {
    var v = Number(n) || 0;
    if (v >= 1000000) return (v / 10000).toFixed(1) + '万';
    return Math.round(v).toLocaleString();
  }

  var toastTimer = null;
  function showToast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('is-show'); }, 2200);
  }

  function loadAiCfg() {
    try { return JSON.parse(localStorage.getItem(STORAGE_AI) || '{}'); } catch (e) { return {}; }
  }
  function saveAiCfg(patch) {
    var next = Object.assign(loadAiCfg(), patch || {});
    try { localStorage.setItem(STORAGE_AI, JSON.stringify(next)); } catch (e) {}
    return next;
  }

  function getGame() { return window.PULL_DATA[state.gameId]; }

  function snapshotOriginals() {
    Object.keys(window.PULL_DATA || {}).forEach(function (gId) {
      state.originals[gId] = {};
      (window.PULL_DATA[gId].characters || []).forEach(function (c) {
        state.originals[gId][c.id] = {
          baseAtk: c.baseAtk,
          stats: JSON.parse(JSON.stringify(c.stats || {}))
        };
      });
    });
  }

  function selectGame(gameId) {
    if (!window.PULL_DATA[gameId]) return;
    state.gameId = gameId;
    document.body.setAttribute('data-game', gameId);
    document.querySelectorAll('.game-tab').forEach(function (btn) {
      btn.classList.toggle('is-active', btn.dataset.game === gameId);
    });
    var game = getGame();
    var firstTeam = game.teams && game.teams[0];
    if (firstTeam) loadTeam(firstTeam.id);
    else renderAll();
  }

  function loadTeam(teamId) {
    var game = getGame();
    var t = (game.teams || []).find(function (x) { return x.id === teamId; }) || (game.teams && game.teams[0]);
    if (!t) return;
    state.teamId = t.id;
    state.members = t.members.slice();
    state.rotation = (t.rotation || []).slice();
    state.duration = t.duration || game.meta.defaultDuration || 20;
    renderAll();
  }

  function renderPresets() {
    var game = getGame();
    var el = $('presetRow');
    if (!el) return;
    el.innerHTML = (game.teams || []).map(function (t) {
      return '<button type="button" class="preset-chip' + (t.id === state.teamId ? ' is-active' : '') + '" data-team-id="' + esc(t.id) + '">' +
        '<small>' + esc(t.tag) + '</small><span>' + esc(t.name) + '</span></button>';
    }).join('');
  }

  function renderTeam() {
    var game = getGame();
    var el = $('teamGrid');
    if (!el) return;
    var cMeta = window.PULL_ENGINE.getConstMeta(game.meta.id);
    var EQ = window.DPS_EQUIPMENT;
    var eqGame = EQ && EQ[game.meta.id];
    el.className = 'team-grid' + ((game.meta.slots || 4) === 3 ? ' slots-3' : '');

    el.innerHTML = state.members.map(function (charId, idx) {
      var c = window.PULL_ENGINE.getChar(game, charId);
      if (!c) return '';
      var bg = c.color || ELEM_COLORS[c.element] || '#6b7280';
      var rank = Number(c.constellation || 0);
      var cat = EQ && EQ.getCharCategory ? EQ.getCharCategory(game.meta.id, c) : null;
      var wObj = eqGame && c.equippedWeaponId && c.equippedWeaponId !== 'none'
        ? eqGame.weapons.find(function (w) { return w.id === c.equippedWeaponId; })
        : null;
      var recW = EQ && EQ.getRecommendedWeapon ? EQ.getRecommendedWeapon(game.meta.id, c) : null;
      var wText = wObj
        ? ('已装：' + wObj.name.split('（')[0] + ' · ' + (c.equippedRefine || 1) + '阶')
        : ('推荐：' + (recW ? recW.name.split('（')[0] : '默认配装'));
      return '<button type="button" class="member-card" data-slot-idx="' + idx + '">' +
        '<div class="member-top">' +
          '<span class="avatar-badge" style="background:' + esc(bg) + '">' + esc(c.glyph || c.name.slice(0, 1)) + '</span>' +
          '<div><div class="member-name">' + esc(c.name) + '</div><div class="member-role">' + esc(cat ? cat.label : (c.role || '')) + '</div></div>' +
        '</div>' +
        '<div class="member-meta"><span class="pill">' + esc(cMeta.prefix + rank) + '</span><span>点击调配</span></div>' +
        '<div class="member-weapon">' + esc(wText) + '</div>' +
      '</button>';
    }).join('');
  }

  function renderPullPlan() {
    var game = getGame();
    var plan = window.PULL_ENGINE.computePullPlan(game, state.members, state.rotation, state.duration);
    state.lastPlan = plan;
    var rows = plan.rows || [];
    var baseDps = plan.baseRes.dps || 0;
    var maxGain = rows.length ? Math.max(rows[0].perGold, 0.1) : 1;

    var vBar = $('verdictBar');
    if (vBar) {
      if (rows.length) {
        var top = rows[0];
        vBar.innerHTML =
          '<div>' +
            '<div class="verdict-label">当前整队 ' + esc(game.meta.metricLabel) + '：' + fmt(baseDps) + ' · 下一金首选</div>' +
            '<div class="verdict-main">' + esc(top.title) + '</div>' +
            '<div class="verdict-sub">' + esc(top.subtitle) + ' · 预计整队升至 ' + fmt(top.newDps) + '</div>' +
          '</div>' +
          '<div class="verdict-kpi">' +
            '<div class="verdict-gain">+' + top.perGold.toFixed(1) + '% / 金</div>' +
            '<div class="verdict-dps">总提升 +' + top.totalGain.toFixed(1) + '%</div>' +
          '</div>';
      } else {
        vBar.innerHTML = '<div><div class="verdict-label">当前整队 ' + esc(game.meta.metricLabel) + '：' + fmt(baseDps) + '</div><div class="verdict-main">已达高配甜点区，建议留抽</div><div class="verdict-sub">队内剩余单金提升均低于 0.5%</div></div>';
      }
    }

    var listEl = $('rankList');
    if (listEl) {
      listEl.innerHTML = rows.slice(0, 8).map(function (r, idx) {
        var pct = Math.min(100, (r.perGold / maxGain) * 100).toFixed(1);
        var actHtml = r.type === 'const'
          ? '<button type="button" class="btn btn-sm" data-apply-const="' + esc(r.charId) + '" data-rank="' + r.targetRank + '">试算应用</button>'
          : '<button type="button" class="btn btn-sm" data-apply-weapon="' + esc(r.charId) + '" data-wid="' + esc(r.weaponId) + '">装上试算</button>';
        return '<div class="rank-row' + (idx === 0 ? ' is-top' : '') + '">' +
          '<div class="rank-num">#' + (idx + 1) + '</div>' +
          '<div>' +
            '<div class="rank-title">' + esc(r.title) + '</div>' +
            '<div class="rank-sub">' + esc(r.subtitle) + '</div>' +
            '<div class="rank-bar"><i style="width:' + pct + '%"></i></div>' +
          '</div>' +
          '<div class="rank-metrics"><b>+' + r.perGold.toFixed(1) + '% / 金</b><span>总 +' + r.totalGain.toFixed(1) + '%</span></div>' +
          '<div class="rank-act">' + actHtml + '</div>' +
        '</div>';
      }).join('') || '<div class="hint">暂无显著提升项，可点击上方角色调整命座或更换成员。</div>';
    }
  }

  function renderAiStatusDot() {
    var cfg = loadAiCfg();
    var p = cfg.provider || 'local';
    var hasKey = p === 'local' || Boolean(cfg.keys && cfg.keys[p]);
    var dot = $('aiStatusDot');
    if (dot) dot.classList.toggle('is-ready', hasKey);
    var label = $('aiCurrentModelLabel');
    if (label) {
      var pMeta = PROVIDERS[p] || PROVIDERS.local;
      var mId = (cfg.models && cfg.models[p]) || (p === 'custom' ? cfg.customModel : pMeta.models[0].id);
      label.textContent = p === 'local' ? '当前：免 Key 本地研报' : ('当前：' + pMeta.label.split('（')[0] + (mId ? ' · ' + mId : ''));
    }
  }

  function renderAll() {
    renderPresets();
    renderTeam();
    renderPullPlan();
    renderAiStatusDot();
  }

  /* ---------- 成员抽屉弹窗（换人 / 命座 / 现版本优先武器） ---------- */
  function openMemberModal(slotIdx) {
    var game = getGame();
    var charId = state.members[slotIdx];
    var c = window.PULL_ENGINE.getChar(game, charId);
    if (!c) return;
    state.editingSlot = slotIdx;
    var cMeta = window.PULL_ENGINE.getConstMeta(game.meta.id);
    var EQ = window.DPS_EQUIPMENT;
    var eqGame = EQ[game.meta.id];
    var cat = EQ.getCharCategory(game.meta.id, c);

    $('memberModalTitle').textContent = c.name + ' · 调整配置与换人';
    $('memberConstLabel').textContent = cMeta.name + '（当前 ' + cMeta.prefix + (c.constellation || 0) + '）';
    $('memberConstPills').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(function (lv) {
      return '<button type="button" class="const-pill' + (lv === Number(c.constellation || 0) ? ' is-active' : '') + '" data-set-const="' + lv + '">' + cMeta.prefix + lv + '</button>';
    }).join('');

    var matched = EQ.getMatchingWeapons(game.meta.id, c, false);
    $('memberWeaponLabel').textContent = eqGame.weaponLabel + (cat ? '（已按「' + cat.label + '」现版本优先排序）' : '');
    $('memberWeaponSelect').innerHTML = matched.map(function (w) {
      var tag = '';
      if (w.id !== 'none') {
        if (EQ.isBestFor(w, c)) tag = '[★ 推荐] ';
        else if (w.metaTier === 'current') tag = '[现版本] ';
      }
      return '<option value="' + esc(w.id) + '">' + esc(tag + w.name) + '</option>';
    }).join('');
    $('memberWeaponSelect').value = c.equippedWeaponId || 'none';
    $('memberRefineSelect').value = String(c.equippedRefine || 1);

    $('charSearchInput').value = '';
    renderCharPickerList('');
    $('memberModal').classList.add('is-open');
  }

  function renderCharPickerList(keyword) {
    var game = getGame();
    var kw = String(keyword || '').trim().toLowerCase();
    var curId = state.members[state.editingSlot];
    var list = (game.characters || []).filter(function (c) {
      if (!kw) return true;
      return c.name.toLowerCase().indexOf(kw) >= 0 || String(c.role || '').toLowerCase().indexOf(kw) >= 0;
    });
    $('charPickerList').innerHTML = list.slice(0, 60).map(function (c) {
      return '<button type="button" class="char-opt' + (c.id === curId ? ' is-active' : '') + '" data-pick-char="' + esc(c.id) + '">' + esc(c.name) + '</button>';
    }).join('') || '<span class="hint">未找到匹配角色</span>';
  }

  /* ---------- AI 抽卡报告生成（DeepSeek / Gemini / Qwen / SiliconFlow / Local） ---------- */
  function buildAiPrompts() {
    var game = getGame();
    var plan = state.lastPlan || window.PULL_ENGINE.computePullPlan(game, state.members, state.rotation, state.duration);
    var cMeta = window.PULL_ENGINE.getConstMeta(game.meta.id);
    var EQ = window.DPS_EQUIPMENT;

    var membersInfo = state.members.map(function (id, i) {
      var c = window.PULL_ENGINE.getChar(game, id);
      if (!c) return '';
      var cat = EQ.getCharCategory(game.meta.id, c);
      var recW = EQ.getRecommendedWeapon(game.meta.id, c);
      var sh = (plan.baseRes.byChar || []).find(function (x) { return x.charId === id; });
      var s = c.stats || {};
      return (i + 1) + '. ' + c.name + '（' + (cat ? cat.label : c.role) + '）：' + cMeta.prefix + (c.constellation || 0) +
        '，占比 ' + (sh ? sh.share.toFixed(1) : '0.0') + '%，双暴 ' + Number(s.critRate || 0).toFixed(1) + '%/' + Number(s.critDmg || 0).toFixed(1) +
        '%，现版本首选专武：' + (recW ? recW.name.split('（')[0] : '无');
    }).filter(Boolean).join('\n');

    var rowsInfo = (plan.rows || []).slice(0, 6).map(function (r, idx) {
      return '#' + (idx + 1) + ' ' + r.title + '（' + r.subtitle + '）：+' + r.perGold.toFixed(1) + '%/金（总 +' + r.totalGain.toFixed(1) + '%）';
    }).join('\n') || '队内已接近满配，无显著单金提升项。';

    var budget = $('budgetSelect').value;
    var style = $('styleSelect').value;
    var note = $('extraNoteInput').value.trim();

    var sys = '你是资深米哈游三游（原神、崩坏：星穹铁道、绝区零）抽卡规划师。请严格根据提供的「实测每金提升排行」输出一份精炼、直接、可落地的中文抽卡分析报告。用 Markdown 分 4 个小节：## 一、核心抽取结论 / ## 二、按预算金数分配 / ## 三、阵容短板诊断 / ## 四、避坑与留抽建议。总字数控制在 400~600 字，拒绝废话。';
    var usr = '【游戏】' + game.meta.name + '（当前整队 ' + game.meta.metricLabel + ' = ' + fmt(plan.baseRes.dps) + '）\n\n' +
      '【当前阵容】\n' + membersInfo + '\n\n' +
      '【实测每金提升排行】\n' + rowsInfo + '\n\n' +
      '【预算】' + budget + '\n【偏好】' + style + (note ? ('\n【补充问题】' + note) : '');

    return { sys: sys, usr: usr, plan: plan, budget: budget, style: style, note: note, game: game };
  }

  function buildLocalMd(bundle) {
    var rows = bundle.plan.rows || [];
    var top1 = rows[0], top2 = rows[1], top3 = rows[2];
    var lead = bundle.plan.baseRes.byChar[0];
    var leadChar = lead ? window.PULL_ENGINE.getChar(bundle.game, lead.charId) : null;
    var recW = leadChar ? window.DPS_EQUIPMENT.getRecommendedWeapon(bundle.game.meta.id, leadChar) : null;
    var out = [];
    out.push('## 一、核心抽取结论');
    if (top1) {
      out.push('> **首选推荐**：结合你当前 **' + bundle.budget + '** 与「' + bundle.style + '」目标，第一顺位直接投给 **' + top1.title + '**，每金提升 **+' + top1.perGold.toFixed(1) + '%**（整队预计升至 **' + fmt(top1.newDps) + '**）。');
    } else {
      out.push('> **首选推荐**：当前阵容已过性价比甜点区，建议直接留抽等待下版本新体系核心或泛用辅助。');
    }
    if (top2) out.push('- **第二顺位**：**' + top2.title + '**（+' + top2.perGold.toFixed(1) + '% / 金）。');
    if (top3) out.push('- **第三顺位**：**' + top3.title + '**（+' + top3.perGold.toFixed(1) + '% / 金）。');

    out.push('\n## 二、按预算金数分配（' + bundle.budget + '）');
    if (top1 && top1.cost === 1) {
      out.push('- **第 1 金**：优先拿下 **' + top1.title + '**，单金回报最高。');
      if (top2) {
        out.push('- **后续预算**：' + (top2.perGold >= 10
          ? '继续补 **' + top2.title + '**，仍处于 10%+ 高收益区间。'
          : '**' + top2.title + '** 边际收益已降至 +' + top2.perGold.toFixed(1) + '%/金，非真爱建议把余抽留给新卡池。'));
      }
    } else if (top1 && top1.cost >= 2) {
      out.push('- **2 金质变档**：**' + top1.title + '** 属于连补质变档，建议留够 2 金再下池，避免卡在半途。');
    } else {
      out.push('- **全部留抽**：当前队内继续加金回报偏低。');
    }

    out.push('\n## 三、阵容短板诊断');
    if (leadChar) {
      var s = leadChar.stats || {};
      out.push('- **核心主 C**：**' + leadChar.name + '** 贡献全队 **' + lead.share.toFixed(1) + '%** 伤害，现版本优先专武为 **' + (recW ? recW.name.split('（')[0] : '常规适配') + '**。');
      if (Number(s.critRate || 0) < 65) {
        out.push('- **双暴提醒**：主 C 当前暴击仅 **' + Number(s.critRate || 0).toFixed(1) + '%**，优先补暴击词条或双暴专武体验提升最明显。');
      } else {
        out.push('- **乘区评估**：主 C 双暴（' + Number(s.critRate || 0).toFixed(1) + '% / ' + Number(s.critDmg || 0).toFixed(1) + '%）已较健康，独立乘区命座与专武增益比硬堆常规词条更划算。');
      }
    }

    out.push('\n## 四、避坑与留抽建议');
    out.push('- 单金提升低于 **8%** 的非质变节点不建议硬抽；如需结合你的完整 Box 或卡池排期做深度问答，点右上角 **AI 设置** 填入 DeepSeek 或 Gemini 的 Key 即可切换大模型研报。');
    return out.join('\n');
  }

  async function callModelApi(provider, model, apiKey, baseUrl, sys, usr) {
    if (location.protocol === 'http:' || location.protocol === 'https:') {
      try {
        var r = await fetch('/api/ai', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: provider, model: model, apiKey: apiKey, baseUrl: baseUrl, systemPrompt: sys, userPrompt: usr })
        });
        if (r.status !== 404 && r.status !== 405) {
          var d = await r.json().catch(function () { return {}; });
          if (r.ok && d.ok && d.content) return d.content;
          if (d && d.error) throw new Error(d.error);
        }
      } catch (e) {
        if (e && e.message && !/Failed to fetch|NetworkError|404/i.test(e.message)) throw e;
      }
    }

    if (!apiKey) throw new Error('尚未配置 API Key，请点击右上角「AI 设置」填入，或切换为「本地引擎研报（免 Key）」');

    if (provider === 'gemini') {
      var m = model || 'gemini-2.5-flash';
      var gr = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent?key=' + encodeURIComponent(apiKey), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents: [{ role: 'user', parts: [{ text: usr }] }],
          generationConfig: { temperature: 0.45, maxOutputTokens: 2048 }
        })
      });
      var gd = await gr.json().catch(function () { return {}; });
      if (!gr.ok) throw new Error((gd.error && gd.error.message) || ('Gemini HTTP ' + gr.status));
      var parts = (gd.candidates && gd.candidates[0] && gd.candidates[0].content && gd.candidates[0].content.parts) || [];
      return parts.map(function (x) { return x.text || ''; }).join('\n').trim();
    }

    var endpoint = (PROVIDERS[provider] && PROVIDERS[provider].endpoint) || '';
    if (provider === 'custom') {
      var b = String(baseUrl || '').trim().replace(/\/+$/, '');
      if (!/^https?:\/\//i.test(b)) throw new Error('自定义 Base URL 需以 https:// 开头');
      endpoint = b.endsWith('/chat/completions') ? b : (b + '/chat/completions');
    }
    var resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + apiKey },
      body: JSON.stringify({
        model: model || 'deepseek-chat',
        temperature: 0.45,
        max_tokens: 2048,
        messages: [{ role: 'system', content: sys }, { role: 'user', content: usr }]
      })
    });
    var data = await resp.json().catch(function () { return {}; });
    if (!resp.ok) throw new Error((data.error && (data.error.message || data.error)) || ('HTTP ' + resp.status));
    return (data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content) || '';
  }

  function renderMd(md) {
    var lines = String(md || '').replace(/\r\n/g, '\n').split('\n');
    var out = [], inUl = false;
    function fmtInline(s) {
      return esc(s).replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
    }
    lines.forEach(function (l) {
      var t = l.trim();
      if (!t) { if (inUl) { out.push('</ul>'); inUl = false; } return; }
      if (/^#{1,3}\s+/.test(t)) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        out.push('<h4>' + fmtInline(t.replace(/^#{1,3}\s+/, '')) + '</h4>');
      } else if (/^>\s?/.test(t)) {
        if (inUl) { out.push('</ul>'); inUl = false; }
        out.push('<blockquote>' + fmtInline(t.replace(/^>\s?/, '')) + '</blockquote>');
      } else if (/^[-*•]\s+/.test(t) || /^\d+\.\s+/.test(t)) {
        if (!inUl) { out.push('<ul>'); inUl = true; }
        out.push('<li>' + fmtInline(t.replace(/^([-*•]|\d+\.)\s+/, '')) + '</li>');
      } else {
        if (inUl) { out.push('</ul>'); inUl = false; }
        out.push('<p>' + fmtInline(t) + '</p>');
      }
    });
    if (inUl) out.push('</ul>');
    return out.join('');
  }

  async function runAiAnalysis(forceLocal) {
    var btn = $('runAiBtn');
    var outEl = $('aiReportOut');
    var cfg = loadAiCfg();
    var provider = forceLocal ? 'local' : (cfg.provider || 'local');
    var pMeta = PROVIDERS[provider] || PROVIDERS.local;
    var model = provider === 'custom'
      ? (cfg.customModel || 'gpt-4o-mini')
      : ((cfg.models && cfg.models[provider]) || pMeta.models[0].id);
    var apiKey = (cfg.keys && cfg.keys[provider]) || '';
    var bundle = buildAiPrompts();

    if (btn) { btn.disabled = true; btn.textContent = provider === 'local' ? '生成中...' : 'AI 分析中...'; }
    try {
      var md = provider === 'local'
        ? buildLocalMd(bundle)
        : await callModelApi(provider, model, apiKey, cfg.customBaseUrl || '', bundle.sys, bundle.usr);
      state.lastMd = md;
      outEl.innerHTML = renderMd(md);
      $('copyReportBtn').hidden = false;
      showToast(provider === 'local' ? '已生成免 Key 抽卡研报' : ('已由 ' + pMeta.label.split('（')[0] + ' 生成报告'));
    } catch (err) {
      outEl.innerHTML = '<div class="ai-err"><strong>AI 调用失败：</strong>' + esc(err && err.message ? err.message : String(err)) + '</div>';
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = '生成 AI 报告'; }
    }
  }

  /* ---------- AI 设置弹窗 ---------- */
  function syncAiModalUI() {
    var pKey = $('cfgProvider').value || 'deepseek';
    var meta = PROVIDERS[pKey] || PROVIDERS.deepseek;
    var cfg = loadAiCfg();
    $('cfgModel').innerHTML = meta.models.map(function (m) {
      return '<option value="' + esc(m.id) + '">' + esc(m.label) + '</option>';
    }).join('');
    if (cfg.models && cfg.models[pKey] && meta.models.some(function (m) { return m.id === cfg.models[pKey]; })) {
      $('cfgModel').value = cfg.models[pKey];
    }
    $('cfgModelField').style.display = pKey === 'custom' ? 'none' : '';
    $('cfgKeyField').style.display = meta.needKey ? '' : 'none';
    $('cfgApiKey').placeholder = meta.placeholder || '';
    $('cfgApiKey').value = (cfg.keys && cfg.keys[pKey]) || '';
    $('cfgCustomFields').style.display = pKey === 'custom' ? 'grid' : 'none';
    $('cfgCustomUrl').value = cfg.customBaseUrl || '';
    $('cfgCustomModel').value = cfg.customModel || '';
    $('cfgHint').textContent = meta.hint || '';
  }

  function openAiModal() {
    var cfg = loadAiCfg();
    $('cfgProvider').innerHTML = Object.keys(PROVIDERS).map(function (k) {
      return '<option value="' + esc(k) + '">' + esc(PROVIDERS[k].label) + '</option>';
    }).join('');
    $('cfgProvider').value = (cfg.provider && PROVIDERS[cfg.provider]) ? cfg.provider : 'deepseek';
    syncAiModalUI();
    $('aiSettingsModal').classList.add('is-open');
  }

  function init() {
    snapshotOriginals();

    if (localStorage.getItem(STORAGE_THEME) === 'light') document.body.classList.add('light-theme');

    document.querySelectorAll('.game-tab').forEach(function (btn) {
      btn.addEventListener('click', function () { selectGame(btn.dataset.game); });
    });

    $('themeBtn').addEventListener('click', function () {
      var isLight = document.body.classList.toggle('light-theme');
      localStorage.setItem(STORAGE_THEME, isLight ? 'light' : 'dark');
    });

    $('aiSettingsBtn').addEventListener('click', openAiModal);
    $('cfgProvider').addEventListener('change', syncAiModalUI);
    $('saveAiCfgBtn').addEventListener('click', function () {
      var pKey = $('cfgProvider').value || 'local';
      var cfg = loadAiCfg();
      cfg.provider = pKey;
      cfg.keys = cfg.keys || {};
      cfg.models = cfg.models || {};
      var keyVal = $('cfgApiKey').value.trim();
      if (keyVal) cfg.keys[pKey] = keyVal;
      else delete cfg.keys[pKey];
      cfg.models[pKey] = pKey === 'custom' ? ($('cfgCustomModel').value.trim() || 'gpt-4o-mini') : $('cfgModel').value;
      if (pKey === 'custom') {
        cfg.customBaseUrl = $('cfgCustomUrl').value.trim();
        cfg.customModel = $('cfgCustomModel').value.trim();
      }
      saveAiCfg(cfg);
      $('aiSettingsModal').classList.remove('is-open');
      renderAiStatusDot();
      showToast('AI 配置已保存');
    });

    $('presetRow').addEventListener('click', function (e) {
      var chip = e.target.closest('[data-team-id]');
      if (chip) loadTeam(chip.dataset.teamId);
    });

    $('teamGrid').addEventListener('click', function (e) {
      var card = e.target.closest('[data-slot-idx]');
      if (card) openMemberModal(Number(card.dataset.slotIdx));
    });

    $('rankList').addEventListener('click', function (e) {
      var cBtn = e.target.closest('[data-apply-const]');
      if (cBtn) {
        var c = window.PULL_ENGINE.getChar(getGame(), cBtn.dataset.applyConst);
        if (!c) return;
        c.constellation = Number(cBtn.dataset.rank || 0);
        renderAll();
        showToast('已试算应用 ' + c.name + ' 至 ' + c.constellation + ' 档');
        return;
      }
      var wBtn = e.target.closest('[data-apply-weapon]');
      if (wBtn) {
        var game = getGame();
        var ch = window.PULL_ENGINE.getChar(game, wBtn.dataset.applyWeapon);
        var eqG = window.DPS_EQUIPMENT[game.meta.id];
        var w = eqG && eqG.weapons.find(function (x) { return x.id === wBtn.dataset.wid; });
        if (!ch || !w) return;
        var orig = state.originals[game.meta.id][ch.id];
        var res = window.DPS_EQUIPMENT.computeEquipmentStats(game.meta.id, orig, w, 1, null, 'replace');
        ch.baseAtk = res.baseAtk;
        ch.stats = res.stats;
        ch.equippedWeaponId = w.id;
        ch.equippedRefine = 1;
        renderAll();
        showToast('已为 ' + ch.name + ' 装配 ' + w.name.split('（')[0]);
      }
    });

    $('memberConstPills').addEventListener('click', function (e) {
      var p = e.target.closest('[data-set-const]');
      if (!p) return;
      var c = window.PULL_ENGINE.getChar(getGame(), state.members[state.editingSlot]);
      if (!c) return;
      c.constellation = Number(p.dataset.setConst || 0);
      openMemberModal(state.editingSlot);
      renderAll();
    });

    $('applyMemberEquipBtn').addEventListener('click', function () {
      var game = getGame();
      var c = window.PULL_ENGINE.getChar(game, state.members[state.editingSlot]);
      if (!c) return;
      var wId = $('memberWeaponSelect').value || 'none';
      var ref = Number($('memberRefineSelect').value || 1);
      var orig = state.originals[game.meta.id][c.id];
      var w = window.DPS_EQUIPMENT[game.meta.id].weapons.find(function (x) { return x.id === wId; });
      if (!w || w.id === 'none') {
        c.baseAtk = orig.baseAtk;
        c.stats = JSON.parse(JSON.stringify(orig.stats));
        c.equippedWeaponId = 'none';
        c.equippedRefine = 1;
      } else {
        var res = window.DPS_EQUIPMENT.computeEquipmentStats(game.meta.id, orig, w, ref, null, 'replace');
        c.baseAtk = res.baseAtk;
        c.stats = res.stats;
        c.equippedWeaponId = w.id;
        c.equippedRefine = ref;
      }
      renderAll();
      $('memberModal').classList.remove('is-open');
      showToast('已更新 ' + c.name + ' 装备并重算');
    });

    $('charSearchInput').addEventListener('input', function (e) { renderCharPickerList(e.target.value); });
    $('charPickerList').addEventListener('click', function (e) {
      var opt = e.target.closest('[data-pick-char]');
      if (!opt) return;
      var nextId = opt.dataset.pickChar;
      state.members[state.editingSlot] = nextId;
      state.rotation = window.PULL_ENGINE.buildAutoRotation(getGame(), state.members);
      state.teamId = '';
      renderAll();
      openMemberModal(state.editingSlot);
      showToast('已更换队员并重新测算');
    });

    $('runAiBtn').addEventListener('click', function () { runAiAnalysis(false); });
    $('runLocalBtn').addEventListener('click', function () { runAiAnalysis(true); });
    $('copyReportBtn').addEventListener('click', function () {
      if (!state.lastMd) return;
      if (navigator.clipboard) navigator.clipboard.writeText(state.lastMd).then(function () { showToast('已复制 Markdown 报告'); });
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var m = $(btn.dataset.closeModal);
        if (m) m.classList.remove('is-open');
      });
    });
    document.querySelectorAll('.modal').forEach(function (m) {
      m.addEventListener('click', function (e) { if (e.target === m) m.classList.remove('is-open'); });
    });

    selectGame('genshin');
  }

  window.PULL_LITE_API = { buildAiPrompts: buildAiPrompts, buildLocalMd: buildLocalMd };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

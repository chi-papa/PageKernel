/* Microkernel Core: Plugin registry, persistent settings, UI rendering */
(function (global) {
  const ECBuilder = (global.ECBuilder = global.ECBuilder || {});
  ECBuilder.plugins = ECBuilder.plugins || {};
  ECBuilder.pluginOrder = ECBuilder.pluginOrder || [];

  var STORAGE_SETTINGS = 'ecPageBuilder_settings_v1';
  var STORAGE_DRAFT = 'ecPageBuilder_draft_v1';

  var DEFAULT_SETTINGS = {
    shopLabel: '',
    rkShopBase: '',
    rkImgBase: '',
    yhShopBase: '',
    yhImgBase: '',
    shippingPresets: [
      '北海道、沖縄、離島への送料はお見積りとなります。',
      '北海道、東北、沖縄、離島への送料はお見積りとなります。',
      ''
    ],
    defaultSpNotice: '※スマートフォンでご注文の際は、PC版商品説明も必ずご確認ください。'
  };

  ECBuilder.registerPlugin = function (def) {
    if (!def || !def.id) return;
    ECBuilder.plugins[def.id] = def;
    if (ECBuilder.pluginOrder.indexOf(def.id) < 0) {
      ECBuilder.pluginOrder.push(def.id);
    }
  };

  var settings = loadSettings();
  var state = loadDraft() || createEmptyState();
  var activeView = 'builder'; // 'builder' | 'converter'
  var activeMall = 'yh';      // 'rk' | 'yh'
  var activeBox = { rk: 'rk_pc1', yh: 'Y:PCメイン' };
  var convActiveBox = 'Y:PCメイン';
  var lastCompiled = {};
  var lastConverted = { outputs: {}, log: [] };
  var metaChangeHooks = [];

  function loadSettings() {
    try {
      var raw = localStorage.getItem(STORAGE_SETTINGS);
      if (raw) return Object.assign({}, DEFAULT_SETTINGS, JSON.parse(raw));
    } catch (_) {}
    return Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings() {
    try {
      localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
    } catch (_) {}
    updateSetupBanner();
  }

  function loadDraft() {
    try {
      var raw = localStorage.getItem(STORAGE_DRAFT);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return null;
  }

  function saveDraft() {
    try {
      localStorage.setItem(STORAGE_DRAFT, JSON.stringify(state));
    } catch (_) {}
  }

  function createEmptyState() {
    return {
      meta: {
        baseCode: '',
        altKeyword: '',
        shippingText: settings.shippingPresets[0] || '',
        spNoticeText: settings.defaultSpNotice || '',
        includeComments: true
      },
      blocks: []
    };
  }

  function safePluginDefault(id) {
    return ECBuilder.plugins[id] ? ECBuilder.plugins[id].createDefaultData() : {};
  }

  function createSampleState() {
    return {
      meta: {
        baseCode: 'sima7040',
        altKeyword: '業務用スズメバチ捕獲器 カップ型 蜂駆除 屋外設置 吊り下げ',
        shippingText: '北海道、沖縄、離島への送料はお見積りとなります。',
        spNoticeText: settings.defaultSpNotice || '※スマートフォンでご注文の際は、PC版商品説明も必ずご確認ください。',
        includeComments: true
      },
      blocks: [
        {
          uid: 'b_' + Date.now() + '_1',
          type: 'summary',
          collapsed: false,
          targets: { rk: ['rk_pc1', 'rk_sp'], yh: ['Y:共有'] },
          data: {
            catchCopy: 'もうスズメバチに怯えない！！',
            leadText: '吊るすだけで、毎日怯えていたスズメバチの駆除ができます。\n殺虫成分などの有害な薬剤は使用していないため、安心してお使いいただけます。',
            featureTitle: '製品の特長',
            features: [
              { title: '誘引', desc: 'ハチの好む香りで強力に誘引します。' },
              { title: '捕獲', desc: '一度入ると外に出にくい特殊構造を採用しています。' },
              { title: '退治', desc: '容器内の誘引液に溺れさせてしっかり退治します。' }
            ],
            specLine: '幅117mm×高さ150mm×奥行115mm',
            addBottomHr: true
          }
        },
        {
          uid: 'b_' + Date.now() + '_2',
          type: 'bulk-table',
          collapsed: false,
          targets: { rk: ['rk_pc1', 'rk_sp'], yh: ['Y:PCメイン', 'Y:SP'] },
          data: Object.assign(safePluginDefault('bulk-table'), {
            code: '',
            inNum: '2',
            inUnit: '個入',
            defUnit: '箱',
            rows: [
              { qty: '1', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: false, uCust: false },
              { qty: '3', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: true, uCust: false },
              { qty: '5', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: true, uCust: false },
              { qty: '10', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: true, uCust: false },
              { qty: '30', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: true, uCust: false }
            ]
          })
        },
        {
          uid: 'b_' + Date.now() + '_3',
          type: 'steps',
          collapsed: false,
          targets: { rk: ['rk_pc1', 'rk_sp'], yh: ['Y:OP1', 'Y:SP'] },
          data: Object.assign(safePluginDefault('steps'), {
            title: '使用方法',
            steps: [
              { text: '誘引液の袋を破らずに10回ほどよく振り、本体容器に注ぎます。', img: 'step01.jpg', alt: '' },
              { text: '本体容器に書かれているラインまで水を注ぎます。', img: 'step02.jpg', alt: '' },
              { text: 'しっかりと本体容器とフタを合わせます。\n※容器とフタは落下防止のため一度合わせると開かない仕様です。誘引液を入れる前に合わせないでください。', img: 'step03.jpg', alt: '' }
            ],
            subTitle: '【フタの閉め方】',
            subNotes: '・誘引液を入れた本体容器を水平な面に置き、奥側からフタのツメを本体容器のフチにかけます。\n・誘引液がこぼれないよう本体容器をしっかりと押さえ、フタを押し込みます（本体容器が潰れないようご注意ください）。\n・フタが浮いていないことを確認します。\n※押し込めないツメがある場合は、その部分の本体容器を少し押しながらフタをはめてください。'
          })
        },
        {
          uid: 'b_' + Date.now() + '_4',
          type: 'free-block',
          collapsed: true,
          targets: { rk: ['rk_pc1', 'rk_sp'], yh: [] },
          data: Object.assign(safePluginDefault('free-block'), {
            title: '使用上の注意',
            body: '・設置期間の目安：約30日（※使用環境により変化します）\n・容器が虫や雨水でいっぱいになったり、誘引液がなくなったりした場合は、新しいボトルと交換してください。'
          })
        },
        {
          uid: 'b_' + Date.now() + '_5',
          type: 'related-grid',
          collapsed: true,
          targets: { rk: ['rk_sp', 'rk_pc2'], yh: ['Y:OP2'] },
          data: Object.assign(safePluginDefault('related-grid'), {
            items: [
              { code: 'kitj5110', rkImg: 'su.jpg', yhImg: 'su.jpg', boldText: 'プロも認める優れた殺虫効果！', titleText: 'スズメバチエアゾール 480ml 害虫退治' }
            ]
          })
        }
      ]
    };
  }

  function showToast(msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () {
      t.classList.remove('show');
    }, 2200);
  }

  async function copyText(txt) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(txt);
        return true;
      }
    } catch (_) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.style.cssText = 'position:fixed;left:-9999px;top:0';
      document.body.appendChild(ta);
      ta.select();
      var ok = document.execCommand('copy');
      ta.remove();
      return !!ok;
    } catch (_) {
      return false;
    }
  }

  function downloadJson(filename, obj) {
    var blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function updateSetupBanner() {
    var banner = document.getElementById('setupBanner');
    if (!banner) return;
    var unconfigured = !settings.rkShopBase || !settings.yhShopBase;
    banner.classList.toggle('hidden', !unconfigured);
  }

  function addBlock(pluginId) {
    var plugin = ECBuilder.plugins[pluginId];
    if (!plugin) return;
    var b = {
      uid: 'b_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      type: pluginId,
      collapsed: false,
      targets: {
        rk: (plugin.defaultTargets && plugin.defaultTargets.rk ? plugin.defaultTargets.rk.slice() : []),
        yh: (plugin.defaultTargets && plugin.defaultTargets.yh ? plugin.defaultTargets.yh.slice() : [])
      },
      data: plugin.createDefaultData()
    };
    state.blocks.push(b);
    saveDraft();
    renderBlockList();
    recompileAndRenderOutput();
    showToast('「' + plugin.name + '」ブロックを追加しました');
  }

  function renderPalette() {
    var el = document.getElementById('pluginPalette');
    if (!el) return;
    el.innerHTML = '';
    ECBuilder.pluginOrder.forEach(function (pid) {
      var p = ECBuilder.plugins[pid];
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'plugin-add-btn';
      btn.title = p.description || '';
      btn.innerHTML = '<span>＋ ' + (p.icon || '') + ' ' + ECBuilder.utils.escHtml(p.name) + '</span><span class="ptag">' + ECBuilder.utils.escHtml(p.tag) + '</span>';
      btn.onclick = function () { addBlock(pid); };
      el.appendChild(btn);
    });
  }

  function renderMetaForm() {
    var m = state.meta;
    document.getElementById('metaCode').value = m.baseCode || '';
    document.getElementById('metaAlt').value = m.altKeyword || '';
    document.getElementById('metaShipping').value = m.shippingText || '';
    document.getElementById('metaSpNotice').value = m.spNoticeText || '';
    document.getElementById('metaIncludeComments').checked = m.includeComments !== false;

    var shipChips = document.getElementById('shippingChips');
    shipChips.innerHTML = '';
    (settings.shippingPresets || []).forEach(function (txt) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = txt ? (txt.length > 18 ? txt.slice(0, 18) + '…' : txt) : '送料案内なし';
      b.title = txt || '空欄にする';
      b.onclick = function () {
        state.meta.shippingText = txt;
        document.getElementById('metaShipping').value = txt;
        saveDraft();
        recompileAndRenderOutput();
      };
      shipChips.appendChild(b);
    });
  }

  function renderBlockList() {
    var listEl = document.getElementById('blockList');
    if (!listEl) return;
    listEl.innerHTML = '';
    metaChangeHooks = [];

    if (!state.blocks.length) {
      listEl.innerHTML =
        '<div style="text-align:center;padding:28px 14px;border:1.5px dashed #cbd5e1;border-radius:10px;color:#64748b">' +
          '<div style="font-weight:700;margin-bottom:6px">まだブロックがありません</div>' +
          '<div style="font-size:12px">上の「＋」ボタンからパーツを追加するか、右上の「サンプル読込」で動作を試せます。</div>' +
        '</div>';
      return;
    }

    var u = ECBuilder.utils;
    state.blocks.forEach(function (block, idx) {
      var plugin = ECBuilder.plugins[block.type];
      if (!plugin) return;

      var card = document.createElement('div');
      card.className = 'block-card' + (block.collapsed ? ' collapsed' : '');

      var marker = ECBuilder.compiler.buildCommentMarker(block, plugin);

      card.innerHTML =
        '<div class="block-head">' +
          '<div class="block-title">' +
            '<span>' + (plugin.icon || '🧩') + ' ' + u.escHtml(plugin.name) + '</span>' +
            '<span class="tag-chip">' + u.escHtml(plugin.tag) + '</span>' +
            '<span class="comment-preview b-cmt">' + u.escHtml(marker) + '</span>' +
          '</div>' +
          '<div class="block-tools">' +
            '<button type="button" class="btn btn-sm b-up" title="上へ"' + (idx === 0 ? ' disabled' : '') + '>↑</button>' +
            '<button type="button" class="btn btn-sm b-dn" title="下へ"' + (idx === state.blocks.length - 1 ? ' disabled' : '') + '>↓</button>' +
            '<button type="button" class="btn btn-sm b-dup" title="複製">複製</button>' +
            '<button type="button" class="btn btn-sm b-col">' + (block.collapsed ? '展開' : '畳む') + '</button>' +
            '<button type="button" class="btn btn-sm btn-danger b-del">削除</button>' +
          '</div>' +
        '</div>' +
        '<div class="block-targets">' +
          '<div class="target-group tg-rk"><span class="target-group-label rk">楽天</span></div>' +
          '<div class="target-group tg-yh"><span class="target-group-label yh">Yahoo!</span></div>' +
        '</div>' +
        '<div class="block-body"></div>';

      // Target checkboxes
      var rkGroup = card.querySelector('.tg-rk');
      ECBuilder.BOX_DEFS.rk.forEach(function (bd) {
        var checked = (block.targets.rk || []).indexOf(bd.id) >= 0;
        var lbl = document.createElement('label');
        lbl.className = 't-pill' + (checked ? ' checked-rk' : '');
        lbl.innerHTML = '<input type="checkbox"' + (checked ? ' checked' : '') + '>' + u.escHtml(bd.label.replace('商品説明文', '説明'));
        lbl.querySelector('input').onchange = function (e) {
          var arr = block.targets.rk || [];
          if (e.target.checked && arr.indexOf(bd.id) < 0) arr.push(bd.id);
          if (!e.target.checked) arr = arr.filter(function (x) { return x !== bd.id; });
          block.targets.rk = arr;
          lbl.classList.toggle('checked-rk', e.target.checked);
          saveDraft();
          recompileAndRenderOutput();
        };
        rkGroup.appendChild(lbl);
      });

      var yhGroup = card.querySelector('.tg-yh');
      ECBuilder.BOX_DEFS.yh.forEach(function (bd) {
        var checked = (block.targets.yh || []).indexOf(bd.id) >= 0;
        var lbl = document.createElement('label');
        lbl.className = 't-pill' + (checked ? ' checked-yh' : '');
        lbl.innerHTML = '<input type="checkbox"' + (checked ? ' checked' : '') + '>' + u.escHtml(bd.id.replace('Y:', ''));
        lbl.querySelector('input').onchange = function (e) {
          var arr = block.targets.yh || [];
          if (e.target.checked && arr.indexOf(bd.id) < 0) arr.push(bd.id);
          if (!e.target.checked) arr = arr.filter(function (x) { return x !== bd.id; });
          block.targets.yh = arr;
          lbl.classList.toggle('checked-yh', e.target.checked);
          card.querySelector('.b-cmt').textContent = ECBuilder.compiler.buildCommentMarker(block, plugin);
          saveDraft();
          recompileAndRenderOutput();
        };
        yhGroup.appendChild(lbl);
      });

      // Block controls
      card.querySelector('.b-up').onclick = function () {
        if (idx > 0) {
          var tmp = state.blocks[idx - 1];
          state.blocks[idx - 1] = state.blocks[idx];
          state.blocks[idx] = tmp;
          saveDraft();
          renderBlockList();
          recompileAndRenderOutput();
        }
      };
      card.querySelector('.b-dn').onclick = function () {
        if (idx < state.blocks.length - 1) {
          var tmp = state.blocks[idx + 1];
          state.blocks[idx + 1] = state.blocks[idx];
          state.blocks[idx] = tmp;
          saveDraft();
          renderBlockList();
          recompileAndRenderOutput();
        }
      };
      card.querySelector('.b-dup').onclick = function () {
        var copy = JSON.parse(JSON.stringify(block));
        copy.uid = 'b_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
        state.blocks.splice(idx + 1, 0, copy);
        saveDraft();
        renderBlockList();
        recompileAndRenderOutput();
        showToast('ブロックを複製しました');
      };
      card.querySelector('.b-col').onclick = function () {
        block.collapsed = !block.collapsed;
        saveDraft();
        renderBlockList();
      };
      card.querySelector('.b-del').onclick = function () {
        state.blocks.splice(idx, 1);
        saveDraft();
        renderBlockList();
        recompileAndRenderOutput();
      };

      // Render plugin editor
      var bodyEl = card.querySelector('.block-body');
      var helpers = {
        getMeta: function () { return state.meta; },
        getSettings: function () { return settings; },
        notifyChange: function () {
          saveDraft();
          recompileAndRenderOutput();
        },
        rerenderBlock: function () {
          renderBlockList();
        },
        onMetaChange: function (fn) {
          if (typeof fn === 'function') metaChangeHooks.push(fn);
        }
      };
      plugin.renderEditor(block, bodyEl, helpers);
      listEl.appendChild(card);
    });
  }

  function renderOutputTabs() {
    var rkTab = document.getElementById('tabMallRk');
    var yhTab = document.getElementById('tabMallYh');
    rkTab.className = 'mall-tab' + (activeMall === 'rk' ? ' active-rk' : '');
    yhTab.className = 'mall-tab' + (activeMall === 'yh' ? ' active-yh' : '');

    var boxTabsEl = document.getElementById('boxTabs');
    boxTabsEl.innerHTML = '';
    var defs = ECBuilder.BOX_DEFS[activeMall];
    defs.forEach(function (bd) {
      var btn = document.createElement('button');
      btn.type = 'button';
      var isAct = activeBox[activeMall] === bd.id;
      btn.className = 'box-tab' + (isAct ? ' active' : '');
      var hasContent = !!(lastCompiled[bd.id] && lastCompiled[bd.id].trim());
      btn.innerHTML = (hasContent ? '<span class="dot-has"></span>' : '') + ECBuilder.utils.escHtml(bd.label);
      btn.onclick = function () {
        activeBox[activeMall] = bd.id;
        renderOutputTabs();
        renderActiveOutput();
      };
      boxTabsEl.appendChild(btn);
    });
  }

  function renderActiveOutput() {
    var bid = activeBox[activeMall];
    var def = ECBuilder.BOX_DEFS[activeMall].find(function (x) { return x.id === bid; });
    var code = lastCompiled[bid] || '';

    document.getElementById('outBoxName').textContent = def ? def.label : bid;
    var badge = document.getElementById('outRuleBadge');
    badge.textContent = def ? def.rule : '';
    badge.className = 'rule-badge ' + (def ? def.badgeClass : 'rule-ok');
    document.getElementById('outCharCount').textContent = code.length + ' 文字';
    document.getElementById('outCode').value = code;

    var prev = document.getElementById('outPreview');
    prev.className = 'preview-box' + (def && def.isSp ? ' sp-frame' : '');
    if (!code) {
      prev.innerHTML = '<div style="color:#94a3b8;font-size:12px">この入力欄に出力されるコンテンツはありません。</div>';
    } else if (def && def.isPlain) {
      prev.innerHTML = '<div class="preview-plain">' + ECBuilder.utils.escHtml(code) + '</div>';
    } else {
      prev.innerHTML = code;
    }
  }

  function recompileAndRenderOutput() {
    lastCompiled = ECBuilder.compiler.compileAll(state, settings, ECBuilder.plugins);
    renderOutputTabs();
    renderActiveOutput();
  }

  // Converter view rendering
  function runConverter() {
    var raw = document.getElementById('convInput').value || '';
    lastConverted = ECBuilder.parser.convertRkHtmlToYahoo(raw, state.meta, settings);
    renderConvTabs();
    renderConvOutput();
    var logEl = document.getElementById('convLog');
    logEl.textContent = lastConverted.log.length
      ? lastConverted.log.join(' / ')
      : '楽天HTMLを入力すると自動変換されます。';
  }

  function renderConvTabs() {
    var el = document.getElementById('convBoxTabs');
    el.innerHTML = '';
    ECBuilder.BOX_DEFS.yh.forEach(function (bd) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'box-tab' + (convActiveBox === bd.id ? ' active' : '');
      var has = !!(lastConverted.outputs[bd.id] && lastConverted.outputs[bd.id].trim());
      btn.innerHTML = (has ? '<span class="dot-has"></span>' : '') + ECBuilder.utils.escHtml(bd.label);
      btn.onclick = function () {
        convActiveBox = bd.id;
        renderConvTabs();
        renderConvOutput();
      };
      el.appendChild(btn);
    });
  }

  function renderConvOutput() {
    var def = ECBuilder.BOX_DEFS.yh.find(function (x) { return x.id === convActiveBox; });
    var code = lastConverted.outputs[convActiveBox] || '';
    document.getElementById('convBoxName').textContent = def ? def.label : convActiveBox;
    var badge = document.getElementById('convRuleBadge');
    badge.textContent = def ? def.rule : '';
    badge.className = 'rule-badge ' + (def ? def.badgeClass : 'rule-ok');
    var cc = document.getElementById('convCharCount');
    if (cc) cc.textContent = code.length + ' 文字';
    document.getElementById('convOutCode').value = code;

    var prev = document.getElementById('convPreview');
    prev.className = 'preview-box' + (def && def.isSp ? ' sp-frame' : '');
    if (!code) {
      prev.innerHTML = '<div style="color:#94a3b8;font-size:12px">該当する変換結果はありません。</div>';
    } else if (def && def.isPlain) {
      prev.innerHTML = '<div class="preview-plain">' + ECBuilder.utils.escHtml(code) + '</div>';
    } else {
      prev.innerHTML = code;
    }
  }

  function insertCommentAtCursor(commentText) {
    var ta = document.getElementById('convInput');
    var s = ta.selectionStart || 0;
    var e = ta.selectionEnd || 0;
    var ins = commentText + '\n';
    ta.value = ta.value.slice(0, s) + ins + ta.value.slice(e);
    ta.focus();
    ta.setSelectionRange(s + ins.length, s + ins.length);
    runConverter();
  }

  // Settings Modal
  function openSettingsModal() {
    document.getElementById('setShopLabel').value = settings.shopLabel || '';
    document.getElementById('setRkShop').value = settings.rkShopBase || '';
    document.getElementById('setRkImg').value = settings.rkImgBase || '';
    document.getElementById('setYhShop').value = settings.yhShopBase || '';
    document.getElementById('setYhImg').value = settings.yhImgBase || '';
    document.getElementById('setShipPresets').value = (settings.shippingPresets || []).filter(Boolean).join('\n');
    document.getElementById('setSpNotice').value = settings.defaultSpNotice || '';
    document.getElementById('settingsModal').classList.remove('hidden');
  }

  function closeSettingsModal() {
    document.getElementById('settingsModal').classList.add('hidden');
  }

  function init() {
    updateSetupBanner();
    renderPalette();
    renderMetaForm();
    renderBlockList();
    recompileAndRenderOutput();

    // Mode switch
    document.getElementById('btnModeBuilder').onclick = function () {
      activeView = 'builder';
      document.getElementById('btnModeBuilder').classList.add('active');
      document.getElementById('btnModeConverter').classList.remove('active');
      document.getElementById('builderView').classList.remove('hidden');
      document.getElementById('converterView').classList.add('hidden');
    };
    document.getElementById('btnModeConverter').onclick = function () {
      activeView = 'converter';
      document.getElementById('btnModeConverter').classList.add('active');
      document.getElementById('btnModeBuilder').classList.remove('active');
      document.getElementById('builderView').classList.add('hidden');
      document.getElementById('converterView').classList.remove('hidden');
      runConverter();
    };

    // Meta bindings
    document.getElementById('metaCode').oninput = function (e) {
      state.meta.baseCode = e.target.value;
      saveDraft();
      metaChangeHooks.forEach(function (fn) { try { fn(); } catch (_) {} });
      recompileAndRenderOutput();
    };
    document.getElementById('metaAlt').oninput = function (e) {
      state.meta.altKeyword = e.target.value;
      saveDraft();
      recompileAndRenderOutput();
    };
    document.getElementById('metaShipping').oninput = function (e) {
      state.meta.shippingText = e.target.value;
      saveDraft();
      recompileAndRenderOutput();
    };
    document.getElementById('metaSpNotice').oninput = function (e) {
      state.meta.spNoticeText = e.target.value;
      saveDraft();
      recompileAndRenderOutput();
    };
    document.getElementById('metaIncludeComments').onchange = function (e) {
      state.meta.includeComments = e.target.checked;
      saveDraft();
      recompileAndRenderOutput();
    };

    // Output tabs
    document.getElementById('tabMallRk').onclick = function () {
      activeMall = 'rk';
      renderOutputTabs();
      renderActiveOutput();
    };
    document.getElementById('tabMallYh').onclick = function () {
      activeMall = 'yh';
      renderOutputTabs();
      renderActiveOutput();
    };

    // Copy active output
    document.getElementById('btnCopyOut').onclick = async function () {
      var txt = document.getElementById('outCode').value;
      if (!txt) { showToast('コピーする内容がありません'); return; }
      var ok = await copyText(txt);
      showToast(ok ? 'クリップボードにコピーしました！' : 'コピーに失敗しました（手動コピーしてください）');
    };

    // Send RK PC1 to Converter
    document.getElementById('btnSendToConv').onclick = function () {
      var rk1 = lastCompiled.rk_pc1 || '';
      document.getElementById('convInput').value = rk1;
      document.getElementById('btnModeConverter').click();
      showToast('楽天PC商品説明文1を変換エリアへ読み込みました');
    };

    // Converter events
    document.getElementById('convInput').oninput = runConverter;
    document.getElementById('btnConvCopy').onclick = async function () {
      var txt = document.getElementById('convOutCode').value;
      if (!txt) { showToast('コピーする内容がありません'); return; }
      var ok = await copyText(txt);
      showToast(ok ? 'Yahoo!用コードをコピーしました！' : 'コピーに失敗しました');
    };
    document.querySelectorAll('.cmt-ins-btn').forEach(function (b) {
      b.onclick = function () { insertCommentAtCursor(b.getAttribute('data-cmt')); };
    });

    // Topbar actions
    document.getElementById('btnOpenSettings').onclick = openSettingsModal;
    document.getElementById('btnBannerSettings').onclick = openSettingsModal;
    document.getElementById('btnCloseSettings').onclick = closeSettingsModal;
    document.getElementById('btnCancelSettings').onclick = closeSettingsModal;

    document.getElementById('btnSaveSettings').onclick = function () {
      settings.shopLabel = document.getElementById('setShopLabel').value.trim();
      settings.rkShopBase = document.getElementById('setRkShop').value.trim();
      settings.rkImgBase = document.getElementById('setRkImg').value.trim();
      settings.yhShopBase = document.getElementById('setYhShop').value.trim();
      settings.yhImgBase = document.getElementById('setYhImg').value.trim();
      var spLines = document.getElementById('setShipPresets').value.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      spLines.push('');
      settings.shippingPresets = spLines;
      settings.defaultSpNotice = document.getElementById('setSpNotice').value.trim();
      saveSettings();
      renderMetaForm();
      recompileAndRenderOutput();
      closeSettingsModal();
      showToast('店舗設定をブラウザに保存しました');
    };

    document.getElementById('btnExportSettings').onclick = function () {
      downloadJson('ec-builder-store-settings.json', settings);
      showToast('設定ファイルを書き出しました');
    };
    document.getElementById('btnImportSettings').onclick = function () {
      document.getElementById('importSettingsFile').click();
    };
    document.getElementById('importSettingsFile').onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(reader.result);
          settings = Object.assign({}, DEFAULT_SETTINGS, parsed);
          saveSettings();
          openSettingsModal();
          renderMetaForm();
          recompileAndRenderOutput();
          showToast('店舗設定を復元しました！');
        } catch (_) {
          showToast('JSONの読み込みに失敗しました');
        }
      };
      reader.readAsText(f);
      e.target.value = '';
    };

    // Draft Save/Load & Sample
    document.getElementById('btnLoadSample').onclick = function () {
      if (state.blocks.length > 0 && !confirm('現在の編集内容を上書きしてサンプルを読み込みますか？')) return;
      state = createSampleState();
      saveDraft();
      renderMetaForm();
      renderBlockList();
      recompileAndRenderOutput();
      showToast('サンプル商品構成を読み込みました');
    };
    document.getElementById('btnResetDraft').onclick = function () {
      if (!confirm('編集中のブロックをすべてクリアしますか？')) return;
      state = createEmptyState();
      saveDraft();
      renderMetaForm();
      renderBlockList();
      recompileAndRenderOutput();
      showToast('編集内容をクリアしました');
    };
    document.getElementById('btnExportDraft').onclick = function () {
      var fname = (state.meta.baseCode || 'draft') + '-ec-page.json';
      downloadJson(fname, state);
      showToast('作業データを保存しました');
    };
    document.getElementById('btnImportDraft').onclick = function () {
      document.getElementById('importDraftFile').click();
    };
    document.getElementById('importDraftFile').onchange = function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = JSON.parse(reader.result);
          if (parsed && Array.isArray(parsed.blocks)) {
            state = parsed;
            saveDraft();
            renderMetaForm();
            renderBlockList();
            recompileAndRenderOutput();
            showToast('作業データを読み込みました');
          }
        } catch (_) {
          showToast('ファイルの読み込みに失敗しました');
        }
      };
      reader.readAsText(f);
      e.target.value = '';
    };
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);

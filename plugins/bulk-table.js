/* Plugin: #まとめ買い (楽天PC/SP共通・Yahoo!PC・Yahoo!SP 実績テーブル完全統合 + 安全カスタム) */
(function (app) {
  var PRESETS = {
    standard: {
      name: '標準（見本準拠）',
      rkWidth: '100%',
      rkBorder: 1,
      rkPadding: 10,
      rkBorderColor: '#cccccc',
      rkRowBg: '#ffffff',
      rkAltBg: '#ffffff',
      rkUseHeader: false,
      rkHeaderBg: '#417338',
      rkHeaderText: 'まとめ買いがお得！',
      rkBadgeBg: '#ffffff',
      rkBadgeBorder: '#cc0000',
      rkBadgeText: '#cc0000',
      rkLinkColor: '',
      ypcWidth: 480,
      ypcBorder: 2,
      ypcPadding: 4,
      ypcBorderColor: '#444444',
      ypcRowBg: '#ffffff',
      ypcAltBg: '#ffffff',
      ypcDividerColor: '#444444',
      ypcBadgeBg: '#cc0000',
      ypcBadgeBorder: '#cc0000',
      ypcBadgeText: '#ffffff',
      yspWidth: '95%',
      yspBorder: 1,
      yspPadding: 8,
      yspBorderColor: '#000000',
      yspRowBg: '#ffffff',
      yspBadgeBorder: '#cc0000',
      yspBadgeBg: '#ffffff'
    },
    chikamasa: {
      name: '近正グリーン系（交互行）',
      rkWidth: '100%',
      rkBorder: 3,
      rkPadding: 10,
      rkBorderColor: '#417338',
      rkRowBg: '#ffffff',
      rkAltBg: '#f7f7f7',
      rkUseHeader: true,
      rkHeaderBg: '#417338',
      rkHeaderText: 'まとめ買い・セット販売一覧',
      rkBadgeBg: '#bf0000',
      rkBadgeBorder: '#bf0000',
      rkBadgeText: '#ffffff',
      rkLinkColor: '#0033aa',
      ypcWidth: 500,
      ypcBorder: 3,
      ypcPadding: 4,
      ypcBorderColor: '#417338',
      ypcRowBg: '#ffffff',
      ypcAltBg: '#f7f7f7',
      ypcDividerColor: '#417338',
      ypcBadgeBg: '#bf0000',
      ypcBadgeBorder: '#bf0000',
      ypcBadgeText: '#ffffff',
      yspWidth: '95%',
      yspBorder: 2,
      yspPadding: 8,
      yspBorderColor: '#417338',
      yspRowBg: '#ffffff',
      yspBadgeBorder: '#bf0000',
      yspBadgeBg: '#ffffff'
    }
  };

  function getSuffix(qty, mode, custom) {
    var u = app.utils;
    if (mode === 'none') return '';
    if (mode === '-m') return '-m';
    if (mode === '-1') return '-1';
    if (mode === 'custom') return u.hwCode(custom).replace(/\s+/g, '');
    return qty === '1' ? '' : '-' + qty;
  }

  function getNote(row) {
    return row.noteMode === 'custom' ? String(row.noteCustom || '').trim() : String(row.noteMode || '');
  }

  app.registerPlugin({
    id: 'bulk-table',
    tag: '#まとめ買い',
    name: 'まとめ買いテーブル',
    icon: '🛒',
    description: '楽天・Yahoo! PC・Yahoo! SPの3仕様を同時生成。単位自動連動・送料別/-m対応・幅＆色安全カスタム対応。',
    defaultTargets: {
      rk: ['rk_pc1', 'rk_sp'],
      yh: ['Y:PCメイン', 'Y:SP']
    },
    createDefaultData: function () {
      var st = Object.assign({}, PRESETS.standard);
      return {
        code: '',
        inNum: '',
        inUnit: '個入',
        defUnit: '箱',
        syncUnit: true,
        addHrAfterRk: true,
        rows: [
          { qty: '1', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: false, uCust: false },
          { qty: '3', unit: '箱', suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: true, uCust: false }
        ],
        style: st
      };
    },
    renderEditor: function (block, container, helpers) {
      var u = app.utils;
      var d = block.data;
      if (!d.style) d.style = Object.assign({}, PRESETS.standard);

      container.innerHTML =
        '<div class="fg"><label>基準の商品コード（空欄なら上部の共通商品コードを使用）</label>' +
        '<input type="text" class="bt-cd" value="' + u.escHtml(d.code) + '" placeholder="例: sima7040（URLごと貼っても自動抽出）"></div>' +
        '<div class="grid2 fg">' +
          '<div><label>入り数（任意・空欄で×なし）</label><input type="text" class="bt-inn" value="' + u.escHtml(d.inNum) + '" placeholder="例: 2 または 20"></div>' +
          '<div><label>入り数単位</label><input type="text" class="bt-inu" list="ec-dl-inunit" value="' + u.escHtml(d.inUnit) + '"></div>' +
        '</div>' +
        '<div class="fg">' +
          '<label>まとめ買い（複数）の基本単位（1の行は自動で「セット」除去）</label>' +
          '<div class="sub-row">' +
            '<input type="text" class="bt-defu" list="ec-dl-unit" value="' + u.escHtml(d.defUnit) + '" style="flex:1">' +
            '<button type="button" class="btn btn-sm bt-allu">全行リセット反映</button>' +
            '<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:4px;margin:0;cursor:pointer;white-space:nowrap">' +
              '<input type="checkbox" class="bt-sync"' + (d.syncUnit !== false ? ' checked' : '') + '> 複数行を自動連動' +
            '</label>' +
          '</div>' +
          '<div class="chips bt-chips"></div>' +
        '</div>' +
        '<div class="fg">' +
          '<label>まとめ買い行リスト</label>' +
          '<div class="bt-rows"></div>' +
          '<div class="sub-row" style="margin-top:6px">' +
            '<button type="button" class="btn btn-sm bt-add" style="flex:1">＋ まとめ買い行</button>' +
            '<button type="button" class="btn btn-sm bt-add1" style="flex:1">＋ 1個(送料別)</button>' +
            '<button type="button" class="btn btn-sm bt-addm" style="flex:1">＋ 1個(ネコポス-m)</button>' +
          '</div>' +
        '</div>' +
        '<details class="custom-details">' +
          '<summary>🎨 テーブルサイズ・配色カスタム（モール安全属性のみ）</summary>' +
          '<div class="custom-details-body">' +
            '<div class="sub-row" style="margin-bottom:8px">' +
              '<span style="font-size:11.5px;font-weight:700;color:#475569">配色プリセット：</span>' +
              '<button type="button" class="btn btn-sm bt-pre" data-p="standard">標準（見本準拠）</button>' +
              '<button type="button" class="btn btn-sm bt-pre" data-p="chikamasa">近正グリーン系</button>' +
            '</div>' +
            '<div class="grid3 fg">' +
              '<div><label>楽天 幅 (width)</label><input type="text" class="st-rk-w" value="' + u.escHtml(d.style.rkWidth) + '" placeholder="100%"></div>' +
              '<div><label>Yahoo! PC 幅 (px)</label><input type="number" min="360" max="760" class="st-ypc-w" value="' + u.escHtml(d.style.ypcWidth) + '"></div>' +
              '<div><label>Yahoo! SP 幅 (%)</label><select class="st-ysp-w"><option value="95%">95%（推奨）</option><option value="100%">100%</option></select></div>' +
            '</div>' +
            '<div class="grid3 fg">' +
              '<div><label>楽天 枠太さ / 余白</label><div class="sub-row"><input type="number" min="0" max="5" class="st-rk-b" value="' + d.style.rkBorder + '" style="width:50%"><input type="number" min="0" max="20" class="st-rk-p" value="' + d.style.rkPadding + '" style="width:50%"></div></div>' +
              '<div><label>Y! PC 枠太さ / 余白</label><div class="sub-row"><input type="number" min="0" max="5" class="st-ypc-b" value="' + d.style.ypcBorder + '" style="width:50%"><input type="number" min="0" max="16" class="st-ypc-p" value="' + d.style.ypcPadding + '" style="width:50%"></div></div>' +
              '<div><label>Y! SP 枠太さ / 余白</label><div class="sub-row"><input type="number" min="0" max="4" class="st-ysp-b" value="' + d.style.yspBorder + '" style="width:50%"><input type="number" min="2" max="16" class="st-ysp-p" value="' + d.style.yspPadding + '" style="width:50%"></div></div>' +
            '</div>' +
            '<div class="grid3 fg">' +
              '<div><label>楽天 枠色 (bordercolor)</label><div class="color-input-wrap"><input type="color" class="st-rk-bc-c" value="' + u.sanitizeColor(d.style.rkBorderColor, '#cccccc') + '"><input type="text" class="st-rk-bc" value="' + u.escHtml(d.style.rkBorderColor) + '"></div></div>' +
              '<div><label>行の背景色 (bgcolor)</label><div class="color-input-wrap"><input type="color" class="st-row-bg-c" value="' + u.sanitizeColor(d.style.rkRowBg, '#ffffff') + '"><input type="text" class="st-row-bg" value="' + u.escHtml(d.style.rkRowBg) + '"></div></div>' +
              '<div><label>交互行の背景色</label><div class="color-input-wrap"><input type="color" class="st-alt-bg-c" value="' + u.sanitizeColor(d.style.rkAltBg, '#ffffff') + '"><input type="text" class="st-alt-bg" value="' + u.escHtml(d.style.rkAltBg) + '"></div></div>' +
            '</div>' +
            '<div class="grid3 fg">' +
              '<div><label>Y! PC 枠・線色</label><div class="color-input-wrap"><input type="color" class="st-ypc-bc-c" value="' + u.sanitizeColor(d.style.ypcBorderColor, '#444444') + '"><input type="text" class="st-ypc-bc" value="' + u.escHtml(d.style.ypcBorderColor) + '"></div></div>' +
              '<div><label>Y! SP 枠色</label><div class="color-input-wrap"><input type="color" class="st-ysp-bc-c" value="' + u.sanitizeColor(d.style.yspBorderColor, '#000000') + '"><input type="text" class="st-ysp-bc" value="' + u.escHtml(d.style.yspBorderColor) + '"></div></div>' +
              '<div><label>おとくバッジ赤色</label><div class="color-input-wrap"><input type="color" class="st-bdg-c" value="' + u.sanitizeColor(d.style.ypcBadgeBg, '#cc0000') + '"><input type="text" class="st-bdg" value="' + u.escHtml(d.style.ypcBadgeBg) + '"></div></div>' +
            '</div>' +
            '<div class="fg" style="margin-top:8px">' +
              '<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer;margin-bottom:4px">' +
                '<input type="checkbox" class="st-rk-hr"' + (d.addHrAfterRk !== false ? ' checked' : '') + '> 楽天テーブル末尾に区切り線（&lt;hr&gt;）を付ける' +
              '</label>' +
              '<label style="display:inline-flex;align-items:center;gap:5px;cursor:pointer">' +
                '<input type="checkbox" class="st-use-hd"' + (d.style.rkUseHeader ? ' checked' : '') + '> 楽天テーブル上部にヘッダー帯を付ける（近正スタイル等）' +
              '</label>' +
              '<div class="grid2 st-hd-opts' + (d.style.rkUseHeader ? '' : ' hidden') + '" style="margin-top:6px">' +
                '<div><label>ヘッダー文言</label><input type="text" class="st-hd-txt" value="' + u.escHtml(d.style.rkHeaderText || '') + '"></div>' +
                '<div><label>ヘッダー背景色</label><div class="color-input-wrap"><input type="color" class="st-hd-bg-c" value="' + u.sanitizeColor(d.style.rkHeaderBg, '#417338') + '"><input type="text" class="st-hd-bg" value="' + u.escHtml(d.style.rkHeaderBg || '#417338') + '"></div></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</details>';

      container.querySelector('.st-ysp-w').value = d.style.yspWidth || '95%';

      // Unit chips
      var chipsEl = container.querySelector('.bt-chips');
      ['箱', '個', '袋', '本', '個セット', '本セット', '袋セット', 'セット', 'ケース'].forEach(function (unitTxt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'chip';
        b.textContent = unitTxt;
        b.onclick = function () {
          d.defUnit = unitTxt;
          container.querySelector('.bt-defu').value = unitTxt;
          applyDefUnit(false);
        };
        chipsEl.appendChild(b);
      });

      var rowsEl = container.querySelector('.bt-rows');

      function getEffectiveCode() {
        var c = u.cleanCode(d.code);
        if (c) return c;
        return u.cleanCode(helpers.getMeta().baseCode || '') || '商品コード';
      }

      function applyDefUnit(force) {
        d.rows.forEach(function (r) {
          var q = u.hwNum(r.qty);
          if (q === '1') {
            if (force || !r.uCust) {
              r.unit = u.singleUnit(d.defUnit);
              if (force) r.uCust = false;
            }
          } else {
            if (force || d.syncUnit) {
              r.unit = d.defUnit;
            }
          }
        });
        function updateAllRowPrevs() {
        var effCd = getEffectiveCode();
        var inN = u.hwNum(d.inNum);
        var leftRaw = inN ? inN + (d.inUnit || '').trim() : '';
        var prevEls = rowsEl.querySelectorAll('.r-prev');
        d.rows.forEach(function (r, oi) {
          var pv = prevEls[oi];
          if (!pv) return;
          var q = u.hwNum(r.qty);
          if (!q) { pv.textContent = '数量を入力するとリンクURLをプレビューします'; return; }
          var suf = getSuffix(q, r.suffixMode, r.suffixCustom);
          var nt = getNote(r);
          var disp = (leftRaw ? leftRaw + '×' + q + r.unit : q + r.unit) + nt;
          pv.textContent = disp + ' → 楽天:' + effCd + suf + '/ ｜ Yahoo:' + effCd + suf + '.html';
        });
      }
      renderRows();
      if (helpers.onMetaChange) helpers.onMetaChange(updateAllRowPrevs);
        helpers.notifyChange();
      }

      function renderRows() {
        rowsEl.innerHTML = '';
        var effCd = getEffectiveCode();
        var inN = u.hwNum(d.inNum);
        var leftRaw = inN ? inN + (d.inUnit || '').trim() : '';

        d.rows.forEach(function (r, idx) {
          var card = document.createElement('div');
          card.className = 'sub-card';
          card.innerHTML =
            '<div class="sub-row">' +
              '<input type="text" class="r-q" value="' + u.escHtml(r.qty) + '" placeholder="数" style="width:54px">' +
              '<input type="text" class="r-u" list="ec-dl-unit" value="' + u.escHtml(r.unit) + '" placeholder="単位" style="flex:1;min-width:68px">' +
              '<select class="r-sm" style="width:122px">' +
                '<option value="auto">枝番:自動</option>' +
                '<option value="none">なし(送料別)</option>' +
                '<option value="-m">-m(ネコポス)</option>' +
                '<option value="-1">-1</option>' +
                '<option value="custom">枝番手入力</option>' +
              '</select>' +
              '<label style="font-size:11.5px;display:inline-flex;align-items:center;gap:3px;margin:0;cursor:pointer;white-space:nowrap">' +
                '<input type="checkbox" class="r-o"' + (r.otoku ? ' checked' : '') + '>おとく' +
              '</label>' +
              '<button type="button" class="btn btn-sm btn-danger r-del">×</button>' +
            '</div>' +
            '<div class="sub-row r-sc-wrap' + (r.suffixMode === 'custom' ? '' : ' hidden') + '">' +
              '<input type="text" class="r-sc" value="' + u.escHtml(r.suffixCustom || '') + '" placeholder="自由な枝番（例: -2a / -s）">' +
            '</div>' +
            '<div class="sub-row">' +
              '<select class="r-nt" style="flex:1">' +
                '<option value="">配送表示: なし</option>' +
                '<option value="（送料別）">（送料別）</option>' +
                '<option value="（ネコポス）">（ネコポス）</option>' +
                '<option value="（ネコポス・送料無料）">（ネコポス・送料無料）</option>' +
                '<option value="（送料無料）">（送料無料）</option>' +
                '<option value="custom">表示を手入力</option>' +
              '</select>' +
              '<input type="text" class="r-ntc' + (r.noteMode === 'custom' ? '' : ' hidden') + '" value="' + u.escHtml(r.noteCustom || '') + '" placeholder="例: （メール便）" style="flex:1">' +
            '</div>' +
            '<div class="url-prev r-prev"></div>';

          var qi = card.querySelector('.r-q');
          var ui = card.querySelector('.r-u');
          var smi = card.querySelector('.r-sm');
          var sci = card.querySelector('.r-sc');
          var nti = card.querySelector('.r-nt');
          var ntci = card.querySelector('.r-ntc');
          var prevEl = card.querySelector('.r-prev');

          smi.value = r.suffixMode || 'auto';
          nti.value = r.noteMode || '';

          function updateRowPrev() {
            var q = u.hwNum(r.qty);
            if (!q) {
              prevEl.textContent = '数量を入力するとリンクURLをプレビューします';
              return;
            }
            var suf = getSuffix(q, r.suffixMode, r.suffixCustom);
            var nt = getNote(r);
            var disp = (leftRaw ? leftRaw + '×' + q + r.unit : q + r.unit) + nt;
            prevEl.textContent = disp + ' → 楽天:' + effCd + suf + '/ ｜ Yahoo:' + effCd + suf + '.html';
          }
          updateRowPrev();

          qi.oninput = function (e) {
            r.qty = e.target.value;
            var qv = u.hwNum(r.qty);
            if (!r.uCust) {
              r.unit = qv === '1' ? u.singleUnit(d.defUnit) : d.defUnit;
              ui.value = r.unit;
            }
            updateRowPrev();
            helpers.notifyChange();
          };
          ui.oninput = function (e) {
            r.unit = e.target.value;
            var qv = u.hwNum(r.qty);
            if (qv === '1') {
              r.uCust = true;
            } else {
              d.defUnit = r.unit;
              container.querySelector('.bt-defu').value = r.unit;
              if (d.syncUnit) {
                d.rows.forEach(function (other, oi) {
                  if (oi === idx) return;
                  var oq = u.hwNum(other.qty);
                  if (oq === '1') {
                    if (!other.uCust) other.unit = u.singleUnit(r.unit);
                  } else {
                    other.unit = r.unit;
                  }
                });
                // 他の入力欄とプレビューも同期
                var allUInputs = rowsEl.querySelectorAll('.r-u');
                d.rows.forEach(function (other, oi) {
                  if (oi !== idx && allUInputs[oi]) allUInputs[oi].value = other.unit;
                });
                updateAllRowPrevs();
              }
            }
            updateRowPrev();
            helpers.notifyChange();
          };
          smi.onchange = function (e) {
            r.suffixMode = e.target.value;
            card.querySelector('.r-sc-wrap').classList.toggle('hidden', r.suffixMode !== 'custom');
            updateRowPrev();
            helpers.notifyChange();
          };
          sci.oninput = function (e) { r.suffixCustom = e.target.value; updateRowPrev(); helpers.notifyChange(); };
          nti.onchange = function (e) {
            r.noteMode = e.target.value;
            ntci.classList.toggle('hidden', r.noteMode !== 'custom');
            updateRowPrev();
            helpers.notifyChange();
          };
          ntci.oninput = function (e) { r.noteCustom = e.target.value; updateRowPrev(); helpers.notifyChange(); };
          card.querySelector('.r-o').onchange = function (e) { r.otoku = e.target.checked; helpers.notifyChange(); };
          card.querySelector('.r-del').onclick = function () {
            if (d.rows.length > 1) {
              d.rows.splice(idx, 1);
            } else {
              d.rows[0] = { qty: '', unit: d.defUnit, suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: false, uCust: false };
            }
            renderRows();
            helpers.notifyChange();
          };

          rowsEl.appendChild(card);
        });
      }
      renderRows();

      container.querySelector('.bt-cd').oninput = function (e) { d.code = e.target.value; renderRows(); helpers.notifyChange(); };
      container.querySelector('.bt-inn').oninput = function (e) { d.inNum = e.target.value; renderRows(); helpers.notifyChange(); };
      container.querySelector('.bt-inu').oninput = function (e) { d.inUnit = e.target.value; renderRows(); helpers.notifyChange(); };
      container.querySelector('.bt-defu').oninput = function (e) { d.defUnit = e.target.value; applyDefUnit(false); };
      container.querySelector('.bt-sync').onchange = function (e) { d.syncUnit = e.target.checked; helpers.notifyChange(); };
      container.querySelector('.bt-allu').onclick = function () { applyDefUnit(true); };

      container.querySelector('.bt-add').onclick = function () {
        d.rows.push({ qty: '', unit: d.defUnit, suffixMode: 'auto', suffixCustom: '', noteMode: '', noteCustom: '', otoku: true, uCust: false });
        renderRows();
        helpers.notifyChange();
      };
      container.querySelector('.bt-add1').onclick = function () {
        d.rows.push({ qty: '1', unit: u.singleUnit(d.defUnit), suffixMode: 'none', suffixCustom: '', noteMode: '（送料別）', noteCustom: '', otoku: false, uCust: false });
        renderRows();
        helpers.notifyChange();
      };
      container.querySelector('.bt-addm').onclick = function () {
        d.rows.push({ qty: '1', unit: u.singleUnit(d.defUnit), suffixMode: '-m', suffixCustom: '', noteMode: '（ネコポス）', noteCustom: '', otoku: false, uCust: false });
        renderRows();
        helpers.notifyChange();
      };

      // Style preset buttons
      container.querySelectorAll('.bt-pre').forEach(function (btn) {
        btn.onclick = function () {
          var pKey = btn.getAttribute('data-p');
          if (PRESETS[pKey]) {
            d.style = Object.assign({}, PRESETS[pKey]);
            helpers.rerenderBlock();
            helpers.notifyChange();
          }
        };
      });

      // Style bindings
      function bindColorPair(colSel, txtSel, onSet) {
        var ci = container.querySelector(colSel);
        var ti = container.querySelector(txtSel);
        ci.oninput = function () { ti.value = ci.value; onSet(ci.value); helpers.notifyChange(); };
        ti.oninput = function () {
          if (/^#[0-9a-fA-F]{6}$/.test(ti.value.trim())) ci.value = ti.value.trim();
          onSet(ti.value.trim());
          helpers.notifyChange();
        };
      }

      container.querySelector('.st-rk-w').oninput = function (e) { d.style.rkWidth = e.target.value.trim() || '100%'; helpers.notifyChange(); };
      container.querySelector('.st-ypc-w').oninput = function (e) { d.style.ypcWidth = u.clampInt(e.target.value, 360, 760, 480); helpers.notifyChange(); };
      container.querySelector('.st-ysp-w').onchange = function (e) { d.style.yspWidth = e.target.value; helpers.notifyChange(); };
      container.querySelector('.st-rk-b').oninput = function (e) { d.style.rkBorder = u.clampInt(e.target.value, 0, 5, 1); helpers.notifyChange(); };
      container.querySelector('.st-rk-p').oninput = function (e) { d.style.rkPadding = u.clampInt(e.target.value, 0, 20, 10); helpers.notifyChange(); };
      container.querySelector('.st-ypc-b').oninput = function (e) { d.style.ypcBorder = u.clampInt(e.target.value, 0, 5, 2); helpers.notifyChange(); };
      container.querySelector('.st-ypc-p').oninput = function (e) { d.style.ypcPadding = u.clampInt(e.target.value, 0, 16, 4); helpers.notifyChange(); };
      container.querySelector('.st-ysp-b').oninput = function (e) { d.style.yspBorder = u.clampInt(e.target.value, 0, 4, 1); helpers.notifyChange(); };
      container.querySelector('.st-ysp-p').oninput = function (e) { d.style.yspPadding = u.clampInt(e.target.value, 2, 16, 8); helpers.notifyChange(); };

      bindColorPair('.st-rk-bc-c', '.st-rk-bc', function (v) { d.style.rkBorderColor = v; });
      bindColorPair('.st-row-bg-c', '.st-row-bg', function (v) { d.style.rkRowBg = v; d.style.ypcRowBg = v; d.style.yspRowBg = v; });
      bindColorPair('.st-alt-bg-c', '.st-alt-bg', function (v) { d.style.rkAltBg = v; d.style.ypcAltBg = v; });
      bindColorPair('.st-ypc-bc-c', '.st-ypc-bc', function (v) { d.style.ypcBorderColor = v; d.style.ypcDividerColor = v; });
      bindColorPair('.st-ysp-bc-c', '.st-ysp-bc', function (v) { d.style.yspBorderColor = v; });
      bindColorPair('.st-bdg-c', '.st-bdg', function (v) {
        d.style.ypcBadgeBg = v;
        d.style.ypcBadgeBorder = v;
        d.style.rkBadgeBorder = v;
        if (d.style.rkBadgeBg !== '#ffffff') d.style.rkBadgeBg = v;
        else d.style.rkBadgeText = v;
        d.style.yspBadgeBorder = v;
      });

      container.querySelector('.st-rk-hr').onchange = function (e) {
        d.addHrAfterRk = e.target.checked;
        helpers.notifyChange();
      };
      container.querySelector('.st-use-hd').onchange = function (e) {
        d.style.rkUseHeader = e.target.checked;
        container.querySelector('.st-hd-opts').classList.toggle('hidden', !e.target.checked);
        helpers.notifyChange();
      };
      container.querySelector('.st-hd-txt').oninput = function (e) { d.style.rkHeaderText = e.target.value; helpers.notifyChange(); };
      bindColorPair('.st-hd-bg-c', '.st-hd-bg', function (v) { d.style.rkHeaderBg = v; });
    },
    renderOutput: function (d, target, ctx) {
      var u = ctx.utils;
      var st = Object.assign({}, PRESETS.standard, d.style || {});
      var rawCode = u.cleanCode(d.code) || u.cleanCode(ctx.meta && ctx.meta.baseCode);
      var inN = u.hwNum(d.inNum);
      var inU = inN ? String(d.inUnit || '').trim() : '';
      var leftRaw = inN ? inN + inU : '';
      var leftEsc = leftRaw ? u.escHtml(leftRaw) : '';

      var isRk = target.startsWith('rk_');
      var list = [];
      (d.rows || []).forEach(function (r) {
        var q = u.hwNum(r.qty);
        if (!q) return;
        var unit = String(r.unit || '').trim();
        var suf = getSuffix(q, r.suffixMode, r.suffixCustom);
        var nt = getNote(r);
        var url = r.overrideFullCode
          ? u.buildProductUrl(isRk ? 'rk' : 'yh', r.overrideFullCode, '', ctx.settings)
          : u.buildProductUrl(isRk ? 'rk' : 'yh', rawCode || 'item', suf, ctx.settings);
        var sp = q.length === 1 ? '&nbsp;&nbsp;' : '';
        var cmt = u.cmtEsc((leftRaw ? leftRaw + '×' + q + unit : q + unit) + nt);
        list.push({ q: q, u: unit, nt: nt, o: !!r.otoku, url: url, sp: sp, cmt: cmt });
      });

      if (!list.length) return '';

      // 楽天（PC・SP共通）
      if (isRk) {
        var rkW = u.escHtml(st.rkWidth || '100%');
        var rkB = u.clampInt(st.rkBorder, 0, 5, 1);
        var rkP = u.clampInt(st.rkPadding, 0, 20, 10);
        var rkBc = u.sanitizeColor(st.rkBorderColor, '#cccccc');
        var bdgBg = u.sanitizeColor(st.rkBadgeBg, '#ffffff');
        var bdgBc = u.sanitizeColor(st.rkBadgeBorder, '#cc0000');
        var bdgTxt = u.sanitizeColor(st.rkBadgeText, '#cc0000');
        var linkColAttr = st.rkLinkColor ? ' color="' + u.sanitizeColor(st.rkLinkColor, '#0033aa') + '"' : '';

        var headerRow = '';
        if (st.rkUseHeader && st.rkHeaderText) {
          var hdBg = u.sanitizeColor(st.rkHeaderBg, '#417338');
          headerRow =
            '  <tr bgcolor="' + hdBg + '">\n' +
            '    <td align="center"><font color="#ffffff" size="3"><b>' + u.escHtml(st.rkHeaderText) + '</b></font></td>\n' +
            '  </tr>\n\n';
        }

        var parts = list.map(function (it, idx) {
          var rowBg = idx % 2 === 1 ? u.sanitizeColor(st.rkAltBg, '#ffffff') : u.sanitizeColor(st.rkRowBg, '#ffffff');
          var txt = (leftEsc ? leftEsc + '&times;' + it.sp + u.escHtml(it.q + it.u) : u.escHtml(it.q + it.u)) + u.escHtml(it.nt);
          var mid = it.o
            ? '          <td width="16"><font size="2">&nbsp;</font></td>\n' +
              '          <td align="center" width="64">\n' +
              '            <table border="1" bordercolor="' + bdgBc + '" bgcolor="' + bdgBg + '" cellspacing="0" cellpadding="2" width="100%">\n' +
              '              <tr>\n' +
              '                <td align="center"><font color="' + bdgTxt + '" size="2"><b>おとく</b></font></td>\n' +
              '              </tr>\n' +
              '            </table>\n' +
              '          </td>'
            : '          <td align="right"><font size="2">&nbsp;</font></td>';

          return (
            '  <!-- ' + it.cmt + ' -->\n' +
            '  <tr bgcolor="' + rowBg + '">\n' +
            '    <td align="left">\n' +
            '      <table border="0" cellspacing="0" cellpadding="2" width="100%">\n' +
            '        <tr>\n' +
            '          <td align="left"><font size="2">' + txt + '</font></td>\n' +
            mid + '\n' +
            '          <td align="center" width="30"><font size="2">&#9654;</font></td>\n' +
            '          <td align="center" width="110">\n' +
            '            <a href="' + it.url + '" target="_blank"><font size="2"' + linkColAttr + '>購入はこちら</font></a>\n' +
            '          </td>\n' +
            '        </tr>\n' +
            '      </table>\n' +
            '    </td>\n' +
            '  </tr>'
          );
        });

        return (
          '<table width="' + rkW + '" border="' + rkB + '" bordercolor="' + rkBc + '" cellspacing="0" cellpadding="' + rkP + '">\n' +
          headerRow +
          parts.join('\n\n') + '\n' +
          (d.addHrAfterRk !== false ? '</table>\n<br>\n<hr>\n<br>' : '</table>\n<br>')
        );
      }

      // Yahoo! 共有（テキストのみ）
      if (target === 'Y:共有') {
        return list.map(function (it) { return '・' + it.cmt; }).join('\n');
      }

      // Yahoo! SP仕様（font禁止・widthは%のみ）
      if (target === 'Y:SP') {
        var spW = st.yspWidth === '100%' ? '100%' : '95%';
        var spB = u.clampInt(st.yspBorder, 0, 4, 1);
        var spP = u.clampInt(st.yspPadding, 2, 16, 8);
        var spBc = u.sanitizeColor(st.yspBorderColor, '#000000');
        var spBg = u.sanitizeColor(st.yspRowBg, '#ffffff');
        var spBdgBc = u.sanitizeColor(st.yspBadgeBorder, '#cc0000');
        var spBdgBg = u.sanitizeColor(st.yspBadgeBg, '#ffffff');

        var spParts = list.map(function (it, idx) {
          var txt = (leftEsc ? leftEsc + ' &times;' + it.sp + u.escHtml(it.q + it.u) : u.escHtml(it.q + it.u)) + u.escHtml(it.nt);
          var bdg = it.o
            ? '\n    <td width="64" align="center">\n' +
              '      <table border="1" bordercolor="' + spBdgBc + '" bgcolor="' + spBdgBg + '" cellspacing="0" cellpadding="2" width="100%">\n' +
              '        <tr>\n' +
              '          <td align="center" bgcolor="' + spBdgBg + '"><b>おとく</b></td>\n' +
              '        </tr>\n' +
              '      </table>\n' +
              '    </td>'
            : '';
          return (
            '<!-- ' + it.cmt + ' -->\n' +
            (idx === 0 ? '<hr>\n' : '') +
            '<table border="' + spB + '" bordercolor="' + spBc + '" cellspacing="0" cellpadding="' + spP + '" width="' + spW + '" align="center" bgcolor="' + spBg + '">\n' +
            '  <tr>\n' +
            '    <td align="left"><b>' + txt + '</b></td>' + bdg + '\n' +
            '    <td align="right"><a href="' + it.url + '" target="_blank"><b>&#9654;&nbsp;購入はこちら</b></a></td>\n' +
            '  </tr>\n' +
            '</table>\n<hr>'
          );
        });
        return spParts.join('\n\n');
      }

      // Yahoo! PC仕様（PCメイン・OP1〜3）
      var yW = u.clampInt(st.ypcWidth, 360, 760, 480);
      var yB = u.clampInt(st.ypcBorder, 0, 5, 2);
      var yP = u.clampInt(st.ypcPadding, 0, 16, 4);
      var yBc = u.sanitizeColor(st.ypcBorderColor, '#444444');
      var yDiv = u.sanitizeColor(st.ypcDividerColor, '#444444');
      var yBdgBg = u.sanitizeColor(st.ypcBadgeBg, '#cc0000');
      var yBdgBc = u.sanitizeColor(st.ypcBadgeBorder, '#cc0000');
      var yBdgTxt = u.sanitizeColor(st.ypcBadgeText, '#ffffff');

      var pcParts = list.map(function (it, idx) {
        var rBg = idx % 2 === 1 ? u.sanitizeColor(st.ypcAltBg, '#ffffff') : u.sanitizeColor(st.ypcRowBg, '#ffffff');
        var lbl = leftEsc ? '<font size="4">' + leftEsc + ' &times;' + it.sp + '</font>' : '';
        var ntHtml = it.nt ? '<font size="3">' + u.escHtml(it.nt) + '</font>' : '';
        var bdg = it.o
          ? '          <td align="center" width="68" valign="middle">\n' +
            '            <br>\n' +
            '            <table border="2" bordercolor="' + yBdgBc + '" bgcolor="' + yBdgBg + '" cellspacing="0" cellpadding="2" width="100%">\n' +
            '              <tr>\n' +
            '                <td align="center" bgcolor="' + yBdgBg + '"><font color="' + yBdgTxt + '" size="4"><b>おとく</b></font></td>\n' +
            '              </tr>\n' +
            '            </table>\n' +
            '            <br>\n' +
            '          </td>'
          : '          <td width="68">&nbsp;</td>';

        return (
          '        <!-- ' + it.cmt + ' -->\n' +
          '        <tr bgcolor="' + rBg + '">\n' +
          '          <td width="16">&nbsp;</td>\n' +
          '          <td align="left"><br><b>' + lbl + '<font size="5">' + u.escHtml(it.q + it.u) + '</font>' + ntHtml + '</b><br>&nbsp;</td>\n' +
          '          <td width="20">&nbsp;</td>\n' +
          bdg + '\n' +
          '          <td width="24">&nbsp;</td>\n' +
          '          <td align="center" width="24"><br><font size="4"><b>&#9654;</b></font><br>&nbsp;</td>\n' +
          '          <td align="left">\n' +
          '            <br><a href="' + it.url + '" target="_blank"><font size="4"><b>購入はこちら</b></font></a><br>&nbsp;\n' +
          '          </td>\n' +
          '          <td width="16">&nbsp;</td>\n' +
          '        </tr>\n' +
          '        <tr>\n' +
          '          <td colspan="8" height="1" bgcolor="' + yDiv + '"></td>\n' +
          '        </tr>'
        );
      });

      return (
        '<table border="' + yB + '" bordercolor="' + yBc + '" cellspacing="0" cellpadding="0" bgcolor="' + u.sanitizeColor(st.ypcRowBg, '#ffffff') + '" width="' + yW + '">\n' +
        '  <tr>\n' +
        '    <td>\n' +
        '      <table border="0" cellspacing="0" cellpadding="' + yP + '" width="100%">\n' +
        pcParts.join('\n\n') + '\n' +
        '      </table>\n' +
        '    </td>\n' +
        '  </tr>\n' +
        '</table><br>'
      );
    }
  });
})(window.ECBuilder);

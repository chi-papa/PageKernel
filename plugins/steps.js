/* Plugin: #手順 (使用方法：Yahoo! PCは黒帯＋左40%画像/右60%文、Yahoo! SPは100%縦積み) */
(function (app) {
  app.registerPlugin({
    id: 'steps',
    tag: '#手順',
    name: '使用方法・手順',
    icon: '🪜',
    description: '手順1,2,3...と補足説明。Yahoo! PCでは画像40%横並び、SPでは幅100%縦積みに自動変換します。',
    defaultTargets: {
      rk: ['rk_pc1', 'rk_sp'],
      yh: ['Y:OP1', 'Y:SP']
    },
    createDefaultData: function () {
      return {
        title: '使用方法',
        altCommon: '',
        steps: [
          { text: '', img: '', alt: '' }
        ],
        subTitle: '',
        subNotes: '',
        style: {
          headerBg: '#000000',
          headerText: '#ffffff',
          imgWidthPct: 40,
          cellPadding: 8,
          rowBg: '#ffffff'
        }
      };
    },
    renderEditor: function (block, container, helpers) {
      var u = app.utils;
      var d = block.data;
      if (!d.style) d.style = { headerBg: '#000000', headerText: '#ffffff', imgWidthPct: 40, cellPadding: 8, rowBg: '#ffffff' };

      container.innerHTML =
        '<div class="grid2 fg">' +
          '<div><label>見出し</label><input type="text" class="st-title" value="' + u.escHtml(d.title) + '" placeholder="例: 使用方法"></div>' +
          '<div><label>共通画像ALT（空欄なら上部の商品名ALTを使用）</label><input type="text" class="st-alt" value="' + u.escHtml(d.altCommon) + '" placeholder="例: 業務用スズメバチ捕獲器 使用手順"></div>' +
        '</div>' +
        '<div class="fg"><label>手順ステップ（画像はファイル名のみ or フルURL、未決なら空欄でOK）</label>' +
          '<div class="st-list"></div>' +
          '<button type="button" class="btn btn-sm st-add" style="margin-top:4px">＋ 手順を追加</button>' +
        '</div>' +
        '<div class="fg"><label>補足見出し（任意・例: 【フタの閉め方】）</label>' +
          '<input type="text" class="st-subt" value="' + u.escHtml(d.subTitle) + '" placeholder="例: 【フタの閉め方】"></div>' +
        '<div class="fg"><label>補足説明（1行＝1項目、改行で出力）</label>' +
          '<textarea rows="4" class="st-subn" placeholder="・手順の補足や注意点を入力">' + u.escHtml(d.subNotes) + '</textarea></div>' +
        '<details class="custom-details">' +
          '<summary>🎨 見出し帯・レイアウト安全カスタム（Yahoo! PC用）</summary>' +
          '<div class="custom-details-body">' +
            '<div class="grid3 fg">' +
              '<div><label>見出し帯背景色</label><div class="color-input-wrap"><input type="color" class="st-hbg-c" value="' + u.sanitizeColor(d.style.headerBg, '#000000') + '"><input type="text" class="st-hbg" value="' + u.escHtml(d.style.headerBg) + '"></div></div>' +
              '<div><label>見出し文字色</label><div class="color-input-wrap"><input type="color" class="st-htx-c" value="' + u.sanitizeColor(d.style.headerText, '#ffffff') + '"><input type="text" class="st-htx" value="' + u.escHtml(d.style.headerText) + '"></div></div>' +
              '<div><label>PC画像幅 (%) / 余白</label><div class="sub-row"><input type="number" min="25" max="55" class="st-iw" value="' + d.style.imgWidthPct + '" style="width:50%"><input type="number" min="2" max="16" class="st-pad" value="' + d.style.cellPadding + '" style="width:50%"></div></div>' +
            '</div>' +
          '</div>' +
        '</details>';

      var listEl = container.querySelector('.st-list');
      function renderSteps() {
        listEl.innerHTML = '';
        (d.steps || []).forEach(function (s, idx) {
          var card = document.createElement('div');
          card.className = 'sub-card';
          card.innerHTML =
            '<div class="sub-row" style="justify-content:space-between;margin-bottom:5px">' +
              '<b style="font-size:12px">手順 ' + (idx + 1) + '</b>' +
              '<button type="button" class="btn btn-sm btn-danger s-del">削除</button>' +
            '</div>' +
            '<div class="fg"><textarea rows="2" class="s-txt" placeholder="手順の文章を入力（改行可）">' + u.escHtml(s.text) + '</textarea></div>' +
            '<div class="grid2">' +
              '<div><input type="text" class="s-img" value="' + u.escHtml(s.img || '') + '" placeholder="Yahoo!画像（例: step1.jpg または https://...）"></div>' +
              '<div><input type="text" class="s-alt" value="' + u.escHtml(s.alt || '') + '" placeholder="個別ALT（空欄で共通ALTを使用）"></div>' +
            '</div>';
          card.querySelector('.s-txt').oninput = function (e) { s.text = e.target.value; helpers.notifyChange(); };
          card.querySelector('.s-img').oninput = function (e) { s.img = e.target.value; helpers.notifyChange(); };
          card.querySelector('.s-alt').oninput = function (e) { s.alt = e.target.value; helpers.notifyChange(); };
          card.querySelector('.s-del').onclick = function () {
            if (d.steps.length > 1) d.steps.splice(idx, 1);
            else d.steps[0] = { text: '', img: '', alt: '' };
            renderSteps();
            helpers.notifyChange();
          };
          listEl.appendChild(card);
        });
      }
      renderSteps();

      container.querySelector('.st-title').oninput = function (e) { d.title = e.target.value; helpers.notifyChange(); };
      container.querySelector('.st-alt').oninput = function (e) { d.altCommon = e.target.value; helpers.notifyChange(); };
      container.querySelector('.st-subt').oninput = function (e) { d.subTitle = e.target.value; helpers.notifyChange(); };
      container.querySelector('.st-subn').oninput = function (e) { d.subNotes = e.target.value; helpers.notifyChange(); };
      container.querySelector('.st-add').onclick = function () {
        d.steps.push({ text: '', img: '', alt: '' });
        renderSteps();
        helpers.notifyChange();
      };

      function bindColor(cs, ts, fn) {
        var c = container.querySelector(cs), t = container.querySelector(ts);
        c.oninput = function () { t.value = c.value; fn(c.value); helpers.notifyChange(); };
        t.oninput = function () { if (/^#[0-9a-fA-F]{6}$/.test(t.value.trim())) c.value = t.value.trim(); fn(t.value.trim()); helpers.notifyChange(); };
      }
      bindColor('.st-hbg-c', '.st-hbg', function (v) { d.style.headerBg = v; });
      bindColor('.st-htx-c', '.st-htx', function (v) { d.style.headerText = v; });
      container.querySelector('.st-iw').oninput = function (e) { d.style.imgWidthPct = u.clampInt(e.target.value, 25, 55, 40); helpers.notifyChange(); };
      container.querySelector('.st-pad').oninput = function (e) { d.style.cellPadding = u.clampInt(e.target.value, 2, 16, 8); helpers.notifyChange(); };
    },
    renderOutput: function (d, target, ctx) {
      var u = ctx.utils;
      var st = d.style || { headerBg: '#000000', headerText: '#ffffff', imgWidthPct: 40, cellPadding: 8 };
      var validSteps = (d.steps || []).filter(function (s) { return (s.text && s.text.trim()) || (s.img && s.img.trim()); });
      var title = (d.title || '使用方法').trim();
      var baseAlt = (d.altCommon || (ctx.meta && ctx.meta.altKeyword) || title).trim();
      var subTitle = (d.subTitle || '').trim();
      var subLines = (d.subNotes || '').split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);

      if (!validSteps.length && !subLines.length) return '';

      // 楽天（テキストベース＋画像コメント仮置き）
      if (target.startsWith('rk_')) {
        var out = [];
        if (baseAlt && target === 'rk_pc1') {
          out.push('<!-- @ALT:' + u.cmtEsc(baseAlt) + ' -->');
        }
        var p = '<p><font size="3"><b>' + u.escHtml(title) + '</b></font><br><br>\n<font size="2">\n';
        validSteps.forEach(function (s, idx) {
          if (s.img && s.img.trim() && target === 'rk_pc1') {
            p += '<!-- @IMG:' + u.cmtEsc(s.img.trim()) + ' -->\n';
          }
          p += '<b>' + (idx + 1) + '.</b> ' + u.nl2brEsc(s.text.trim(), true) + '<br><br>\n';
        });
        p += '</font></p>\n<br>';
        if (subTitle || subLines.length) {
          p += '\n<hr>\n<br>\n<p>';
          if (subTitle) p += '<font size="3"><b>' + u.escHtml(subTitle) + '</b></font><br><br>\n';
          p += '<font size="2">\n';
          subLines.forEach(function (l, i) {
            p += u.escHtml(l) + (i < subLines.length - 1 ? '<br><br>\n' : '\n');
          });
          p += '</font></p>\n<br>';
        }
        p += '\n<hr>\n<br>';
        out.push(p);
        return out.join('\n');
      }

      // Yahoo! 共有（テキストのみ）
      if (target === 'Y:共有') {
        var lines = ['●' + title];
        validSteps.forEach(function (s, idx) {
          lines.push((idx + 1) + '. ' + s.text.trim());
        });
        if (subTitle) lines.push('\n' + subTitle);
        subLines.forEach(function (l) { lines.push(l); });
        return lines.join('\n');
      }

      // Yahoo! SP（font禁止・幅100%画像縦積み）
      if (target === 'Y:SP') {
        var sp = [];
        sp.push('<b>【' + u.escHtml(title) + '】</b><br>');
        validSteps.forEach(function (s, idx) {
          var imgUrl = u.buildImageUrl('yh', s.img, ctx.settings);
          var alt = (s.alt || baseAlt + ' 手順' + (idx + 1)).trim();
          var chunk = '';
          if (imgUrl) {
            chunk += '<img src="' + u.escHtml(imgUrl) + '" width="100%" alt="' + u.escHtml(alt) + '"><br>\n';
          }
          chunk += (idx + 1) + '. ' + u.nl2brEsc(s.text.trim(), true) + '<br><br>';
          sp.push(chunk);
        });
        if (subTitle || subLines.length) {
          var subHtml = '<br>\n';
          if (subTitle) subHtml += '<b>' + u.escHtml(subTitle) + '</b><br><br>\n';
          subLines.forEach(function (l) {
            subHtml += u.escHtml(l) + '<br><br>\n';
          });
          sp.push(subHtml + '<br>');
        }
        return sp.join('\n');
      }

      // Yahoo! PC（OP1〜3 / PCメイン：黒帯見出し＋左40%画像・右60%テキスト）
      var hBg = u.sanitizeColor(st.headerBg, '#000000');
      var hTx = u.sanitizeColor(st.headerText, '#ffffff');
      var imgW = u.clampInt(st.imgWidthPct, 25, 55, 40);
      var txtW = 100 - imgW;
      var pad = u.clampInt(st.cellPadding, 2, 16, 8);
      var tables = [];

      validSteps.forEach(function (s, idx) {
        var imgUrl = u.buildImageUrl('yh', s.img, ctx.settings);
        var alt = (s.alt || baseAlt).trim();
        var hdRow =
          idx === 0
            ? '  <tr bgcolor="' + hBg + '">\n' +
              '    <td colspan="' + (imgUrl ? '2' : '1') + '" align="center"><font size="3" color="' + hTx + '"><b>' + u.escHtml(title) + '</b></font></td>\n' +
              '  </tr>\n'
            : '';

        var bodyRow = imgUrl
          ? '  <tr>\n' +
            '    <td width="' + imgW + '%" valign="top" align="center">\n' +
            '      <img src="' + u.escHtml(imgUrl) + '" width="100%" alt="' + u.escHtml(alt) + '">\n' +
            '    </td>\n' +
            '    <td width="' + txtW + '%" valign="top" align="left">\n' +
            '      <font size="2"><br>\n' +
            '        ' + (idx + 1) + '. ' + u.nl2brEsc(s.text.trim(), true) + '\n' +
            '      </font>\n' +
            '    </td>\n' +
            '  </tr>\n'
          : '  <tr>\n' +
            '    <td valign="top" align="left">\n' +
            '      <font size="2">' + (idx + 1) + '. ' + u.nl2brEsc(s.text.trim(), true) + '</font>\n' +
            '    </td>\n' +
            '  </tr>\n';

        tables.push(
          '<!-- 使い方手順' + (idx + 1) + ' -->\n' +
          '<table width="100%" cellpadding="' + pad + '" cellspacing="0">\n' +
          hdRow +
          bodyRow +
          '</table>'
        );
      });

      if (subTitle || subLines.length) {
        var sub = [];
        if (subTitle) sub.push('<b>' + u.escHtml(subTitle) + '</b><br><br>');
        subLines.forEach(function (l) { sub.push(u.escHtml(l) + '<br>'); });
        tables.push(sub.join('\n') + '<br><br>');
      }

      return tables.join('\n\n');
    }
  });
})(window.ECBuilder);

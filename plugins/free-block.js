/* Plugin: #自由文 (使用上の注意・活動カレンダー・任意テキスト/HTML・枠付きボックス) */
(function (app) {
  app.registerPlugin({
    id: 'free-block',
    tag: '#自由文',
    name: '自由テキスト・注意書き',
    icon: '📄',
    description: '使用上の注意・時期別カレンダー・任意HTMLなど。枠囲み＆背景色の安全カスタムにも対応。',
    defaultTargets: {
      rk: ['rk_pc1', 'rk_sp'],
      yh: []
    },
    createDefaultData: function () {
      return {
        title: '',
        body: '',
        rawHtmlMode: false,
        useBox: false,
        addHr: true,
        style: {
          width: '100%',
          border: 1,
          padding: 10,
          borderColor: '#cccccc',
          bgColor: '#ffffff',
          titleBg: '#f8fafc'
        }
      };
    },
    renderEditor: function (block, container, helpers) {
      var u = app.utils;
      var d = block.data;
      if (!d.style) d.style = { width: '100%', border: 1, padding: 10, borderColor: '#cccccc', bgColor: '#ffffff', titleBg: '#f8fafc' };

      container.innerHTML =
        '<div class="fg"><label>見出し（任意）</label>' +
        '<input type="text" class="fb-title" value="' + u.escHtml(d.title) + '" placeholder="例: 使用上の注意 / スズメバチ活動カレンダー"></div>' +
        '<div class="fg"><label>本文（&lt;b&gt;太字&lt;/b&gt; が使えます）</label>' +
        '<textarea rows="5" class="fb-body" placeholder="本文を入力してください">' + u.escHtml(d.body) + '</textarea></div>' +
        '<div class="sub-row" style="gap:14px">' +
          '<label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="fb-box"' + (d.useBox ? ' checked' : '') + '> 枠付きテーブルで囲む</label>' +
          '<label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="fb-hr"' + (d.addHr ? ' checked' : '') + '> 楽天末尾に &lt;hr&gt;</label>' +
          '<label style="font-size:12px;display:inline-flex;align-items:center;gap:4px;cursor:pointer"><input type="checkbox" class="fb-raw"' + (d.rawHtmlMode ? ' checked' : '') + '> 生HTMLとしてそのまま出力</label>' +
        '</div>' +
        '<details class="custom-details fb-box-opts' + (d.useBox ? '' : ' hidden') + '">' +
          '<summary>🎨 枠サイズ・背景色カスタム（モール安全属性のみ）</summary>' +
          '<div class="custom-details-body">' +
            '<div class="grid3 fg">' +
              '<div><label>幅 (width)</label><input type="text" class="fb-w" value="' + u.escHtml(d.style.width) + '" placeholder="100%"></div>' +
              '<div><label>枠太さ / 余白</label><div class="sub-row"><input type="number" min="0" max="4" class="fb-b" value="' + d.style.border + '" style="width:50%"><input type="number" min="4" max="20" class="fb-p" value="' + d.style.padding + '" style="width:50%"></div></div>' +
              '<div><label>枠色 (bordercolor)</label><div class="color-input-wrap"><input type="color" class="fb-bc-c" value="' + u.sanitizeColor(d.style.borderColor, '#cccccc') + '"><input type="text" class="fb-bc" value="' + u.escHtml(d.style.borderColor) + '"></div></div>' +
            '</div>' +
            '<div class="grid2">' +
              '<div><label>本文背景色 (bgcolor)</label><div class="color-input-wrap"><input type="color" class="fb-bg-c" value="' + u.sanitizeColor(d.style.bgColor, '#ffffff') + '"><input type="text" class="fb-bg" value="' + u.escHtml(d.style.bgColor) + '"></div></div>' +
              '<div><label>見出し背景色 (bgcolor)</label><div class="color-input-wrap"><input type="color" class="fb-tbg-c" value="' + u.sanitizeColor(d.style.titleBg, '#f8fafc') + '"><input type="text" class="fb-tbg" value="' + u.escHtml(d.style.titleBg) + '"></div></div>' +
            '</div>' +
          '</div>' +
        '</details>';

      container.querySelector('.fb-title').oninput = function (e) { d.title = e.target.value; helpers.notifyChange(); };
      container.querySelector('.fb-body').oninput = function (e) { d.body = e.target.value; helpers.notifyChange(); };
      container.querySelector('.fb-box').onchange = function (e) {
        d.useBox = e.target.checked;
        container.querySelector('.fb-box-opts').classList.toggle('hidden', !d.useBox);
        helpers.notifyChange();
      };
      container.querySelector('.fb-hr').onchange = function (e) { d.addHr = e.target.checked; helpers.notifyChange(); };
      container.querySelector('.fb-raw').onchange = function (e) { d.rawHtmlMode = e.target.checked; helpers.notifyChange(); };

      function bindColor(cs, ts, fn) {
        var c = container.querySelector(cs), t = container.querySelector(ts);
        c.oninput = function () { t.value = c.value; fn(c.value); helpers.notifyChange(); };
        t.oninput = function () { if (/^#[0-9a-fA-F]{6}$/.test(t.value.trim())) c.value = t.value.trim(); fn(t.value.trim()); helpers.notifyChange(); };
      }
      container.querySelector('.fb-w').oninput = function (e) { d.style.width = e.target.value.trim() || '100%'; helpers.notifyChange(); };
      container.querySelector('.fb-b').oninput = function (e) { d.style.border = u.clampInt(e.target.value, 0, 4, 1); helpers.notifyChange(); };
      container.querySelector('.fb-p').oninput = function (e) { d.style.padding = u.clampInt(e.target.value, 4, 20, 10); helpers.notifyChange(); };
      bindColor('.fb-bc-c', '.fb-bc', function (v) { d.style.borderColor = v; });
      bindColor('.fb-bg-c', '.fb-bg', function (v) { d.style.bgColor = v; });
      bindColor('.fb-tbg-c', '.fb-tbg', function (v) { d.style.titleBg = v; });
    },
    renderOutput: function (d, target, ctx) {
      var u = ctx.utils;
      var title = (d.title || '').trim();
      var body = (d.body || '').trim();
      if (!title && !body) return '';

      if (d.rawHtmlMode) {
        if (target === 'Y:共有') return u.htmlToPlainText(body);
        var outRaw = body;
        if (target.startsWith('Y:')) {
          outRaw = outRaw
            .replace(/https?:\/\/item\.rakuten\.co\.jp\/[^"'\s<>]+/gi, function (mUrl) { return u.convertRkUrlToYh(mUrl, ctx.settings); })
            .replace(/https?:\/\/image\.rakuten\.co\.jp\/[^"'\s<>]+/gi, function (mImg) { return u.convertRkImgToYh(mImg, ctx.settings); });
        }
        if (target === 'Y:SP') return u.enforceYahooSpSafe(outRaw);
        return outRaw;
      }

      if (target === 'Y:共有') {
        var tPlain = title ? '●' + title + '\n\n' : '';
        return tPlain + u.htmlToPlainText(body.replace(/\r?\n/g, '<br>'));
      }

      var isSp = target === 'Y:SP';
      var bodyHtml = u.nl2brEsc(body, true);

      if (d.useBox) {
        var st = d.style || {};
        var w = isSp ? '95%' : u.escHtml(st.width || '100%');
        var b = u.clampInt(st.border, 0, 4, 1);
        var p = u.clampInt(st.padding, 4, 20, 10);
        var bc = u.sanitizeColor(st.borderColor, '#cccccc');
        var bg = u.sanitizeColor(st.bgColor, '#ffffff');
        var tbg = u.sanitizeColor(st.titleBg, '#f8fafc');
        var hd = title
          ? '  <tr bgcolor="' + tbg + '">\n    <td align="left">' + (isSp ? '<b>' + u.escHtml(title) + '</b>' : '<font size="3"><b>' + u.escHtml(title) + '</b></font>') + '</td>\n  </tr>\n'
          : '';
        return (
          '<table width="' + w + '" border="' + b + '" bordercolor="' + bc + '" cellspacing="0" cellpadding="' + p + '" bgcolor="' + bg + '"' + (isSp ? ' align="center"' : '') + '>\n' +
          hd +
          '  <tr bgcolor="' + bg + '">\n' +
          '    <td align="left">' + (isSp ? bodyHtml : '<font size="2">' + bodyHtml + '</font>') + '</td>\n' +
          '  </tr>\n' +
          '</table><br>'
        );
      }

      if (isSp) {
        return (title ? '<b>【' + u.escHtml(title) + '】</b><br><br>\n' : '') + bodyHtml + '<br><br>';
      }

      var html = '<p>';
      if (title) html += '<font size="3"><b>' + u.escHtml(title) + '</b></font><br><br>\n';
      html += '<font size="2">\n' + bodyHtml + '\n</font></p>\n<br>';
      if (d.addHr && target.startsWith('rk_')) html += '\n<hr>\n<br>';
      return html;
    }
  });
})(window.ECBuilder);

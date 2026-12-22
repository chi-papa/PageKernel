/* Plugin: #関連商品 (2列関連商品グリッド：楽天・Yahoo!両対応 + 安全カスタム) */
(function (app) {
  app.registerPlugin({
    id: 'related-grid',
    tag: '#関連商品',
    name: '関連商品グリッド（2列）',
    icon: '🔗',
    description: '画像リンク付き関連商品を2列テーブルで出力。奇数個でも自動で空白セルを補完します。',
    defaultTargets: {
      rk: ['rk_sp', 'rk_pc2'],
      yh: ['Y:OP2']
    },
    createDefaultData: function () {
      return {
        heading: '関連商品の紹介',
        noteText: '※以下、画像をクリック 商品ページへ',
        items: [
          { code: '', rkImg: '', yhImg: '', boldText: '', titleText: '' }
        ],
        style: {
          rkBorder: 1,
          rkBorderColor: '#cccccc',
          rkPadding: 6,
          yhBorder: 2,
          yhBorderColor: '#000000',
          yhImgWidth: 85,
          bgColor: '#ffffff'
        }
      };
    },
    renderEditor: function (block, container, helpers) {
      var u = app.utils;
      var d = block.data;
      if (!d.style) d.style = { rkBorder: 1, rkBorderColor: '#cccccc', rkPadding: 6, yhBorder: 2, yhBorderColor: '#000000', yhImgWidth: 85, bgColor: '#ffffff' };

      container.innerHTML =
        '<div class="grid2 fg">' +
          '<div><label>セクション見出し</label><input type="text" class="rg-hd" value="' + u.escHtml(d.heading) + '" placeholder="例: 関連商品の紹介"></div>' +
          '<div><label>注釈文</label><input type="text" class="rg-nt" value="' + u.escHtml(d.noteText) + '" placeholder="例: ※以下、画像をクリック 商品ページへ"></div>' +
        '</div>' +
        '<div class="fg"><label>関連商品リスト（2列で自動折り返し）</label>' +
          '<div class="rg-list"></div>' +
          '<button type="button" class="btn btn-sm rg-add" style="margin-top:4px">＋ 関連商品を追加</button>' +
        '</div>' +
        '<details class="custom-details">' +
          '<summary>🎨 グリッド枠・背景色カスタム（モール安全属性のみ）</summary>' +
          '<div class="custom-details-body">' +
            '<div class="grid3 fg">' +
              '<div><label>楽天 枠色</label><div class="color-input-wrap"><input type="color" class="rg-rbc-c" value="' + u.sanitizeColor(d.style.rkBorderColor, '#cccccc') + '"><input type="text" class="rg-rbc" value="' + u.escHtml(d.style.rkBorderColor) + '"></div></div>' +
              '<div><label>Yahoo! 枠色</label><div class="color-input-wrap"><input type="color" class="rg-ybc-c" value="' + u.sanitizeColor(d.style.yhBorderColor, '#000000') + '"><input type="text" class="rg-ybc" value="' + u.escHtml(d.style.yhBorderColor) + '"></div></div>' +
              '<div><label>背景色 (bgcolor)</label><div class="color-input-wrap"><input type="color" class="rg-bg-c" value="' + u.sanitizeColor(d.style.bgColor, '#ffffff') + '"><input type="text" class="rg-bg" value="' + u.escHtml(d.style.bgColor) + '"></div></div>' +
            '</div>' +
          '</div>' +
        '</details>';

      var listEl = container.querySelector('.rg-list');
      function renderItems() {
        listEl.innerHTML = '';
        (d.items || []).forEach(function (it, idx) {
          var card = document.createElement('div');
          card.className = 'sub-card';
          card.innerHTML =
            '<div class="sub-row" style="justify-content:space-between;margin-bottom:5px">' +
              '<b style="font-size:12px">商品 ' + (idx + 1) + '</b>' +
              '<button type="button" class="btn btn-sm btn-danger i-del">削除</button>' +
            '</div>' +
            '<div class="grid2 fg">' +
              '<div><input type="text" class="i-cd" value="' + u.escHtml(it.code) + '" placeholder="商品コード（例: kitj5110）またはURL"></div>' +
              '<div><input type="text" class="i-bold" value="' + u.escHtml(it.boldText) + '" placeholder="太字キャッチ（任意）"></div>' +
            '</div>' +
            '<div class="fg"><input type="text" class="i-title" value="' + u.escHtml(it.titleText) + '" placeholder="商品名テキスト（任意）"></div>' +
            '<div class="grid2">' +
              '<div><input type="text" class="i-rimg" value="' + u.escHtml(it.rkImg) + '" placeholder="楽天画像（ファイル名 or フルURL）"></div>' +
              '<div><input type="text" class="i-yimg" value="' + u.escHtml(it.yhImg) + '" placeholder="Yahoo!画像（空欄なら楽天画像名を利用）"></div>' +
            '</div>';
          card.querySelector('.i-cd').oninput = function (e) { it.code = e.target.value; helpers.notifyChange(); };
          card.querySelector('.i-bold').oninput = function (e) { it.boldText = e.target.value; helpers.notifyChange(); };
          card.querySelector('.i-title').oninput = function (e) { it.titleText = e.target.value; helpers.notifyChange(); };
          card.querySelector('.i-rimg').oninput = function (e) { it.rkImg = e.target.value; helpers.notifyChange(); };
          card.querySelector('.i-yimg').oninput = function (e) { it.yhImg = e.target.value; helpers.notifyChange(); };
          card.querySelector('.i-del').onclick = function () {
            if (d.items.length > 1) d.items.splice(idx, 1);
            else d.items[0] = { code: '', rkImg: '', yhImg: '', boldText: '', titleText: '' };
            renderItems();
            helpers.notifyChange();
          };
          listEl.appendChild(card);
        });
      }
      renderItems();

      container.querySelector('.rg-hd').oninput = function (e) { d.heading = e.target.value; helpers.notifyChange(); };
      container.querySelector('.rg-nt').oninput = function (e) { d.noteText = e.target.value; helpers.notifyChange(); };
      container.querySelector('.rg-add').onclick = function () {
        d.items.push({ code: '', rkImg: '', yhImg: '', boldText: '', titleText: '' });
        renderItems();
        helpers.notifyChange();
      };

      function bindColor(cs, ts, fn) {
        var c = container.querySelector(cs), t = container.querySelector(ts);
        c.oninput = function () { t.value = c.value; fn(c.value); helpers.notifyChange(); };
        t.oninput = function () { if (/^#[0-9a-fA-F]{6}$/.test(t.value.trim())) c.value = t.value.trim(); fn(t.value.trim()); helpers.notifyChange(); };
      }
      bindColor('.rg-rbc-c', '.rg-rbc', function (v) { d.style.rkBorderColor = v; });
      bindColor('.rg-ybc-c', '.rg-ybc', function (v) { d.style.yhBorderColor = v; });
      bindColor('.rg-bg-c', '.rg-bg', function (v) { d.style.bgColor = v; });
    },
    renderOutput: function (d, target, ctx) {
      var u = ctx.utils;
      var st = d.style || {};
      var valid = (d.items || []).filter(function (it) {
        return (it.code && it.code.trim()) || (it.rkImg && it.rkImg.trim()) || (it.yhImg && it.yhImg.trim());
      });
      if (!valid.length) return '';

      if (target === 'Y:共有') {
        var lines = [];
        if (d.heading) lines.push('●' + d.heading);
        valid.forEach(function (it) {
          var t = [it.boldText, it.titleText].filter(Boolean).join(' ');
          if (t) lines.push('・' + t);
        });
        return lines.join('\n');
      }

      var isRk = target.startsWith('rk_');
      var isSp = target === 'Y:SP';
      var bg = u.sanitizeColor(st.bgColor, '#ffffff');
      var rowsHtml = [];

      for (var i = 0; i < valid.length; i += 2) {
        var cells = [valid[i], valid[i + 1]].map(function (it) {
          if (!it) return '    <td width="50%" align="center">&nbsp;</td>';
          var url = u.buildProductUrl(isRk ? 'rk' : 'yh', it.code, '', ctx.settings);
          var imgRaw = isRk ? it.rkImg : (it.yhImg || (it.rkImg ? it.rkImg.split('?')[0].split('#')[0].split('/').pop() : ''));
          var imgUrl = u.buildImageUrl(isRk ? 'rk' : 'yh', imgRaw, ctx.settings);

          if (isRk) {
            var cap = '';
            if (it.boldText || it.titleText) {
              var cText = (it.boldText ? '<b>' + u.escHtml(it.boldText) + '</b>' : '') +
                (it.boldText && it.titleText ? '<br>' : '') +
                (it.titleText ? u.escHtml(it.titleText) : '');
              cap = '\n        <tr>\n          <td align="left"><font size="2">' + cText + '</font></td>\n        </tr>';
            }
            var imgTag = imgUrl ? '<img src="' + u.escHtml(imgUrl) + '" width="100%" border="0">' : u.escHtml(it.titleText || it.code || '商品ページ');
            return (
              '    <td width="50%" valign="top" bgcolor="' + bg + '">\n' +
              '      <table border="0" cellpadding="0" cellspacing="0" width="100%">\n' +
              '        <tr>\n' +
              '          <td align="center"><a href="' + url + '" target="_blank">' + imgTag + '</a></td>\n' +
              '        </tr>' + cap + '\n' +
              '      </table>\n' +
              '    </td>'
            );
          } else {
            var yImgTag = imgUrl ? '<img src="' + u.escHtml(imgUrl) + '" width="' + (st.yhImgWidth || 85) + '%" hspace="6" vspace="8" border="0">' : u.escHtml(it.titleText || it.code || '商品ページ');
            var yCap = (it.boldText || it.titleText)
              ? '<br>' + (it.boldText ? '<b>' + u.escHtml(it.boldText) + '</b><br>' : '') + u.escHtml(it.titleText || '')
              : '';
            return '    <td width="50%" align="center" valign="top" bgcolor="' + bg + '"><a href="' + url + '" target="_blank">' + yImgTag + '</a>' + yCap + '</td>';
          }
        });
        rowsHtml.push('  <tr>\n' + cells.join('\n') + '\n  </tr>');
      }

      if (isRk) {
        var hd = target === 'rk_pc2' && d.heading ? u.escHtml(d.heading) + '<br>\n\n' : '';
        var nt = d.noteText ? '<font size="2">' + u.escHtml(d.noteText) + '</font>\n' : '';
        return (
          hd + nt +
          '<table border="' + u.clampInt(st.rkBorder, 0, 4, 1) + '" bordercolor="' + u.sanitizeColor(st.rkBorderColor, '#cccccc') + '" cellpadding="' + u.clampInt(st.rkPadding, 2, 16, 6) + '" cellspacing="0" width="100%" bgcolor="' + bg + '">\n' +
          rowsHtml.join('\n') + '\n' +
          '</table>'
        );
      }

      var yHd = d.heading
        ? (isSp ? '<b>' + u.escHtml(d.heading) + '</b><br>\n' : '<font size="3"><b>' + u.escHtml(d.heading) + '</b></font><br>\n')
        : '';
      var yNt = d.noteText ? u.escHtml(d.noteText) + '\n' : '';
      return (
        yHd + yNt +
        '<table border="' + u.clampInt(st.yhBorder, 0, 4, 2) + '" bordercolor="' + u.sanitizeColor(st.yhBorderColor, '#000000') + '" cellspacing="0" width="' + (isSp ? '95%' : '100%') + '"' + (isSp ? ' align="center"' : '') + ' bgcolor="' + bg + '">\n' +
        rowsHtml.join('\n') + '\n' +
        '</table>'
      );
    }
  });
})(window.ECBuilder);

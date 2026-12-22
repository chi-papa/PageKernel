/* Plugin: #概要 (キャッチ・概要・製品の特長・寸法) */
(function (app) {
  app.registerPlugin({
    id: 'summary',
    tag: '#概要',
    name: '概要・特長',
    icon: '📝',
    description: 'キャッチコピー・特長・寸法。Yahoo!ではHTML不可の共有テキストへ自動整形します。',
    defaultTargets: {
      rk: ['rk_pc1', 'rk_sp'],
      yh: ['Y:共有']
    },
    createDefaultData: function () {
      return {
        catchCopy: '',
        leadText: '',
        featureTitle: '製品の特長',
        features: [
          { title: '', desc: '' }
        ],
        specLine: '',
        addBottomHr: true
      };
    },
    renderEditor: function (block, container, helpers) {
      var u = app.utils;
      var d = block.data;

      container.innerHTML =
        '<div class="fg"><label>キャッチコピー（大見出し）</label>' +
        '<input type="text" class="f-catch" value="' + u.escHtml(d.catchCopy) + '" placeholder="例: もうスズメバチに怯えない！！"></div>' +
        '<div class="fg"><label>リード文・商品概要（改行反映）</label>' +
        '<textarea rows="3" class="f-lead" placeholder="商品の概要や安心ポイントを入力">' + u.escHtml(d.leadText) + '</textarea></div>' +
        '<div class="fg"><label>特長セクション見出し</label>' +
        '<input type="text" class="f-ftitle" value="' + u.escHtml(d.featureTitle) + '" placeholder="例: 製品の特長"></div>' +
        '<div class="fg"><label>特長リスト（項目名：説明文）</label><div class="f-list"></div>' +
        '<button type="button" class="btn btn-sm f-add-feat" style="margin-top:4px">＋ 特長を追加</button></div>' +
        '<div class="fg"><label>寸法・基本スペック1行（任意）</label>' +
        '<input type="text" class="f-spec" value="' + u.escHtml(d.specLine) + '" placeholder="例: 幅117mm×高さ150mm×奥行115mm"></div>' +
        '<label style="font-size:12px;display:inline-flex;align-items:center;gap:5px;cursor:pointer">' +
        '<input type="checkbox" class="f-hr"' + (d.addBottomHr ? ' checked' : '') + '> 楽天出力でキャッチと特長の間に区切り線（&lt;hr&gt;）を入れる' +
        '</label>';

      var hrChk = container.querySelector('.f-hr');

      var listEl = container.querySelector('.f-list');
      function renderFeats() {
        listEl.innerHTML = '';
        (d.features || []).forEach(function (ft, idx) {
          var row = document.createElement('div');
          row.className = 'sub-card';
          row.innerHTML =
            '<div class="sub-row">' +
            '<input type="text" class="ft-t" value="' + u.escHtml(ft.title) + '" placeholder="項目名（例: 誘引）" style="width:120px">' +
            '<input type="text" class="ft-d" value="' + u.escHtml(ft.desc) + '" placeholder="説明文（例: ハチの好む香りで強力に誘引します。）" style="flex:1">' +
            '<button type="button" class="btn btn-sm btn-danger ft-del">×</button>' +
            '</div>';
          row.querySelector('.ft-t').oninput = function (e) {
            d.features[idx].title = e.target.value;
            helpers.notifyChange();
          };
          row.querySelector('.ft-d').oninput = function (e) {
            d.features[idx].desc = e.target.value;
            helpers.notifyChange();
          };
          row.querySelector('.ft-del').onclick = function () {
            if (d.features.length > 1) {
              d.features.splice(idx, 1);
            } else {
              d.features[0] = { title: '', desc: '' };
            }
            renderFeats();
            helpers.notifyChange();
          };
          listEl.appendChild(row);
        });
      }
      renderFeats();

      container.querySelector('.f-catch').oninput = function (e) { d.catchCopy = e.target.value; helpers.notifyChange(); };
      container.querySelector('.f-lead').oninput = function (e) { d.leadText = e.target.value; helpers.notifyChange(); };
      container.querySelector('.f-ftitle').oninput = function (e) { d.featureTitle = e.target.value; helpers.notifyChange(); };
      container.querySelector('.f-spec').oninput = function (e) { d.specLine = e.target.value; helpers.notifyChange(); };
      hrChk.onchange = function (e) { d.addBottomHr = e.target.checked; helpers.notifyChange(); };
      container.querySelector('.f-add-feat').onclick = function () {
        d.features.push({ title: '', desc: '' });
        renderFeats();
        helpers.notifyChange();
      };
    },
    renderOutput: function (d, target, ctx) {
      var u = ctx.utils;
      var validFeats = (d.features || []).filter(function (f) {
        return (f.title && f.title.trim()) || (f.desc && f.desc.trim());
      });

      // Yahoo! PC・SP共有（完全プレーンテキスト）
      if (target === 'Y:共有') {
        var blocks = [];
        if (d.catchCopy && d.catchCopy.trim()) {
          var head = '●' + d.catchCopy.trim();
          if (d.leadText && d.leadText.trim()) {
            blocks.push(head + '\n\n' + d.leadText.trim());
          } else {
            blocks.push(head);
          }
        } else if (d.leadText && d.leadText.trim()) {
          blocks.push(d.leadText.trim());
        }

        if (validFeats.length > 0) {
          var fLines = [];
          if (d.featureTitle && d.featureTitle.trim()) {
            fLines.push('●' + d.featureTitle.trim());
            fLines.push('');
          }
          validFeats.forEach(function (f) {
            var t = (f.title || '').trim();
            var ds = (f.desc || '').trim();
            if (t && ds) fLines.push('・' + t + '：' + ds);
            else if (t) fLines.push('・' + t);
            else fLines.push('・' + ds);
          });
          blocks.push(fLines.join('\n'));
        }

        if (d.specLine && d.specLine.trim()) {
          var sp = d.specLine.trim();
          blocks.push(sp.startsWith('●') ? sp : '●寸法：' + sp.replace(/^寸法[：:]\s*/, ''));
        }
        return blocks.join('\n\n');
      }

      // Yahoo! SP（font禁止）
      if (target === 'Y:SP') {
        var spParts = [];
        if (d.catchCopy && d.catchCopy.trim()) {
          spParts.push('<b>' + u.escHtml(d.catchCopy.trim()) + '</b><br><br>');
        }
        if (d.leadText && d.leadText.trim()) {
          spParts.push(u.nl2brEsc(d.leadText.trim(), true) + '<br><br>');
        }
        if (validFeats.length > 0) {
          if (d.featureTitle && d.featureTitle.trim()) {
            spParts.push('<b>【' + u.escHtml(d.featureTitle.trim()) + '】</b><br>');
          }
          validFeats.forEach(function (f) {
            var t = (f.title || '').trim();
            var ds = (f.desc || '').trim();
            if (t && ds) spParts.push('<b>・' + u.escHtml(t) + '</b>：' + u.escHtml(ds) + '<br>');
            else spParts.push('・' + u.escHtml(t || ds) + '<br>');
          });
        }
        if (d.specLine && d.specLine.trim()) {
          spParts.push('<b>・寸法</b>：' + u.escHtml(d.specLine.trim()) + '<br>');
        }
        return spParts.join('\n');
      }

      // 楽天（PC1 / SP）および Yahoo! PC系
      var html = [];
      if ((d.catchCopy && d.catchCopy.trim()) || (d.leadText && d.leadText.trim())) {
        var p1 = '<p>';
        if (d.catchCopy && d.catchCopy.trim()) {
          p1 += '<font size="3"><b>' + u.escHtml(d.catchCopy.trim()) + '</b></font>';
          if (d.leadText && d.leadText.trim()) p1 += '<br><br>\n';
        }
        if (d.leadText && d.leadText.trim()) {
          p1 += '<font size="2">' + u.nl2brEsc(d.leadText.trim(), true) + '</font>';
        }
        p1 += '</p>\n<br>';
        html.push(p1);
      }

      if (d.addBottomHr && html.length > 0 && (validFeats.length > 0 || (d.specLine && d.specLine.trim()))) {
        html.push('<hr>\n<br>');
      }

      if (validFeats.length > 0 || (d.specLine && d.specLine.trim())) {
        var p2 = '<p>';
        if (d.featureTitle && d.featureTitle.trim()) {
          p2 += '<font size="3"><b>' + u.escHtml(d.featureTitle.trim()) + '</b></font><br><br>\n';
        }
        p2 += '<font size="2">\n';
        validFeats.forEach(function (f) {
          var t = (f.title || '').trim();
          var ds = (f.desc || '').trim();
          if (t && ds) p2 += '<b>・' + u.escHtml(t) + '</b>：' + u.escHtml(ds) + '<br><br>\n';
          else p2 += '・' + u.escHtml(t || ds) + '<br><br>\n';
        });
        if (d.specLine && d.specLine.trim()) {
          p2 += '<b>・寸法</b>：' + u.escHtml(d.specLine.trim()) + '<br>\n';
        }
        p2 += '</font></p>\n<br>';
        html.push(p2);
      }

      return html.join('\n\n');
    }
  });
})(window.ECBuilder);

/* Compiler: Compiles builder blocks into Rakuten (3 boxes) & Yahoo! (7 boxes) */
(function (global) {
  const ECBuilder = (global.ECBuilder = global.ECBuilder || {});

  ECBuilder.BOX_DEFS = {
    rk: [
      { id: 'rk_pc1', label: 'PC商品説明文1', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false },
      { id: 'rk_sp', label: 'SP用商品説明文', rule: 'HTML可', badgeClass: 'rule-ok', isSp: true, isPlain: false },
      { id: 'rk_pc2', label: 'PC商品説明文2（関連等）', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false }
    ],
    yh: [
      { id: 'Y:一言', label: 'PC一言コメント', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false },
      { id: 'Y:共有', label: 'PC・SP共有', rule: 'HTML不可（テキストのみ）', badgeClass: 'rule-nohtml', isSp: false, isPlain: true },
      { id: 'Y:PCメイン', label: 'PC説明文', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false },
      { id: 'Y:OP1', label: 'PCフリー1', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false },
      { id: 'Y:OP2', label: 'PCフリー2', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false },
      { id: 'Y:OP3', label: 'PCフリー3', rule: 'HTML可', badgeClass: 'rule-ok', isSp: false, isPlain: false },
      { id: 'Y:SP', label: 'SP用説明文', rule: 'HTML可・font禁止', badgeClass: 'rule-nofont', isSp: true, isPlain: false }
    ]
  };

  function buildCommentMarker(block, plugin) {
    var yhTargets = (block.targets && block.targets.yh) || [];
    var dest = yhTargets.length > 0 ? yhTargets.join('+') : 'Y:なし';
    // Y:共有+Y:SP -> Y:共有+SP のように2つ目以降の Y: を省略して見やすくする
    var compactDest = dest
      .split('+')
      .map(function (t, idx) {
        return idx === 0 ? t : t.replace(/^Y:/, '');
      })
      .join('+');
    var partTag = plugin && plugin.tag ? ' ' + plugin.tag : '';
    return '<!-- @' + compactDest + partTag + ' -->';
  }

  function compileAll(state, settings, plugins) {
    var u = ECBuilder.utils;
    var out = {
      rk_pc1: [],
      rk_sp: [],
      rk_pc2: [],
      'Y:一言': [],
      'Y:共有': [],
      'Y:PCメイン': [],
      'Y:OP1': [],
      'Y:OP2': [],
      'Y:OP3': [],
      'Y:SP': []
    };

    var ctx = {
      settings: settings,
      meta: state.meta || {},
      utils: u
    };

    // 1. 送料定型文（Yahoo! PC一言コメント & Yahoo! PC・SP共有の先頭）
    var shippingText = (state.meta && state.meta.shippingText ? state.meta.shippingText : '').trim();
    if (shippingText) {
      out['Y:一言'].push('<font size="+1"><b>' + u.escHtml(shippingText) + '</b></font>\n<br>');
      out['Y:共有'].push(shippingText);
    }

    // 2. 各ブロックをプラグインでレンダリングして振り分け
    var includeComments = state.meta && state.meta.includeComments !== false;
    (state.blocks || []).forEach(function (block) {
      var plugin = plugins[block.type];
      if (!plugin) return;

      var rkTargets = (block.targets && block.targets.rk) || [];
      var yhTargets = (block.targets && block.targets.yh) || [];
      var marker = buildCommentMarker(block, plugin);

      rkTargets.forEach(function (tid) {
        var html = plugin.renderOutput(block.data, tid, ctx);
        if (html && html.trim()) {
          var chunk = includeComments && tid === 'rk_pc1' ? marker + '\n' + html.trim() : html.trim();
          if (out[tid]) out[tid].push(chunk);
        }
      });

      yhTargets.forEach(function (tid) {
        var html = plugin.renderOutput(block.data, tid, ctx);
        if (html && html.trim()) {
          var finalChunk = html.trim();
          if (tid === 'Y:SP') {
            finalChunk = u.enforceYahooSpSafe(finalChunk);
          } else if (tid === 'Y:共有') {
            // HTML不可ガード：万一タグが含まれていても除去
            if (/<[a-z][\s\S]*>/i.test(finalChunk)) {
              finalChunk = u.htmlToPlainText(finalChunk);
            }
          }
          if (out[tid]) out[tid].push(finalChunk);
        }
      });
    });

    // 3. Yahoo!共有末尾のSP誘導定型文
    var spNotice = (state.meta && state.meta.spNoticeText ? state.meta.spNoticeText : '').trim();
    if (spNotice && out['Y:共有'].length > 0) {
      out['Y:共有'].push(spNotice);
    }

    // 結合して文字列化
    var result = {};
    Object.keys(out).forEach(function (k) {
      if (k === 'Y:共有') {
        result[k] = out[k].join('\n\n').trim();
      } else {
        result[k] = out[k].join('\n\n').trim();
      }
    });
    return result;
  }

  ECBuilder.compiler = {
    buildCommentMarker: buildCommentMarker,
    compileAll: compileAll
  };
})(window);

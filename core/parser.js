/* Parser: Converts Rakuten HTML with <!-- @Y:... #... --> comments into Yahoo! boxes */
(function (global) {
  const ECBuilder = (global.ECBuilder = global.ECBuilder || {});

  function normalizeTargetToken(tok) {
    var t = String(tok || '').trim();
    if (!t) return null;
    if (t === 'Y:なし' || t === 'なし') return 'Y:なし';
    if (!t.startsWith('Y:')) t = 'Y:' + t;
    var valid = ['Y:一言', 'Y:共有', 'Y:PCメイン', 'Y:OP1', 'Y:OP2', 'Y:OP3', 'Y:SP'];
    return valid.indexOf(t) >= 0 ? t : null;
  }

  function parseBulkTableFromRkHtml(html, settings) {
    var u = ECBuilder.utils;
    var parser = new DOMParser();
    var doc = parser.parseFromString('<div>' + html + '</div>', 'text/html');
    var links = doc.querySelectorAll('a[href]');
    var rows = [];
    var detectedCode = '';
    var detectedInNum = '';
    var detectedInUnit = '';

    links.forEach(function (a) {
      var tr = a.closest('tr');
      if (!tr) return;
      var href = a.getAttribute('href') || '';
      var fullCode = u.cleanCode(href);
      var firstTd = tr.querySelector('td');
      var labelText = firstTd ? firstTd.textContent.replace(/\s+/g, ' ').trim() : '';
      var hasOtoku = tr.textContent.indexOf('おとく') >= 0;

      // 配送表示の抽出（例: （送料別） （ネコポス） など）
      var note = '';
      var noteMatch = labelText.match(/（[^）]+）|\([^)]+\)/);
      if (noteMatch) {
        note = noteMatch[0];
        labelText = labelText.replace(noteMatch[0], '').trim();
      }

      // 入り数 × 数量単位 の分解
      var qty = '';
      var unit = '';
      if (labelText.indexOf('×') >= 0) {
        var parts = labelText.split('×');
        var leftPart = parts[0].trim();
        var rightPart = parts[1].trim();
        var lm = leftPart.match(/^([0-9０-９]+)\s*(.*)$/);
        if (lm && !detectedInNum) {
          detectedInNum = u.hwNum(lm[1]);
          detectedInUnit = lm[2].trim();
        }
        var rm = rightPart.match(/^([0-9０-９]+)\s*(.*)$/);
        if (rm) {
          qty = u.hwNum(rm[1]);
          unit = rm[2].trim();
        }
      } else {
        var sm = labelText.match(/^([0-9０-９]+)\s*(.*)$/);
        if (sm) {
          qty = u.hwNum(sm[1]);
          unit = sm[2].trim();
        }
      }

      // 枝番判定
      var suffixMode = 'custom';
      var suffixCustom = '';
      var overrideFullCode = '';
      if (!detectedCode && fullCode) {
        detectedCode = fullCode.replace(/-(?:m|\d+)$/i, '');
      }
      if (detectedCode && fullCode.indexOf(detectedCode) === 0) {
        var tail = fullCode.slice(detectedCode.length);
        if (tail === '') suffixMode = 'none';
        else if (tail === '-m') suffixMode = '-m';
        else if (tail === '-1') suffixMode = '-1';
        else if (tail === '-' + qty) suffixMode = 'auto';
        else {
          suffixMode = 'custom';
          suffixCustom = tail;
        }
      } else if (fullCode) {
        // 基準商品コードと異なる別コードの行はフルコード上書きで安全に出力
        overrideFullCode = fullCode;
      }

      if (qty) {
        rows.push({
          qty: qty,
          unit: unit || '箱',
          suffixMode: suffixMode,
          suffixCustom: suffixCustom,
          noteMode: note ? 'custom' : '',
          noteCustom: note,
          otoku: hasOtoku,
          overrideFullCode: overrideFullCode
        });
      }
    });

    if (!rows.length) return null;

    var bulkPlugin = ECBuilder.plugins['bulk-table'];
    if (!bulkPlugin) return null;
    var data = bulkPlugin.createDefaultData();
    data.code = detectedCode;
    data.inNum = detectedInNum;
    data.inUnit = detectedInUnit || '個入';
    data.rows = rows;
    return data;
  }

  function parseStepsFromRkHtml(html, settings, altFallback) {
    var u = ECBuilder.utils;
    var altMatch = html.match(/<!--\s*@ALT:([\s\S]*?)-->/i);
    var altText = altMatch ? altMatch[1].trim() : altFallback || '';

    // <!-- @IMG:xxx --> の位置関係を維持したままテキスト化（途中の手順に画像がなくてもズレない）
    var marked = String(html || '').replace(/<!--\s*@IMG:([\s\S]*?)-->/gi, function (_, fname) {
      return '\n__EC_IMG_TOKEN__' + fname.trim() + '\n';
    });

    var plain = u.htmlToPlainText(marked);
    var lines = plain.split('\n').filter(Boolean);
    var title = '使用方法';
    var steps = [];
    var subTitle = '';
    var subNotes = [];
    var inSub = false;
    var pendingImg = '';
    var seenHeading = false;

    lines.forEach(function (line) {
      if (line.indexOf('__EC_IMG_TOKEN__') === 0) {
        pendingImg = line.slice('__EC_IMG_TOKEN__'.length).trim();
        return;
      }
      if (!seenHeading && steps.length === 0 && !/^[0-9０-９]+[\.．]/.test(line) && !/^【.+】$/.test(line)) {
        title = line.replace(/^●/, '').trim();
        seenHeading = true;
        return;
      }
      if (/^【.+】$/.test(line)) {
        inSub = true;
        subTitle = line;
        return;
      }
      if (inSub) {
        subNotes.push(line);
        return;
      }
      var stepMatch = line.match(/^([0-9０-９]+)[\.．]\s*(.+)$/);
      if (stepMatch) {
        steps.push({
          text: stepMatch[2].trim(),
          img: pendingImg,
          alt: ''
        });
        pendingImg = '';
      } else if (steps.length > 0) {
        steps[steps.length - 1].text += '\n' + line;
      }
    });

    var stepsPlugin = ECBuilder.plugins['steps'];
    if (!stepsPlugin) return null;
    var data = stepsPlugin.createDefaultData();
    data.title = title;
    data.altCommon = altText;
    data.steps = steps.length ? steps : [{ text: plain.replace(/__EC_IMG_TOKEN__[^\n]*/g, '').trim(), img: pendingImg, alt: '' }];
    data.subTitle = subTitle;
    data.subNotes = subNotes.join('\n');
    return data;
  }

  function parseRelatedGridFromRkHtml(html) {
    var u = ECBuilder.utils;
    var parser = new DOMParser();
    var doc = parser.parseFromString('<div>' + html + '</div>', 'text/html');
    var links = doc.querySelectorAll('a[href]');
    var items = [];

    links.forEach(function (a) {
      var href = a.getAttribute('href') || '';
      var code = u.cleanCode(href);
      var imgEl = a.querySelector('img');
      var imgSrc = imgEl ? (imgEl.getAttribute('src') || '') : '';
      var fname = imgSrc ? imgSrc.split('?')[0].split('#')[0].split('/').pop() : '';

      var boldText = '';
      var titleText = '';
      var innerTbl = a.closest('table');
      if (innerTbl) {
        var bEl = innerTbl.querySelector('b');
        if (bEl) boldText = bEl.textContent.trim();
        var fullTxt = innerTbl.textContent.replace(/\s+/g, ' ').trim();
        if (boldText && fullTxt.indexOf(boldText) === 0) {
          titleText = fullTxt.slice(boldText.length).trim();
        } else if (!boldText) {
          titleText = fullTxt;
        }
      }

      if (code || fname) {
        items.push({
          code: code || href,
          rkImg: imgSrc,
          yhImg: fname,
          boldText: boldText,
          titleText: titleText
        });
      }
    });

    if (!items.length) return null;
    var plugin = ECBuilder.plugins['related-grid'];
    if (!plugin) return null;
    var data = plugin.createDefaultData();
    data.items = items;
    return data;
  }

  function convertRkHtmlToYahoo(rawHtml, meta, settings) {
    var u = ECBuilder.utils;
    var out = {
      'Y:一言': [],
      'Y:共有': [],
      'Y:PCメイン': [],
      'Y:OP1': [],
      'Y:OP2': [],
      'Y:OP3': [],
      'Y:SP': []
    };

    var shippingText = (meta && meta.shippingText ? meta.shippingText : '').trim();
    if (shippingText) {
      out['Y:一言'].push('<font size="+1"><b>' + u.escHtml(shippingText) + '</b></font>\n<br>');
      out['Y:共有'].push(shippingText);
    }

    var ctx = { settings: settings, meta: meta || {}, utils: u };

    // 送り先マーカー <!-- @Y:... #... --> のみにマッチ（@IMG: や @ALT: はブロック内に保持する）
    var markerRe = /<!--\s*@(Y:[^\s#]+)(?:\s+(#[^\s]+?))?\s*-->/g;
    var segments = [];
    var lastIndex = 0;
    var currentMeta = null;
    var match;

    while ((match = markerRe.exec(rawHtml)) !== null) {
      if (currentMeta) {
        segments.push({
          destRaw: currentMeta.destRaw,
          partTag: currentMeta.partTag,
          content: rawHtml.slice(lastIndex, match.index).trim()
        });
      } else {
        var leading = rawHtml.slice(0, match.index).trim();
        if (leading) {
          segments.push({
            destRaw: 'Y:共有',
            partTag: '#概要',
            content: leading
          });
        }
      }
      currentMeta = { destRaw: match[1], partTag: match[2] || '#自由文' };
      lastIndex = markerRe.lastIndex;
    }

    if (currentMeta) {
      segments.push({
        destRaw: currentMeta.destRaw,
        partTag: currentMeta.partTag,
        content: rawHtml.slice(lastIndex).trim()
      });
    } else if (rawHtml.trim()) {
      segments.push({
        destRaw: 'Y:共有',
        partTag: '#概要',
        content: rawHtml.trim()
      });
    }

    var log = [];

    segments.forEach(function (seg) {
      if (!seg.content) return;
      var tokens = seg.destRaw
        .split('+')
        .map(normalizeTargetToken)
        .filter(Boolean);

      if (tokens.indexOf('Y:なし') >= 0 || tokens.length === 0) {
        log.push('スキップ: @' + seg.destRaw + ' ' + seg.partTag);
        return;
      }

      log.push('変換: @' + seg.destRaw + ' ' + seg.partTag + ' → ' + tokens.join(', '));

      tokens.forEach(function (tid) {
        var converted = '';

        if (seg.partTag === '#まとめ買い' || (seg.content.indexOf('購入はこちら') >= 0 && seg.content.indexOf('<table') >= 0)) {
          var bulkData = parseBulkTableFromRkHtml(seg.content, settings);
          if (bulkData && ECBuilder.plugins['bulk-table']) {
            converted = ECBuilder.plugins['bulk-table'].renderOutput(bulkData, tid, ctx);
          }
        } else if (seg.partTag === '#手順') {
          var stepsData = parseStepsFromRkHtml(seg.content, settings, meta && meta.altKeyword);
          if (stepsData && ECBuilder.plugins['steps']) {
            converted = ECBuilder.plugins['steps'].renderOutput(stepsData, tid, ctx);
          }
        } else if (seg.partTag === '#関連商品') {
          var relData = parseRelatedGridFromRkHtml(seg.content);
          if (relData && ECBuilder.plugins['related-grid']) {
            converted = ECBuilder.plugins['related-grid'].renderOutput(relData, tid, ctx);
          }
        } else if (tid === 'Y:共有') {
          converted = u.htmlToPlainText(seg.content);
        } else {
          converted = seg.content
            .replace(/https?:\/\/item\.rakuten\.co\.jp\/[^"'\s<>]+/gi, function (mUrl) {
              return u.convertRkUrlToYh(mUrl, settings);
            })
            .replace(/https?:\/\/image\.rakuten\.co\.jp\/[^"'\s<>]+/gi, function (mImg) {
              return u.convertRkImgToYh(mImg, settings);
            });
          if (tid === 'Y:SP') {
            converted = u.enforceYahooSpSafe(converted);
          }
        }

        if (converted && converted.trim()) {
          out[tid].push(converted.trim());
        }
      });
    });

    var spNotice = (meta && meta.spNoticeText ? meta.spNoticeText : '').trim();
    if (spNotice && out['Y:共有'].length > 0) {
      out['Y:共有'].push(spNotice);
    }

    var result = {};
    Object.keys(out).forEach(function (k) {
      result[k] = out[k].join('\n\n').trim();
    });
    return { outputs: result, log: log };
  }

  ECBuilder.parser = {
    convertRkHtmlToYahoo: convertRkHtmlToYahoo
  };
})(window);

/* URL / Text / HTML safety helpers */
(function (global) {
  const ECBuilder = (global.ECBuilder = global.ECBuilder || {});

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function cmtEsc(v) {
    return String(v == null ? '' : v).replace(/--/g, '－');
  }

  function hwNum(v) {
    return String(v == null ? '' : v)
      .trim()
      .replace(/[０-９]/g, function (c) {
        return String.fromCharCode(c.charCodeAt(0) - 65248);
      });
  }

  function hwCode(v) {
    return String(v == null ? '' : v)
      .trim()
      .replace(/[！-～]/g, function (c) {
        return String.fromCharCode(c.charCodeAt(0) - 65248);
      });
  }

  function cleanCode(v) {
    var s = hwCode(v).replace(/\s+/g, '');
    if (/^https?:\/\//i.test(s)) {
      s = s.replace(/[?#].*$/, '').replace(/\/+$/, '');
      s = s.split('/').pop() || '';
    }
    return s.replace(/\.html?$/i, '').replace(/^\/+|\/+$/g, '');
  }

  function singleUnit(u) {
    var s = String(u || '');
    return s.length > 3 && s.endsWith('セット') ? s.slice(0, -3) : s;
  }

  function ensureTrailingSlash(url) {
    var s = String(url || '').trim();
    if (!s) return '';
    return s.endsWith('/') ? s : s + '/';
  }

  function sanitizeColor(color, fallback) {
    var s = String(color || '').trim();
    if (/^#[0-9a-fA-F]{3,6}$/.test(s)) return s;
    return fallback || '#ffffff';
  }

  function clampInt(val, min, max, fallback) {
    var n = parseInt(val, 10);
    if (isNaN(n)) return fallback;
    return Math.max(min, Math.min(max, n));
  }

  function buildProductUrl(mall, rawCode, suffix, settings) {
    var input = String(rawCode || '').trim();
    if (/^https?:\/\//i.test(input) && !suffix) {
      return input;
    }
    var cd = cleanCode(input);
    if (!cd) return '#';
    var suf = String(suffix || '');
    if (mall === 'rk') {
      var rkBase = ensureTrailingSlash(settings.rkShopBase || 'https://item.rakuten.co.jp/your-shop/');
      return rkBase + encodeURIComponent(cd + suf) + '/';
    } else {
      var yhBase = ensureTrailingSlash(settings.yhShopBase || 'https://store.shopping.yahoo.co.jp/your-shop/');
      return yhBase + encodeURIComponent(cd + suf) + '.html';
    }
  }

  function buildImageUrl(mall, rawInput, settings) {
    var s = String(rawInput || '').trim();
    if (!s) return '';
    if (/^https?:\/\//i.test(s)) return s;
    var base =
      mall === 'rk'
        ? ensureTrailingSlash(settings.rkImgBase || 'https://image.rakuten.co.jp/your-shop/cabinet/')
        : ensureTrailingSlash(settings.yhImgBase || 'https://shopping.c.yimg.jp/lib/your-shop/');
    return base + s.replace(/^\/+/, '');
  }

  function convertRkUrlToYh(url, settings) {
    var s = String(url || '').trim();
    if (!s) return '';
    if (/item\.rakuten\.co\.jp/i.test(s)) {
      var cd = cleanCode(s);
      if (cd) return buildProductUrl('yh', cd, '', settings);
    }
    return s;
  }

  function convertRkImgToYh(url, settings) {
    var s = String(url || '').trim();
    if (!s) return '';
    if (/image\.rakuten\.co\.jp/i.test(s)) {
      var fname = s.split('?')[0].split('/').pop() || '';
      if (fname) return buildImageUrl('yh', fname, settings);
    }
    return s;
  }

  // Yahoo! SP用安全ガード：<font> タグと style 属性を除去
  function enforceYahooSpSafe(html) {
    return String(html || '')
      .replace(/<\/?font\b[^>]*>/gi, '')
      .replace(/\sstyle\s*=\s*("[^"]*"|'[^']*')/gi, '');
  }

  // Yahoo! PC/SP共有（HTML不可）向けプレーンテキスト変換
  function htmlToPlainText(html) {
    var s = String(html || '');
    // コメント除去
    s = s.replace(/<!--[\s\S]*?-->/g, '');
    // 見出しっぽい <font size="3|+1|+2"><b>...</b></font> および <b><font ...>...</font></b> に ● を付与
    var headingCb = function (_, inner) {
      var txt = inner.replace(/<[^>]+>/g, '').trim();
      if (!txt) return '';
      return txt.startsWith('●') || txt.startsWith('【') ? '\n' + txt + '\n' : '\n●' + txt + '\n';
    };
    s = s.replace(/<font[^>]*size=["']?(?:3|\+1|\+2)["']?[^>]*>\s*<b>([\s\S]*?)<\/b>\s*<\/font>/gi, headingCb);
    s = s.replace(/<b>\s*<font[^>]*size=["']?(?:3|\+1|\+2)["']?[^>]*>([\s\S]*?)<\/font>\s*<\/b>/gi, headingCb);
    // 改行タグ・ブロックタグを改行に
    s = s.replace(/<hr\s*\/?>/gi, '\n');
    s = s.replace(/<br\s*\/?>/gi, '\n');
    s = s.replace(/<\/(p|div|tr|li|h[1-6])>/gi, '\n');
    // 残りタグを全除去
    s = s.replace(/<[^>]+>/g, '');
    // HTMLエンティティ復元
    s = s
      .replace(/&nbsp;|&ensp;/gi, ' ')
      .replace(/&emsp;|&#12288;/gi, '　')
      .replace(/&times;/gi, '×')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&quot;/gi, '"')
      .replace(/&#9654;/gi, '▶');
    // 各行の前後空白と連続空行を整理
    var lines = s.split('\n').map(function (l) {
      return l.replace(/^\s+|\s+$/g, '');
    });
    var cleaned = lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return cleaned;
  }

  // 改行を <br> に変換しつつテキストを安全エスケープ（<b> のみ簡易許可オプション）
  function nl2brEsc(text, allowBasicBold) {
    var s = escHtml(text || '');
    if (allowBasicBold) {
      s = s.replace(/&lt;b&gt;([\s\S]*?)&lt;\/b&gt;/gi, '<b>$1</b>');
    }
    return s.replace(/\r?\n/g, '<br>\n');
  }

  ECBuilder.utils = {
    escHtml: escHtml,
    cmtEsc: cmtEsc,
    hwNum: hwNum,
    hwCode: hwCode,
    cleanCode: cleanCode,
    singleUnit: singleUnit,
    ensureTrailingSlash: ensureTrailingSlash,
    sanitizeColor: sanitizeColor,
    clampInt: clampInt,
    buildProductUrl: buildProductUrl,
    buildImageUrl: buildImageUrl,
    convertRkUrlToYh: convertRkUrlToYh,
    convertRkImgToYh: convertRkImgToYh,
    enforceYahooSpSafe: enforceYahooSpSafe,
    htmlToPlainText: htmlToPlainText,
    nl2brEsc: nl2brEsc
  };
})(window);

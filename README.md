# EC Page Builder（楽天・Yahoo!ショッピング 商品ページ制作ツール）

楽天市場（RMS）と Yahoo!ショッピング（ストアクリエイターPro）の商品ページHTMLを、**マイクロカーネル × プラグイン設計**で同時生成・変換するための静的Webツールです。

- **ビルド不要・サーバー不要**：GitHub Pages での公開はもちろん、ZIP解凍して `index.html` をブラウザで直接開いても同じように動作します（ES Modules を使わず `window.ECBuilder.registerPlugin()` 方式を採用）。
- **店舗情報はブラウザ保存**：店舗URL・画像フォルダURL・定型文はリポジトリに直書きせず、ブラウザの `localStorage` に保存します（JSONバックアップ／復元機能付き）。
- **実績HTMLベース＋安全カスタム**：各モールの禁止タグ・CSS制限を壊さない範囲（`width` / `border` / `cellpadding` / `bgcolor` / `bordercolor`）でのみカスタマイズできます。

---

## 目次

1. [GitHub Pages での公開・使い方](#1-github-pages-での公開使い方)
2. [店舗設定とバックアップ（消えない運用）](#2-店舗設定とバックアップ消えない運用)
3. [コメントアウト規約（正本）](#3-コメントアウト規約正本)
4. [モール別・入力欄別 HTMLルール早見表](#4-モール別入力欄別-htmlルール早見表)
5. [商品コード・URL・画像パスの規則](#5-商品コードurl画像パスの規則)
6. [新しいプラグイン（テンプレ）の追加手順](#6-新しいプラグインテンプレの追加手順)
7. [管理画面クラス情報メモ（将来の自動流し込み用）](#7-管理画面クラス情報メモ将来の自動流し込み用)

---

## 0. ファイル構成

GitHub Pages で公開する際は、`ec-page-builder/` の**中身（`index.html` 等）をリポジトリのルート直下に配置**してください。

```text
ec-page-builder/
├── index.html               … ツール本体（画面＋スクリプト読み込み）
├── README.md                … 使い方・コメント規約・プラグイン追加手順の正本
├── css/
│   └── app.css              … 画面デザイン一式
├── core/                    … 土台（マイクロカーネル本体）
│   ├── url-helper.js        … 商品URL・画像URL補完、Yahoo! SPのfont除去・テキスト化
│   ├── compiler.js          … 楽天3箱・Yahoo!7箱への振り分け＆コメント自動付与
│   ├── parser.js            … 楽天HTMLのコメント解析（楽天→Yahoo!変換モード用）
│   └── kernel.js            … プラグイン管理・UI制御・店舗設定の保存／JSONバックアップ
└── plugins/                 … パーツテンプレ（★今後増やしていく場所）
    ├── summary.js           … #概要（キャッチ・特長・寸法）
    ├── bulk-table.js        … #まとめ買い（楽天・Yahoo! PC/SP 3仕様＋配色カスタム）
    ├── steps.js             … #手順（使用方法：PC横並び／SP縦積み）
    ├── free-block.js        … #自由文（注意書き・カレンダー・枠付きボックス）
    └── related-grid.js      … #関連商品（2列グリッド）
```

> **読み込み順の注意**：`index.html` では `core/kernel.js` を `plugins/*.js` より先に読み込んでいます（`ECBuilder.registerPlugin` を先に定義するため）。新しいプラグインを足すときは `plugins/*.js` の並びに `<script>` を追記してください。

---

## 1. GitHub Pages での公開・使い方

1. GitHub で新しいリポジトリ（例：`ec-page-builder`）を作成し、このフォルダ内のファイルをそのままアップロード（Push）します。
2. リポジトリの **Settings → Pages** を開き、Source を **Deploy from a branch**、Branch を `main` / `/ (root)` にして保存します。
3. 数分後に発行されるURLを開けば、そのままツールが使えます。
4. オフラインや限定配布で使いたい場合は、フォルダごとZIPで渡し、受け取った人が `index.html` をダブルクリックするだけで動きます。

---

## 2. 店舗設定とバックアップ（消えない運用）

- 画面右上の **「⚙ 店舗設定」** から以下を登録してください（初回のみ）。
  - 楽天 店舗ベースURL（例：`https://item.rakuten.co.jp/your-shop/`）
  - 楽天 画像ベースURL（例：`https://image.rakuten.co.jp/your-shop/cabinet/.../`）
  - Yahoo! 店舗ベースURL（例：`https://store.shopping.yahoo.co.jp/your-shop/`）
  - Yahoo! 画像ベースURL（例：`https://shopping.c.yimg.jp/lib/your-shop/`）
  - 送料案内定型文・SP誘導定型文
- 設定はブラウザの `localStorage` に自動保存されます。
- ブラウザのキャッシュ全削除やPC移行に備え、設定画面の **「設定をJSON保存」** で手元にバックアップしておくと、**「設定をJSON読込」** から1秒で復元できます。

---

## 3. コメントアウト規約（正本）

楽天のHTML内に **画面には表示されない目印（HTMLコメント）** を埋め込むことで、Yahoo!ショッピングの各入力欄へ正確に自動振り分けできます。

### 基本書式

```html
<!-- @送り先 #パーツ名 -->
```

- 先頭に `@` を付けることで、既存のメモコメント（`<!-- 2個入×1箱 -->` など）と完全に区別します。
- `#パーツ名` は省略可能です（省略時は `#自由文` として処理されます）。

### ① 送り先ワード（`@` で指定 ／ `+` で複数同時指定）

| ワード | Yahoo!の送り先 | 自動変換のふるまい |
| :--- | :--- | :--- |
| `@Y:一言` | PC一言コメント（HTML可） | 送料案内・関連リンクなど |
| `@Y:共有` | PC・SP共有（**HTML不可**） | HTMLタグを全除去し、見出しに `●` を付けてプレーンテキスト化＋送料・SP誘導文付与 |
| `@Y:PCメイン` | PC説明文（HTML可） | 楽天URLをYahoo! URL（`.html`）へ変換して出力 |
| `@Y:OP1` | PCフリースペース1（HTML可） | PC用レイアウトへ変換して出力 |
| `@Y:OP2` | PCフリースペース2（HTML可） | 同上 |
| `@Y:OP3` | PCフリースペース3（HTML可） | 同上 |
| `@Y:SP` | SP用説明文（HTML可） | `<font>` タグを自動除去し、Yahoo! SP仕様へ変換して出力 |
| `@Y:なし` | 出力しない（楽天のみ） | 次の `@` コメントが来るまでYahoo!側からは除外 |

**複数同時指定の例：**
- `<!-- @Y:PCメイン+SP #まとめ買い -->` → Yahoo! PC説明文とSP用説明文の両方へそれぞれのテーブル仕様で出力
- `<!-- @Y:OP1+SP #手順 -->` → Yahoo! PCフリースペース1（横並び）とSP用説明文（縦積み）の両方へ出力

### ② パーツ種別ワード（`#` で指定 ／ `plugins/` と1対1対応）

| ワード | プラグインファイル | 変換ルール |
| :--- | :--- | :--- |
| `#概要` | `plugins/summary.js` | キャッチ・概要・特長・寸法をYahoo!共有の `●` テキストへ変換 |
| `#まとめ買い` | `plugins/bulk-table.js` | 楽天テーブルからYahoo! PC（幅480px〜・赤塗りバッジ）・Yahoo! SP（幅95%個別枠＋`hr`）へ変換 |
| `#手順` | `plugins/steps.js` | Yahoo! PC（黒帯見出し＋左40%画像／右60%文）・Yahoo! SP（幅100%画像縦積み）へ変換 |
| `#自由文` | `plugins/free-block.js` | フタの閉め方・注意書き・カレンダー・任意HTMLなど |
| `#関連商品` | `plugins/related-grid.js` | 2列商品グリッド（URL・画像パスをモール別に変換） |

### ③ 補助ワード（任意・楽天HTML変換モード用）

楽天HTML側には画像がないけれど、Yahoo!側へ変換するときに画像を差し込みたい場合は、手順行の直前などに次のコメントを書いておけます。

```html
<!-- @ALT:業務用スズメバチ捕獲器 カップ型 蜂駆除 -->
<!-- @IMG:hachimamu1.jpg -->
<!-- @IMG:https://example.com/full-url-image.jpg -->
```

- ファイル名のみの場合は設定の Yahoo!画像ベースURL を自動補完します。
- `http://` または `https://` で始まるフルURLの場合はそのまま使用します。

---

## 4. モール別・入力欄別 HTMLルール早見表

ツールは以下の制約を自動ガードします（`style="..."` は一切出力しません）。

| モール・入力欄 | HTML可否 | `<font>` | テーブル幅 | 主な制約・仕様 |
| :--- | :---: | :---: | :--- | :--- |
| 楽天 PC商品説明文1 | 可 | 可 | `100%` | RMS許可タグのみ（`table` / `font` / `b` / `p` / `br` / `hr` / `a`） |
| 楽天 SP用商品説明文 | 可 | 可 | `100%` | PCと共通テーブル仕様・関連商品グリッド可 |
| 楽天 PC商品説明文2 | 可 | 可 | `100%` | 関連商品グリッド等 |
| Yahoo! PC一言コメント | 可 | 可 | — | 送料案内 `<font size="+1"><b>...</b></font><br>` 等 |
| Yahoo! PC・SP共有 | **不可** | **不可** | — | **完全プレーンテキスト**（タグ自動除去） |
| Yahoo! PC説明文 | 可 | 可 | `480`〜`700`px | まとめ買いテーブル（赤塗りバッジ）・関連商品等 |
| Yahoo! PCフリースペース1〜3 | 可 | 可 | `100%` | 手順テーブル（黒帯＋左40%画像／右60%文）等 |
| Yahoo! SP用説明文 | 可 | **不可** | `95%` / `100%` | **`<font>` 自動禁止**・個別テーブル＋`<hr>`・幅100%縦積み画像 |

---

## 5. 商品コード・URL・画像パスの規則

### 商品コード → URL 自動生成（楽天・Yahoo!共通ルール）

| パターン | 枝番 | 楽天市場 | Yahoo!ショッピング |
| :--- | :--- | :--- | :--- |
| 基準商品（1個・送料別） | なし | `{楽天ベース}{コード}/` | `{Yahooベース}{コード}.html` |
| ネコポス（1個） | `-m` | `{楽天ベース}{コード}-m/` | `{Yahooベース}{コード}-m.html` |
| まとめ買い（複数） | `-{数量}` | `{楽天ベース}{コード}-{数量}/` | `{Yahooベース}{コード}-{数量}.html` |
| 例外コード | 手入力 | `{楽天ベース}{コード}{手入力}/` | `{Yahooベース}{コード}{手入力}.html` |

### 画像パスの柔軟入力

- ファイル名だけ入力（例：`step01.jpg`）→ 店舗設定の画像ベースURLを自動連結
- フルURLを直接入力（例：`https://...`）→ そのまま出力
- 空欄 → 画像タグを省略して骨組みだけ生成

---

## 6. 新しいプラグイン（テンプレ）の追加手順

実績のあるHTMLパーツを増やすときは、`plugins/` に新しい `.js` ファイルを1つ作り、`index.html` に `<script src="plugins/新ファイル.js"></script>` を1行足すだけです。

### プラグインひな形（`plugins/sample-spec.js`）

```javascript
(function (app) {
  app.registerPlugin({
    id: 'spec-table',          // 内部ID（英数字）
    tag: '#スペック表',         // コメントアウト用パーツ名
    name: 'スペック表',         // UI表示名
    icon: '📋',
    description: '仕様・サイズを2列表で出力します',
    // 初期の送り先設定
    defaultTargets: {
      rk: ['rk_pc1', 'rk_sp'],
      yh: ['Y:OP2', 'Y:SP']
    },
    // 新規追加時の初期データ
    createDefaultData: function () {
      return {
        title: '製品仕様',
        borderColor: '#cccccc',
        headBg: '#f5f5f5',
        rows: [
          { label: 'サイズ', value: '' },
          { label: '重量', value: '' }
        ]
      };
    },
    // 編集フォームのHTMLを返す（data-field 属性またはイベントで更新）
    renderEditor: function (block, container, helpers) {
      // helpers.update(patch) で状態更新＆リアルタイム再描画
    },
    // ターゲット別HTML出力（target: 'rk_pc1'|'rk_sp'|'rk_pc2'|'Y:一言'|'Y:共有'|'Y:PCメイン'|'Y:OP1'|'Y:OP2'|'Y:OP3'|'Y:SP'）
    renderOutput: function (data, target, ctx) {
      // モール別の実績HTMLを文字列で返す（Yahoo! SPでは <font> を使わないこと）
      return '';
    }
  });
})(window.ECBuilder);
```

追加したら、この `README.md` の「② パーツ種別ワード」表にも1行追記して正本を最新に保ってください。

---

## 7. 管理画面クラス情報メモ（将来の自動流し込み用）

将来的にブックマークレットや拡張機能で自動入力連携を行うためのセレクタ記録です。

### 楽天市場（RMS）
- **PC商品説明文1**: `div.rms-form-row:nth-of-type(2) ... > div.rms-text-counter > textarea.rms-textarea.textarea-block`
- **SP用商品説明文**: `div.rms-form-row:nth-of-type(3) ... > div.rms-text-counter > textarea.rms-textarea.textarea-block`
- **PC商品説明文2**: `div.rms-form-row:nth-of-type(4) ... > div.rms-text-counter > textarea.rms-textarea.textarea-block`

### Yahoo!ショッピング（ストアクリエイターPro）
- **PC一言コメント（HTML可）**: `div:nth-of-type(9) > div.uiGridA:nth-of-type(3) ... > li.formParts__item:nth-of-type(1) ... > textarea`
- **PC・SP共有（HTML不可）**: `div.uiGridA:nth-of-type(4) ... > li.formParts__item:nth-of-type(1) ... > textarea`
- **PC説明文（HTML可）**: `div.uiGridA:nth-of-type(5) ... > li.formParts__item:nth-of-type(1) ... > textarea`
- **PCフリースペース1**: `div:nth-of-type(1) > div.uiGridA:nth-of-type(2) ... > li.formParts__item:nth-of-type(1) ... > textarea`
- **PCフリースペース2（HTML可）**: `div:nth-of-type(1) > div.uiGridA:nth-of-type(3) ... > li.formParts__item:nth-of-type(1) ... > textarea`
- **SP用説明文（HTML可）**: `div.uiGridA:nth-of-type(4) ... > li.formParts__item:nth-of-type(2) ... > textarea`

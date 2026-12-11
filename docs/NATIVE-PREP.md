# Ver.0.7.8 / Ver.0.8 引き継ぎ

- engine.js / capacity.js / stages.js / rewards.js: ゲームコア。公開済みID・問題・通常テーマを変更しない。
- app.js: 画面・プレイ・保存連携。DOM一括更新とSVGキャッシュ。保存の構造検証。旧キーを維持。
- ux.js: 表記、翻訳、画面内サイズ調整。
- ads.js: 広告の状態と模擬プロバイダー。将来のネイティブ広告はここに相当するプロバイダー（show、onStart、completed/cancelled/failed）を実装し、報酬はSDKの完了通知のみで付与する。広告の回数・間隔制御は別途維持。
- ad-dev.js: テスト専用。Webでは ?dev=ads の時だけ読み込む。通常起動は解析・初期化しない（PWAキャッシュにはオフライン診断用として残す）。URLは認証ではない。
- sw.js / manifest: Web PWA専用。

## ネイティブ向け資産エクスポート
Node.js で `node tools/export-native-web.cjs /path/to/empty/www` を実行。index.html からPWAの登録コードと開発者用ローダーを除き、Web資産のみコピー。Capacitor の webDir として使える構成の下準備。まだ Capacitor/iOS/Android プロジェクト生成、署名、ストア用ビルド、AdMob SDK は行っていない。現時点で模擬広告は残る。

## 保存移行注意
ブラウザ/PWA とアプリWebViewはオリジン・保存領域が異なるため、既存PWA進捗のネイティブへの移行は自動ではない。Ver.0.8で明示的な移行方式（端末内のバックアップ/検証付きインポートなど）を検討。Web版アップデートは同一オリジンとキーを維持し、元データを削除しないこと。

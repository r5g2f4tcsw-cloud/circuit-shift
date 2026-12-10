# でんきむすび Ver.0.7.4 — Minimal UI Update

## 変更点
- B案：2本の配線シンボル＋中央の「でんきむすび」。ホームの説明・集計カードを廃止。初回は「はじめる」、以降は「つづきから」。主要3ボタン、補助3ボタン。アプリアイコン画像・名称は変更なし。
- ゲーム画面：ステージ、手数/目安、通電数のみ常時表示。容量モードの各電源の使用量/上限、過負荷、ヒント、ガイドは維持。戻す・リセット・ヒントはアイコン＋文字。右上「…」でステージ選択・設定・エンドレスの新問題。クリア後のみ次へ。
- 「あそび方」に難易度、最少/参考手数、ルール・凡例・移動操作説明を集約。通常時の配線端数のメッセージを視覚的に省略（支援技術には残す）。警告は表示する。
- 全10テーマにフラットな盤面を適用。和紙の背景を #F8F4EB、タイルを #EBE4D6 に調整。通電色、識別強化、矢印、切替、空きマス、壁、異常、ガイドを維持。
- クリア画面を星・手数・自己ベスト表示・次のステージへに整理。再挑戦とステージ選択も維持。スワイプ完了直後の互換クリックが次へを誤作動させない対策を追加。
- 「記録」にプレイ記録と実績をタブ統合。30実績、星、テーマの保存ID・解放条件、言語、効果設定、既存保存キー、固定400問・デイリー・8モードを維持。広告・アンケート・外部分析は追加しない。
- 設定にPWAの案内・保存状態を移動。新バージョンが待機中ならホームで「最新版に更新」を表示（ゲーム中は表示しない）。SWキャッシュ版0.7.4。manifest id/scope/start_url、公開URL、アイコン参照と画像を維持。

## 更新
main から development/v0.7.4 を作成。ZIP内フォルダの中身をアップロード（.nojekyll含む）。Commit: Update to Denki Musubi Ver.0.7.4 - Minimal UI。PR base main / compare development/v0.7.4 → 差分確認 → マージ。Actions の最新 Pages 成功を確認。同じURLで起動し、ホームの「最新版に更新」を押す。設定 VER 0.7.4 を確認。アプリ削除・Safariデータ消去は行わない。

## 検証
- node tests/engine.test.cjs: 2,000生成問題。campaign.test.cjs: 固定400問。rewards.test.cjs: デイリー360問、30実績、10テーマ解放条件。capacity.test.cjs: CAPACITY固定50問（400問に含む）、生成300問。すべて合格。
- node tests/theme-contrast.test.cjs: 全10テーマの配線対パネル3:1以上、本文色対背景4.5:1以上。指定色の検証であり全UIのアクセシビリティ適合を意味しない。
- python tests/ux-browser.py: 全8モードのガイドをクリアして次へ。タップ/スワイプ、7模擬サイズ（CAPACITY/MASTERのガイド）、英語ガイド、CAPACITY50、デイリー/エンドレス、旧セーブ移行。合格。
- python tests/themes-browser.py: 旧データ・旧解放状態維持、10テーマ切替、CAPACITY50の2サイズ×10テーマ、英語名。合格。
- python tests/minimal-browser.py: 初回ホーム4サイズ、ヘルプとメニュー、クリア画面、記録タブ、エンドレス新問題、デイリー、英語、JSエラーなし。合格。
- tests/package-results.json: エンジン・容量・固定問題・アイコンのバイト同一、rewards.jsは和紙3色のみ変更、manifest識別子とアイコン参照維持、キャッシュ対象ファイル存在。
- 従来の総合ブラウザ3本（browser-test.py/campaign-browser.py/rewards-browser.py）は旧UI用のため今回は未実行。新UIに対応するテスト3本を実施。旧版から実際に更新するPWA試験（BASELINE_ZIP=旧ZIP python tests/pwa-update.py）はlocalhost通信制限 ERR_BLOCKED_BY_ADMINISTRATOR で未完了。iPhone/Android実機、実際のオフライン再起動、外部ユーザー評価は未確認。GitHub公開版は変更していない。

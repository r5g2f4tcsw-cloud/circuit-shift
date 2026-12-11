/** Run once in Google Apps Script. Creates two unpublished forms and a shared response spreadsheet. */
function createDenkiMusubiSurveys() {
  const url='https://r5g2f4tcsw-cloud.github.io/circuit-shift/';
  const ss=SpreadsheetApp.create('でんきむすび Ver.0.7.7｜A/Bユーザーテスト');
  const info=ss.getSheets()[0];info.setName('管理情報');
  const init=FormApp.create('でんきむすび｜初回アンケート（広告比較）',false);
  const final=FormApp.create('でんきむすび｜7日後アンケート（広告比較）',false);
  const forms=[init,final];
  for (const f of forms) {
    f.setCollectEmail(false).setLimitOneResponsePerUser(false).setShuffleQuestions(false).setPublishingSummary(false).setProgressBar(true).setConfirmationMessage('ご協力ありがとうございます。いただいたご意見はゲームの改善に活用します。');
    f.setDescription('回答は任意です。氏名・メールアドレスは収集しません。参加者IDで初回と7日後の回答を照合します。自由記入欄に個人情報は書かないでください。広告は収益の発生しない模擬広告です。');
    f.setDestination(FormApp.DestinationType.SPREADSHEET,ss.getId());
    f.addTextItem().setTitle('参加者ID（配布された番号）').setHelpText('例：T01。氏名は入力しないでください。').setRequired(true);
  }
  function c(f,q,a,required=true){return f.addMultipleChoiceItem().setTitle(q).setChoiceValues(a).setRequired(required);}
  function rating(f,q){return c(f,q,['1','2','3','4','5','該当なし・未体験']).setHelpText('1＝低い評価、5＝高い評価');}
  function free(f,q){f.addParagraphTextItem().setTitle(q).setRequired(false);}
  const intent=['ぜひ遊びたい','気が向いたら遊びたい','あまり遊びたいと思わない','遊びたくない'];
  const modes=['つなぐ','2色つなぎ','きりかえ','ミックス','スライド','電力バランス','矢印つなぎ','マスター','まだ分からない・特になし'];
  const seen=['見た','見ていない','覚えていない'];
  const toler=['気にならない','許容できる','やや不満','強い不満','未体験・分からない'];
  function ads(f,isFinal){
    const group=f.addMultipleChoiceItem().setTitle('配布された広告グループ（設定画面で確認）').setRequired(true);
    const page=f.addPageBreakItem().setTitle('広告について（Bグループのみ）');
    group.setChoices([group.createChoice('A（広告なし）',FormApp.PageNavigationType.SUBMIT),group.createChoice('B（広告あり）',page),group.createChoice('分からない',FormApp.PageNavigationType.SUBMIT)]);
    c(f,'ホームのバナー広告を見ましたか？',seen);c(f,'バナー広告の快適さ',toler);
    c(f,'全画面広告を見ましたか？',seen);c(f,'全画面広告の回数・頻度',toler);c(f,'全画面広告の5秒の待ち時間',toler);
    c(f,'広告が原因で遊ぶのをやめたいと思いましたか？',['全く思わなかった','あまり思わなかった','少し思った','強く思った','広告未体験']);
    c(f,'任意視聴型広告を利用しましたか？',['最後まで視聴した','途中で中断した','利用していない','覚えていない']);
    c(f,'広告の報酬で魅力を感じたもの',['24時間テーマ体験','限定テーマの永久解放','両方','どちらも魅力を感じない','未体験・分からない']);
    if(isFinal)c(f,'強制広告を永久削除できるなら480円で購入しますか？（仮価格・購入不要）',['購入したい','検討する','購入しない','分からない']);
    free(f,'広告に関して改善してほしいこと');
  }
  c(init,'年代',['10代以下','20代','30代','40代','50代','60代','70代以上','回答しない']);
  c(init,'使用端末',['iPhone','Android','iPad','PC','その他']);
  c(init,'パズルゲームを遊ぶ頻度',['よく遊ぶ','時々遊ぶ','ほとんど遊ばない','全く遊ばない']);
  c(init,'今回のプレイ時間',['5分未満','5〜14分','15〜29分','30分以上']);
  c(init,'チュートリアルを最後まで完了しましたか？',['完了した','途中でやめた','遊んでいない','覚えていない']);
  ['ゲーム全体の面白さ','ホーム画面の見やすさ','ルールの分かりやすさ','操作のしやすさ','デザインの魅力','クリアの達成感','ゲーム名の親しみやすさ'].forEach(q=>rating(init,q));
  c(init,'最も面白かったモード',modes);c(init,'難易度',['簡単すぎる','やや簡単','ちょうど良い','やや難しい','難しすぎる','分からない']);
  c(init,'明日も遊びたいと思いますか？',intent);c(init,'正式版のダウンロード意向',['ダウンロードしたい','検討する','ダウンロードしない']);
  free(init,'良かった点');free(init,'不満・改善してほしい点');ads(init,false);
  c(final,'初日をD0とした翌日（D1）に実際に遊びましたか？',['遊んだ','遊ばなかった','覚えていない']);
  c(final,'初日から7日後（D7）に実際に遊びましたか？',['遊んだ','遊ばなかった','覚えていない']);
  c(final,'D1〜D7の7日間で遊んだ日数',['0','1','2','3','4','5','6','7','覚えていない']);
  c(final,'最も面白かったモード',modes);rating(final,'ゲーム全体の面白さ');rating(final,'デイリーの魅力');rating(final,'きせかえの魅力');
  c(final,'これからも遊びたいと思いますか？',intent);c(final,'正式版のダウンロード意向',['ダウンロードしたい','検討する','ダウンロードしない']);
  free(final,'継続した理由・遊ばなくなった理由');free(final,'最も改善してほしいこと');ads(final,true);
  info.getRange('A1:B10').setValues([['項目','内容'],['版','Ver.0.7.7'],['ゲームA',url+'?ads=A'],['ゲームB',url+'?ads=B'],['初回 編集',init.getEditUrl()],['初回 回答',init.getPublishedUrl()],['7日後 編集',final.getEditUrl()],['7日後 回答',final.getPublishedUrl()],['集計',ss.getUrl()],['注意','フォームは未公開。公開・リンク権限・匿名回答を確認してから配布。']]);
  info.getRange('A1:B1').setBackground('#284D81').setFontColor('#FFFFFF').setFontWeight('bold');info.setFrozenRows(1);info.setColumnWidth(1,160);info.setColumnWidth(2,650);
  Logger.log('管理シート: '+ss.getUrl());Logger.log('初回編集: '+init.getEditUrl());Logger.log('7日後編集: '+final.getEditUrl());
}

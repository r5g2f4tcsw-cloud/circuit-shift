const launch=require('./ui079.cjs'),assert=require('assert/strict'),C=require('../engine.js')
const key='circuit-shift-0.5-progress-v1',hk='denki-musubi-hints-v1'
async function check(){
 let store={},t=launch(store)
 assert.equal(t.ad.group,'B')
 for(let m=0;m<7;m++){
 t.openFixed(m,1)
 await t.ids.hint.click()
 t.perform({i:(t.read().h.i+1)%t.read().s.pos.length,type:'rotate'})
 assert.equal(t.read().history.length,0)
 for(let i=0;t.read().h&&i<100;i++)t.perform(t.read().h)
 assert(t.read().records[m+':1']?.stars===3)
 }
 assert.equal(t.hintWallet.remaining(),5)
 t.openFixed(3,2)
 const hint=()=>t.ids.hint.click(),act=()=>t.perform(t.read().h)
 for(let i=1;i<=4;i++){
 await hint();await hint();assert.equal(t.hintWallet.remaining(),5-i);act()
 if(i===2){t=launch(store);t.openFixed(3,2);assert.equal(t.read().history.length,2)}
 }
 const fifth=hint()
 assert(t.read().h);assert(t.ids['ad-dialog'].open);assert.equal(t.hintWallet.remaining(),0)
 t.advance(4999);assert(t.ids['ad-close'].disabled);await hint()
 t.ids['ad-cancel'].click();await fifth;assert.equal(t.hintWallet.remaining(),0)
 t=launch(store);t.openFixed(3,2);assert.equal(t.hintWallet.remaining(),0)
 const retry=hint();t.advance(5000);t.ids['ad-close'].click();await retry
 assert.equal(t.hintWallet.remaining(),5);assert.equal(store[hk],'5')
 for(let i=0;i<4;i++){await hint();act()}
 const next=hint();t.advance(5000);t.ids['ad-close'].click();await next;assert.equal(t.hintWallet.remaining(),5)
 assert(t.read().h);act();t.openDaily('2026-12-10',1);await hint();assert.equal(store[hk],'4')
 t.openEndless(2);await hint();assert.equal(store[hk],'3')
 t=launch(store,'?ads=A');t.openFixed(3,2);await hint();assert.equal(store[hk],'3');assert(t.read().h)
 t=launch({...store,[hk]:'1'},'?ads=B');t.openFixed(3,2);const interrupted=hint();t.offline();await interrupted;assert.equal(t.hintWallet.remaining(),0);act();await hint();assert(t.read().h)
 t=launch({},'?ads=B','0.3-save');t.openEndless(0);assert.equal(t.read().lastBoardSaveOK,false)
 for(let i=0;i<10;i++)t.ad.clear()
 let {p,s}=t.read();for(let a of C.solution(p,s).actions)t.perform(a)
 assert.equal(t.read().lastBoardSaveOK,false);await t.ids['popup-next'].click();assert(!t.ids['ad-dialog'].open)
 for(const fail of ['0.5-progress','hints-v1']){
 t=launch({},'?ads=B',fail);t.openEndless(0);await hint();assert(t.read().h);assert(!t.ids['ad-dialog'].open)
 }
 const corrupted={[key]:'not-json',[hk]:'???'};t=launch(corrupted);t.openEndless(0);await hint();assert.equal(corrupted[key],'not-json');assert.equal(corrupted[hk],'???')
 console.log('OK - mock DOM: 7 regular guides, A/B, repeat, 5th ad, cancel, reload, retry, reward, shared wallet, offline, write failures')
}
check().catch(e=>{console.error(e);process.exitCode=1})

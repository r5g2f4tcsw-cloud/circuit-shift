/* Exports a clean local web bundle for future Capacitor integration. No native SDK required. */
const fs=require('node:fs'),path=require('node:path'),root=path.resolve(__dirname,'..');
const out=path.resolve(process.argv[2]||path.join(root,'native-www'));
if(out===root||root.startsWith(out+path.sep))throw Error('Choose a separate output directory.');
if(fs.existsSync(out)&&fs.readdirSync(out).length)throw Error('Output directory must be empty.');
fs.mkdirSync(out,{recursive:true});
for(const name of ['engine.js','capacity.js','difficulty.js','stages.js','rewards.js','ads.js','app.js','ux.js','icon.svg','icon-180.png','icon-192.png','icon-512.png','icon-1024.png'])fs.copyFileSync(path.join(root,name),path.join(out,name));
let html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/<script id="dev-loader">[\s\S]*?<\/script>/,'').replace(/<link rel="manifest"[^>]+>/,'');
// Do not register a PWA service worker in the native WebView. Actual native integration is still pending.
html=html.replace(/<script>\s*\(\(\)=>\{const status=document\.getElementById\('offline-status'\)[\s\S]*?<\/script>/,'');
html=html.replace('id="pwa-note"','id="pwa-note" style="display:none!important"');
fs.writeFileSync(path.join(out,'index.html'),html);console.log('Exported web assets only: '+out);

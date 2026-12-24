import fs from 'node:fs';
import { connect } from './cdp.mjs';
const b=await connect();
for(let batch=0;batch<3;batch++){
 let html='<style>body{margin:0;background:#e5e5e5;font:13px Arial}section{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px;border-bottom:2px solid #999}img{width:100%;height:310px;object-fit:contain;object-position:top;background:white}h3{grid-column:span 2;margin:0}</style>';
 for(let j=batch*6+1;j<=batch*6+6;j++){const n=String(j).padStart(2,'0');html+=`<section><h3>${n} — Reference (left) / Local (right)</h3><img src="/.family-reference/${n}.png"><img src="/.family-check/${n}.png"></section>`;}
 fs.writeFileSync(`.family-check/compare-${batch}.html`,html);
 await b.call('Emulation.setDeviceMetricsOverride',{width:1260,height:2180,deviceScaleFactor:1,mobile:false});
 await b.call('Page.navigate',{url:`http://127.0.0.1:5174/.family-check/compare-${batch}.html`});await new Promise(r=>setTimeout(r,600));
 await b.evaluate(`Promise.all([...document.images].map(i=>i.complete?null:new Promise(r=>{i.onload=r;i.onerror=r})))`);
 const shot=await b.call('Page.captureScreenshot',{format:'png'});fs.writeFileSync(`.family-check/compare-${batch}.png`,Buffer.from(shot.data,'base64'));
}
b.close();

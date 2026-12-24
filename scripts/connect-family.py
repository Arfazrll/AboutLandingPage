from pathlib import Path
import shutil
root=Path(__file__).resolve().parent.parent
cover=root/'public/templates/family';cover.mkdir(parents=True,exist_ok=True)
shutil.copyfile(root/'.family-reference/01.png',cover/'cover.png')
(root/'templates.js').write_text('''const LAMAN_TEMPLATES = [{
 id: 'family', title: 'Family — Crypto Wallet', category: 'Personal',
 tags: ['Personal', 'Animated'], badge: 'Template pertama', date: '2026-12-24',
 description: 'Family · 18 bagian asli · React + CSS · Personal v1',
 author: 'Family / 21st.dev', framework: 'React + CSS',
 previewUrl: '/family.html', cover: '/templates/family/cover.png',
 sourceUrl: '/templates/family/source.json', downloadUrl: '/templates/family/family-react.zip',
 html: '', sourceFiles: null
}];
''',encoding='utf-8')
p=root/'app.js';s=p.read_text(encoding='utf-8')
s=s.replace("['Semua','SaaS'","['Semua','Personal','SaaS'")
s=s.replace("['grid','spark'","['grid','user','spark'")
s=s.replace("${t.local?'Koleksi pribadi':'Laman Studio'}","${escapeHTML(t.author||(t.local?'Koleksi pribadi':'Laman Studio'))}")
s=s.replace('<span>HTML + CSS</span>','<span>${escapeHTML(t.framework||\'HTML + CSS\')}</span>')
s=s.replace("${t.local?'Lokal':'Gratis'}", "${t.local?'Lokal':t.id==='family'?'Source ZIP':'Gratis'}")
s=s.replace("$('#template-grid').querySelectorAll('iframe').forEach((frame,i)=>frame.srcdoc=previewHTML(results[i].html));", """$('#template-grid').querySelectorAll('iframe').forEach((frame,i)=>{const t=results[i];if(t.cover){const img=document.createElement('img');img.className='template-cover';img.src=t.cover;img.alt=t.title;frame.replaceWith(img);}else frame.srcdoc=previewHTML(t.html);});""")
start=s.index('function openTemplate(');end=s.index('\nfunction setTab',start)
s=s[:start]+'''async function openTemplate(id){
 selected=templates.find(t=>t.id===id);if(!selected)return;
 const current=selected;$('#detail-title').textContent=selected.title;$('#detail-category').textContent=selected.category;
 $('#detail-description').textContent=selected.description||'Template pribadi di koleksimu.';
 $('#detail-format').textContent=selected.framework?'React + CSS · 18 sections · Source ZIP':'HTML + CSS · Bebas dikustomisasi';
 $('#source-code').textContent=selected.html||'Memuat kode sumber…';
 $('#code-tab').textContent=selected.sourceUrl?'Kode sumber':'Kode HTML';
 $('#download-template').innerHTML=icon('download')+(selected.downloadUrl?' Download ZIP':' Download');
 $('#full-preview').hidden=!selected.previewUrl;$('#full-preview').href=selected.previewUrl||'#';
 const frame=$('#detail-preview');frame.removeAttribute('srcdoc');frame.removeAttribute('src');
 frame.setAttribute('sandbox',selected.previewUrl?'allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox':'');
 if(selected.previewUrl)frame.src=selected.previewUrl;else frame.srcdoc=previewHTML(selected.html);
 $('#source-file').innerHTML='';setTab('preview');setDevice(false);$('#template-dialog').showModal();
 if(selected.sourceUrl){try{if(!selected.sourceFiles){const r=await fetch(selected.sourceUrl);if(!r.ok)throw Error('Source unavailable');selected.sourceFiles=await r.json();}if(selected!==current)return;
 $('#source-file').innerHTML=Object.keys(selected.sourceFiles).map(name=>`<option value="${escapeHTML(name)}">${escapeHTML(name)}</option>`).join('');
 $('#source-file').value='src/Family.jsx';updateSource();
 }catch{if(selected===current)$('#source-code').textContent='Kode sumber gagal dimuat. Tutup dan buka ulang template untuk mencoba lagi.';}}
}
function updateSource(){if(selected?.sourceFiles)$('#source-code').textContent=selected.sourceFiles[$('#source-file').value]||'';}
$('#source-file').onchange=updateSource;
''' +s[end:]
s=s.replace("$('.device-controls').hidden=!preview;", "$('.device-controls').hidden=!preview;$('#source-browser').hidden=preview||!selected?.sourceUrl;")
s=s.replace("await navigator.clipboard.writeText(selected.html)","await navigator.clipboard.writeText($('#source-code').textContent)")
s=s.replace("if(!selected)return;const url=URL.createObjectURL", "if(!selected)return;if(selected.downloadUrl){const a=document.createElement('a');a.href=selected.downloadUrl;a.download='family-react.zip';document.body.append(a);a.click();a.remove();toast('Download source ZIP Family dimulai.');return;}const url=URL.createObjectURL")
p.write_text(s,encoding='utf-8')
p=root/'index.html';s=p.read_text(encoding='utf-8').replace('src="templates.js" defer','src="templates.js" defer').replace('<option>SaaS</option>','<option>Personal</option><option>SaaS</option>')
s=s.replace('<div class="detail-actions">','<div class="detail-actions"><a id="full-preview" class="button" target="_blank" rel="noopener" hidden>Tab baru ↗</a>')
s=s.replace('<pre id="code-panel"','<div id="source-browser" hidden><label for="source-file">File sumber</label><select id="source-file" aria-label="Pilih file sumber"></select></div><pre id="code-panel"')
s=s.replace('<span>HTML + CSS · Bebas dikustomisasi</span>','<span id="detail-format">HTML + CSS · Bebas dikustomisasi</span>')
# Vite bundles the library entry. Its data module is explicitly imported by app.js.
s=s.replace('<script src="templates.js" defer></script><script src="app.js" defer></script>','<script type="module" src="/app.js"></script>')
p.write_text(s,encoding='utf-8')
p=root/'templates.js';p.write_text(p.read_text(encoding='utf-8')+'\nexport { LAMAN_TEMPLATES };\n',encoding='utf-8')
p=root/'app.js';p.write_text("import { LAMAN_TEMPLATES } from './templates.js';\n"+p.read_text(encoding='utf-8'),encoding='utf-8')

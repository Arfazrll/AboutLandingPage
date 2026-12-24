import { LAMAN_TEMPLATES } from './templates.js';
const icons = {
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 bookmark:'<path d="M6 4h12v17l-6-4-6 4V4Z"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',plus:'<path d="M12 5v14M5 12h14"/>',sort:'<path d="M4 6h16M4 12h11M4 18h6"/>',close:'<path d="m6 6 12 12M6 18 18 6"/>',desktop:'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',mobile:'<rect x="6" y="2" width="12" height="20" rx="2"/><path d="M11 18h2"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',spark:'<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/>',briefcase:'<rect x="3" y="7" width="18" height="14" rx="2"/><path d="M8 7V3h8v4M3 12h18M10 12v3h4v-3"/>',user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2"/>',rocket:'<path d="M14 4 21 3l-1 7-9 9-6-6 9-9ZM5 13l-2-1 2-5 6 1M11 19l1 2 5-2-1-5M3 21l3-3"/><circle cx="16" cy="8" r="1.5"/>',bag:'<path d="M5 7h14l2 14H3L5 7ZM8 7V5a4 4 0 0 1 8 0v2"/>'
};
const icon = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.grid}</svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function readStorage(key, fallback){try{return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}}
const categories = ['Semua','Personal','SaaS','Agency','Portfolio','Startup','E-commerce'];
const categoryIcons = ['grid','user','spark','briefcase','user','rocket','bag'];
let imported = readStorage('laman.templates',[]);
if(!Array.isArray(imported)) imported=[];
imported=imported.filter(t=>t&&typeof t.id==='string'&&typeof t.title==='string'&&typeof t.html==='string'&&categories.slice(1).includes(t.category)&&Array.isArray(t.tags));
let templates = [...LAMAN_TEMPLATES,...imported];
const savedValue=readStorage('laman.saved',[]);
let saved=new Set(Array.isArray(savedValue)?savedValue.filter(id=>typeof id==='string'):[]);
let state={category:'Semua',query:'',sort:'curated',view:'all'}, selected=null, toastTimer;
function persist(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{return false;}}
function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),3000);}
function render(){
 const base=templates.filter(t=>state.view!=='saved'||saved.has(t.id));
 $('#total-count').textContent=templates.length;$('#saved-count').textContent=templates.filter(t=>saved.has(t.id)).length;
 $('#breadcrumb').textContent=state.view==='saved'?'Koleksi tersimpan':'Jelajahi template';
 $('#library-title').innerHTML=state.view==='saved'?'Inspirasi pilihanmu<span>.</span>':'Temukan titik awalmu<span>.</span>';
 document.querySelectorAll('[data-view]').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.view);b.setAttribute('aria-pressed',String(b.dataset.view===state.view));});
 $('#category-nav').innerHTML=categories.slice(1).map((c,i)=>`<button class="nav-item ${state.category===c?'active':''}" data-category="${c}">${icon(categoryIcons[i+1])}${c}</button>`).join('');
 $('#filters').innerHTML=categories.map(c=>`<button class="filter-chip ${state.category===c?'active':''}" data-category="${c}" aria-pressed="${state.category===c}">${c}<span>${base.filter(t=>c==='Semua'||t.category===c).length}</span></button>`).join('')+`<button class="filter-chip saved-filter ${state.view==='saved'?'active':''}" data-view="saved" aria-pressed="${state.view==='saved'}">Tersimpan</button>`;
 let results=base.filter(t=>(state.category==='Semua'||t.category===state.category)&&`${t.title} ${t.category} ${t.tags.join(' ')}`.toLowerCase().includes(state.query.toLowerCase()));
 if(state.sort==='name')results.sort((a,b)=>a.title.localeCompare(b.title));
 if(state.sort==='newest')results.sort((a,b)=>b.date.localeCompare(a.date));
 $('#result-count').textContent=`${results.length} template untuk dijelajahi`;
 $('#template-grid').innerHTML=results.map(t=>`<article class="template-card"><div class="thumbnail"><iframe title="Cuplikan ${escapeHTML(t.title)}" sandbox="" scrolling="no" tabindex="-1" loading="lazy"></iframe><button class="preview-trigger" data-open="${escapeHTML(t.id)}" aria-label="Preview ${escapeHTML(t.title)}"><span>Preview template ↗</span></button>${t.badge?`<span class="card-badge">${escapeHTML(t.badge)}</span>`:''}</div><div class="card-info"><div><button class="card-title" data-open="${escapeHTML(t.id)}">${escapeHTML(t.title)}</button><div class="card-meta">${escapeHTML(t.author||(t.local?'Koleksi pribadi':'Laman Studio'))} <b>·</b> ${escapeHTML(t.category)}</div></div><button class="save-button ${saved.has(t.id)?'saved':''}" data-save="${escapeHTML(t.id)}" aria-label="${saved.has(t.id)?'Hapus dari':'Simpan ke'} koleksi: ${escapeHTML(t.title)}" aria-pressed="${saved.has(t.id)}">${icon('bookmark')}</button></div><div class="card-bottom"><div class="tags"><span>${escapeHTML(t.framework||'HTML + CSS')}</span>${t.tags.map(tag=>`<span>${escapeHTML(tag)}</span>`).join('')}</div><span class="free-label">${t.local?'Lokal':t.id==='family'?'Source ZIP':'Gratis'} ↗</span></div></article>`).join('');
 $('#template-grid').querySelectorAll('iframe').forEach((frame,i)=>{const t=results[i];if(t.cover){const img=document.createElement('img');img.className='template-cover';img.src=t.cover;img.alt=t.title;frame.replaceWith(img);}else frame.srcdoc=previewHTML(t.html);});
 $('#empty-state').hidden=results.length>0;
 $('#empty-title').textContent=state.view==='saved'&&base.length===0?'Koleksimu masih kosong.':'Belum ada yang cocok.';
 $('#empty-description').textContent=state.view==='saved'&&base.length===0?'Klik ikon bookmark pada template untuk menyimpannya di sini.':'Coba kata kunci lain atau jelajahi semua kategori.';
 document.querySelectorAll('.thumbnail').forEach(el=>resizeObserver.observe(el));
}
// Imported previews cannot run scripts, submit forms, navigate the parent, or load external resources.
function previewHTML(html){return `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; font-src data:; form-action 'none'; base-uri 'none'">${html}`;}
const resizeObserver=new ResizeObserver(entries=>entries.forEach(({target,contentRect})=>target.style.setProperty('--scale',contentRect.width/1000)));
document.addEventListener('click',event=>{
 const b=event.target.closest('button');if(!b)return;
 if(b.dataset.category){state.category=b.dataset.category;resizeObserver.disconnect();render();}
 if(b.dataset.view){state.view=b.dataset.view;state.category='Semua';resizeObserver.disconnect();render();}
 if(b.dataset.open)openTemplate(b.dataset.open);
 if(b.dataset.save){const id=b.dataset.save;const next=new Set(saved);next.has(id)?next.delete(id):next.add(id);if(!persist('laman.saved',[...next])){toast('Browser tidak dapat menyimpan koleksi.');return;}saved=next;resizeObserver.disconnect();render();}
 if(b.classList.contains('import-trigger')){$('#import-error').textContent='';$('#import-dialog').showModal();}
});
$('#search').addEventListener('input',event=>{state.query=event.target.value.trim();resizeObserver.disconnect();render();});
$('#sort').addEventListener('change',event=>{state.sort=event.target.value;resizeObserver.disconnect();render();});
$('#reset-filter').addEventListener('click',()=>{state={category:'Semua',query:'',sort:'curated',view:'all'};$('#search').value='';$('#sort').value='curated';resizeObserver.disconnect();render();});
document.addEventListener('keydown',event=>{if(event.key==='/'&&!event.ctrlKey&&!event.metaKey&&!event.altKey&&!event.target.matches('input,textarea,select')&&!document.querySelector('dialog[open]')){event.preventDefault();$('#search').focus();}});
async function openTemplate(id){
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

function setTab(tab){const preview=tab==='preview';$('#preview-panel').hidden=!preview;$('#code-panel').hidden=preview;$('#preview-tab').setAttribute('aria-selected',preview);$('#code-tab').setAttribute('aria-selected',!preview);$('.device-controls').hidden=!preview;$('#source-browser').hidden=preview||!selected?.sourceUrl;}
$('#preview-tab').onclick=()=>setTab('preview');$('#code-tab').onclick=()=>setTab('code');
document.querySelectorAll('[role=tab]').forEach(tab=>tab.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();const next=tab.id==='preview-tab'?$('#code-tab'):$('#preview-tab');next.click();next.focus();}}));
function setDevice(mobile){$('#preview-panel').classList.toggle('mobile',mobile);$('#desktop-view').classList.toggle('selected',!mobile);$('#mobile-view').classList.toggle('selected',mobile);$('#desktop-view').setAttribute('aria-pressed',!mobile);$('#mobile-view').setAttribute('aria-pressed',mobile);}
$('#desktop-view').onclick=()=>setDevice(false);$('#mobile-view').onclick=()=>setDevice(true);
$('#close-dialog').onclick=()=>$('#template-dialog').close();$('#close-import').onclick=()=>$('#import-dialog').close();
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}}));
$('#copy-code').onclick=async()=>{if(!selected)return;try{await navigator.clipboard.writeText($('#source-code').textContent);toast('Kode berhasil disalin. Selamat berkreasi!');}catch{setTab('code');const selection=window.getSelection();const range=document.createRange();range.selectNodeContents($('#source-code'));selection.removeAllRanges();selection.addRange(range);toast('Kode dipilih. Tekan Ctrl+C atau Cmd+C untuk menyalin.');}};
$('#download-template').onclick=()=>{if(!selected)return;if(selected.downloadUrl){const a=document.createElement('a');a.href=selected.downloadUrl;a.download='family-react.zip';document.body.append(a);a.click();a.remove();toast('Download source ZIP Family dimulai.');return;}const url=URL.createObjectURL(new Blob([selected.html],{type:'text/html;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download=`${selected.title.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'template'}.html`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);toast('Download dimulai. Jadikan template ini milikmu.');};
$('#import-form').onsubmit=async event=>{event.preventDefault();const form=event.target;const file=form.elements.file.files[0];const title=form.elements.title.value.trim();const fail=message=>$('#import-error').textContent=message;if(!title)return fail('Nama template tidak boleh kosong.');if(!file||!(/\.html?$/i.test(file.name)))return fail('Pilih file HTML (.html atau .htm).');if(file.size>1024*1024)return fail('Ukuran file maksimal 1 MB.');try{const html=await file.text();if(!/<(?:html|body|main|section|div|h1)\b/i.test(html))return fail('File belum berisi markup HTML yang bisa dipreview.');const t={id:`local-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,title,category:form.elements.category.value,html,tags:['Custom'],badge:'Milikmu',local:true,date:new Date().toISOString(),description:'Template pribadi, tersimpan di browser ini.'};if(!persist('laman.templates',[...imported,t]))return fail('Penyimpanan browser penuh atau tidak tersedia. Template belum disimpan.');imported.push(t);templates.push(t);state={category:'Semua',query:'',sort:'newest',view:'all'};$('#search').value='';$('#sort').value='newest';resizeObserver.disconnect();render();form.reset();$('#import-dialog').close();toast('Template berhasil ditambahkan ke koleksimu.');}catch{fail('File gagal dibaca. Coba pilih ulang file HTML.');}};
render();

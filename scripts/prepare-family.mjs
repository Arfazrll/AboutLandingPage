import fs from 'node:fs';
import path from 'node:path';
import postcss from 'postcss';
const folders=['navigation-and-wallet-hero','explore-ethereum','send-receive-and-swap','wallet-capabilities','nft-experience','watch-wallets','understand-wallet-activity','wallet-security','onboarding-and-wallet','latest-from-family','details-and-real-time','protect-your-assets','organise-your-wallet','see-everything-clearly','friends-of-family','frequently-asked-questions','explore-family-download-call','footer'];
const walk=dir=>fs.readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(dir,e.name)):[path.join(dir,e.name)]);
for(const folder of folders){
 const files=walk(`src/sections/${folder}`), names=new Map();
 for(const file of files.filter(f=>f.endsWith('.css'))){const root=postcss.parse(fs.readFileSync(file,'utf8'));root.walkAtRules(/keyframes$/,rule=>{if(!rule.params.startsWith(folder+'-'))names.set(rule.params,`${folder}-${rule.params}`);});}
 for(const file of files.filter(f=>f.endsWith('.css'))){
  const root=postcss.parse(fs.readFileSync(file,'utf8'));
  if(root.nodes.some(n=>n.type==='atrule'&&n.name==='scope'))continue;
  root.walkAtRules(/keyframes$/,rule=>{rule.params=names.get(rule.params)||rule.params});
  root.walkDecls(/^(?:-webkit-)?animation(?:-name)?$/,d=>{for(const [old,next]of names)d.value=d.value.replace(new RegExp(`(?<![\\w-])${old}(?![\\w-])`,'g'),next)});
  root.walkRules(rule=>{if(rule.parent.type==='atrule'&&/keyframes$/.test(rule.parent.name))return;rule.selector=rule.selector.replace(/:root\b|(?<![\w.#-])(?:html|body)(?![\w-])/g,':scope');});
  const globals=[];root.walkAtRules(/^(font-face|(?:-webkit-)?keyframes)$/,rule=>globals.push(rule.remove()));
  const scope=postcss.atRule({name:'scope',params:`(.${folder}-root)`});scope.append([...root.nodes]);root.removeAll();root.append(...globals,scope);
  fs.writeFileSync(file,root.toString()+'\n');
 }
 for(const file of files.filter(f=>f.endsWith('.jsx'))){let s=fs.readFileSync(file,'utf8');if(/<video\b/.test(s)){s="import MediaPoster from '../../MediaPoster.jsx';\n"+s.replace(/<video\b/g,'<MediaPoster').replace(/<\/video>/g,'</MediaPoster>');fs.writeFileSync(file,s);}}
}
const name=f=>f.split('-').map(s=>s[0].toUpperCase()+s.slice(1)).join('');
fs.writeFileSync('src/Family.jsx',folders.map(f=>`import ${name(f)} from './sections/${f}/App.jsx';\nimport './sections/${f}/style.css';`).join('\n')+`\n\nconst sections = [${folders.map(f=>`['${f}', ${name(f)}]`).join(',\n')}];\nexport default function Family(){\n const section = new URLSearchParams(window.location.search).get('section');\n return <>{sections.filter(([folder])=>!section||folder===section).map(([folder,Component])=><div key={folder} className={folder+'-root family-section'} data-section={folder}><Component /></div>)}</>;\n}\n`);
console.log(`Prepared ${folders.length} sections, scoped all stylesheets and preserved captured components.`);

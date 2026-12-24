import fs from 'node:fs';
import postcss from 'postcss';
for(const folder of fs.readdirSync('src/sections')){
 const dir=`src/sections/${folder}`;const files=fs.readdirSync(dir).filter(f=>f.endsWith('.css'));
 const fonts=new Map();
 for(const f of files){const ast=postcss.parse(fs.readFileSync(`${dir}/${f}`,'utf8'));ast.walkAtRules('font-face',rule=>rule.walkDecls('font-family',d=>{const name=d.value.replace(/['"]/g,'');if(!name.startsWith(folder+'-'))fonts.set(name,folder+'-'+name)}));}
 for(const f of files){const ast=postcss.parse(fs.readFileSync(`${dir}/${f}`,'utf8'));ast.walkDecls(/^(font|font-family)$/,d=>{for(const [name,next] of fonts)d.value=d.value.replace(new RegExp(`(?<![\\w-])${name}(?![\\w-])`,'g'),next)});fs.writeFileSync(`${dir}/${f}`,ast.toString());}
}

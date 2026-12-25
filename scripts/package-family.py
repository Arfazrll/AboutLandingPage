from pathlib import Path
import json,zipfile
root=Path(__file__).resolve().parent.parent
target=root/'public/templates/family';target.mkdir(parents=True,exist_ok=True)
files={}
for p in (root/'src').rglob('*'):
 if p.is_file() and 'plane' not in p.relative_to(root/'src').parts:
  files[p.relative_to(root).as_posix()]=p.read_bytes()
for p in (root/'public/family-assets').rglob('*'):
 if p.is_file():files[p.relative_to(root).as_posix()]=p.read_bytes()
package={'name':'family-template','private':True,'version':'1.0.0','type':'module','scripts':{'dev':'vite --host 127.0.0.1','build':'vite build','preview':'vite preview --host 127.0.0.1'},'dependencies':{'react':'^19.2.0','react-dom':'^19.2.0'},'devDependencies':{'vite':'^6.4.1'}}
files['package.json']=json.dumps(package,indent=2).encode()
files['index.html']=(
    b'<!doctype html>\n'
    b'<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    b'<meta name="description" content="Family \xe2\x80\x94 Your favorite crypto wallet. Captured template preview in Laman.">'
    b'<title>Family \xe2\x80\x94 Template preview</title></head><body><div id="root"></div>'
    b'<script type="module" src="/src/main.jsx"></script></body></html>\n'
)
files['vite.config.js']=b"import { defineConfig } from 'vite';\nexport default defineConfig({ esbuild: { jsx: 'automatic' } });\n"
files['README.md']=b'''# Family - captured React template

18 captured sections, in their original order. Source: https://21st.dev/community/sites/family.co and https://family.co/.

Run `npm install` then `npm run dev`. Production: `npm run build`.

All source files are included in src/sections. CSS is scoped to each section wrapper; keyframes are namespaced. No global CSS reset is used. Vite handles ?raw imports. Static images and fonts are local in public/family-assets.

External video recordings are not bundled or played. Existing poster images are displayed instead; JavaScript/CSS interface animations remain. For sections without a supplied video poster, the video area stays empty. No wallet connection or transactions are implemented: this is a visual website template.

Family branding, copy and assets remain attributed to their original owners. This package does not grant new rights to those assets.
'''
with zipfile.ZipFile(target/'family-react.zip','w',zipfile.ZIP_DEFLATED) as z:
 for name,data in files.items():z.writestr(name,data)
source={name:data.decode('utf-8') for name,data in files.items() if name.endswith(('.jsx','.js','.css','.json','.html','.md','.svg'))}
(target/'source.json').write_text(json.dumps(source,ensure_ascii=False),encoding='utf-8')
print(f'Packaged {len(files)} files; source viewer contains {len(source)} text files; ZIP {(target/"family-react.zip").stat().st_size:,} bytes')

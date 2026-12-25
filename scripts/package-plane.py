from pathlib import Path
import json
import zipfile

root = Path(__file__).resolve().parent.parent
plane_src = root / "src/plane"
target = root / "public/templates/plane"
target.mkdir(parents=True, exist_ok=True)

files = {}
for p in plane_src.rglob("*"):
    if p.is_file():
        rel = p.relative_to(plane_src).as_posix()
        files[f"src/{rel}"] = p.read_bytes()

for p in (root / "public/plane-assets").rglob("*"):
    if p.is_file():
        files[p.relative_to(root).as_posix()] = p.read_bytes()

package = {
    "name": "plane-template",
    "private": True,
    "version": "1.0.0",
    "type": "module",
    "scripts": {
        "dev": "vite --host 127.0.0.1",
        "build": "vite build",
        "preview": "vite preview --host 127.0.0.1",
    },
    "dependencies": {
        "react": "^19.2.0",
        "react-dom": "^19.2.0",
    },
    "devDependencies": {
        "vite": "^6.4.1",
    },
}

files["package.json"] = json.dumps(package, indent=2).encode("utf-8")
files["index.html"] = (
    b'<!doctype html>\n'
    b'<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">'
    b'<meta name="description" content="Plane \xe2\x80\x94 Project management workspace. Captured template preview in Laman.">'
    b'<title>Plane \xe2\x80\x94 Template preview</title></head><body><div id="plane-root"></div>'
    b'<script type="module" src="/src/main.jsx"></script></body></html>\n'
)
files["vite.config.js"] = (
    b"import { defineConfig } from 'vite';\n"
    b"export default defineConfig({ esbuild: { jsx: 'automatic' } });\n"
)
files["README.md"] = b"""# Plane - captured React template

15 captured sections, in their original order. Source: https://21st.dev/community/sites/plane.so and https://plane.so/.

Run `npm install` then `npm run dev`. Production: `npm run build`.

All source files are included in src/sections. CSS is scoped to each section wrapper with `@scope`; keyframes and font-faces are namespaced per section. No global CSS reset is used. Static images and fonts are local in public/plane-assets.

Plane branding, copy and assets remain attributed to their original owners. This package does not grant new rights to those assets.
"""

with zipfile.ZipFile(target / "plane-react.zip", "w", zipfile.ZIP_DEFLATED) as z:
    for name, data in files.items():
        z.writestr(name, data)

source = {
    name: data.decode("utf-8")
    for name, data in files.items()
    if name.endswith((".jsx", ".js", ".css", ".json", ".html", ".md", ".svg"))
}
(target / "source.json").write_text(
    json.dumps(source, ensure_ascii=False), encoding="utf-8"
)
print(
    f'Packaged {len(files)} files; source viewer contains {len(source)} text files; ZIP {(target / "plane-react.zip").stat().st_size:,} bytes'
)

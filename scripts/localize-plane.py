import concurrent.futures
import hashlib
import json
import pathlib
import re
import urllib.request

ROOT = pathlib.Path(__file__).resolve().parent.parent
SECTIONS_DIR = ROOT / "src/plane/sections"
ASSETS_DIR = ROOT / "public/plane-assets"
ASSETS_DIR.mkdir(parents=True, exist_ok=True)

files = [
    p
    for p in SECTIONS_DIR.rglob("*")
    if p.is_file() and p.suffix in {".jsx", ".js", ".css", ".json", ".svg", ".html"}
]
texts = {p: p.read_text(encoding="utf-8") for p in files}

# Dynamic suffix expansions per studio prefix
DYNAMIC_MAP = {
    # 03 customer-logos
    "186e9816150234ad918460a9da7d977d52736aa10f2872494ac093550c3871eb/logos/": [
        "sony.svg", "aramco.svg", "dolby.svg", "accenture.svg", "amazon.svg",
        "essor.svg", "forty-au.svg", "hypersonica.svg", "ssi.svg", "ruby-labs.svg",
        "republique-francaise.svg", "gov-of-lithuania.svg", "mirador-therapeutics.svg",
        "texelis.svg", "optigrun.svg", "starkbank.svg", "datum.svg", "power-integration.svg",
    ],
    # 04 four-products-in-one
    "619abf2bb15466eca3655e0d7b0cfcbece4cc71f7a2a6213eb005abbad233f62/assets/": [
        "projects.svg", "projects-1.webp", "projects-mobile.webp",
        "wiki.svg", "wiki-1.webp", "wiki-mobile.webp",
        "ai.svg", "ai-1.webp", "ai-mobile.webp",
        "desk.svg", "desk-1.webp", "desk-mobile.webp",
    ],
    # 05 customer-stories
    "5a44c027bd11882a6896f8686974f9e7ef9431a5a7c75fc1038f31f3e6a47914/assets/": [
        "40au.svg", "minimalart.svg", "vates.svg", "inits.svg", "testimonial.webp",
    ],
    # 06 context-aware-plane-ai
    "66c43eac1339f1d564077bba05ea805e015420d1be0c26eb6aa4d1fa42682ab0/assets/": [
        "hierarchy.webp", "agents.webp", "works.webp",
    ],
    # 08 core-project-capabilities
    "73d11bf2ac9312676ff3773d60de9ca2c26675747b23041f3a3a7b3e1a0b41b9/assets/": [
        "cycles.svg", "documentation.svg", "Initiative.svg", "workflows.svg",
        "background.webp", "real-time.webp", "view.webp",
    ],
    # 11 apps-agents-and-integrations
    "1b24619e42ed47b507ee08d597d4de7b5243f8c4de9dd283ce848453fc219264/assets/": [
        "logo.svg", "browse.webp", "build.webp", "slack.svg", "slack-image.webp",
    ],
    # 12 enterprise-security-and
    "62eec616c7751e2c76fec3a7b580b03f5ee28fb0aa15fd0d3ee36edcf35e1fec/assets/": [
        "certified-browser.webp", "uptime-optimized.webp", "identify-browser.webp",
    ],
    # 13 developer-tools-and-project
    "01b676bb0afbda70f1604a6d48788e2cf827e1d337be3b433497298bba0d2470/assets/": [
        "api.svg", "ai.svg", "project-as-code.webp",
    ],
    # 15 footer
    "f378de3fd08c43564d4b83a240b05591a7fcfd0e1195b889e269eb99838cf1e9/assets/": [
        "appstore.svg", "logo-light.svg", "gdpr.svg", "hipaa.svg",
        "iso-27001.svg", "soc-2.svg", "footer-brand-wordmark.svg",
    ],
}

URL_PATTERN = re.compile(
    r"https://assets\.21st\.dev/[^\s'\"<>`\\)]+\.(?:woff2?|ttf|otf|png|jpg|jpeg|webp|svg|gif|avif)"
)

urls = set()
for text in texts.values():
    for u in URL_PATTERN.findall(text):
        if "${" not in u:
            urls.add(u)

for sub_prefix, names in DYNAMIC_MAP.items():
    for name in names:
        urls.add(f"https://assets.21st.dev/42nd/studio/{sub_prefix}{name}")


def local_name_for(url: str) -> str:
    after = url.split("/studio/", 1)[1]
    studio_hash, rest = after.split("/", 1)
    short = studio_hash[:12]
    # Keep flat filename for prefix compatibility: <short>-<rest-with-hyphens>
    rest_clean = rest.replace("/", "-")
    return f"{short}-{rest_clean}"


# Deduplicate large .ttf fonts by content hash so we don't store 30 copies of Inter/Satoshi
font_dedup_by_sha = {}
mapping = {}
failures = []


def fetch_raw(url: str):
    req = urllib.request.Request(
        url,
        headers={"User-Agent": "Mozilla/5.0", "Referer": "https://21st.dev/"},
    )
    try:
        with urllib.request.urlopen(req, timeout=40) as resp:
            return url, resp.read(), None
    except Exception as exc:
        return url, None, str(exc)


with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
    for url, data, err in pool.map(fetch_raw, sorted(urls)):
        if err or data is None:
            failures.append((url, err))
            continue
        is_font = url.lower().endswith((".ttf", ".woff", ".woff2", ".otf"))
        if is_font:
            sha = hashlib.sha256(data).hexdigest()[:12]
            ext = pathlib.Path(url).suffix.lower()
            base_kind = "satoshi" if "satoshi" in url.lower() else "inter" if "inter" in url.lower() else "font"
            fname = f"font-{base_kind}-{sha}{ext}"
            dest = ASSETS_DIR / fname
            if not dest.exists():
                dest.write_bytes(data)
            mapping[url] = f"/plane-assets/{fname}"
        else:
            fname = local_name_for(url)
            dest = ASSETS_DIR / fname
            dest.write_bytes(data)
            mapping[url] = f"/plane-assets/{fname}"

# Rewrite files: first exact full URLs (longest first), then dynamic base prefixes
sorted_urls = sorted(mapping.keys(), key=len, reverse=True)
for file_path, text in texts.items():
    for url in sorted_urls:
        text = text.replace(url, mapping[url])
    for sub_prefix in DYNAMIC_MAP.keys():
        full_prefix = f"https://assets.21st.dev/42nd/studio/{sub_prefix}"
        studio_hash, rest = sub_prefix.split("/", 1)
        local_prefix = f"/plane-assets/{studio_hash[:12]}-{rest.replace('/', '-')}"
        text = text.replace(full_prefix, local_prefix)
    file_path.write_text(text, encoding="utf-8")

leftover = []
for file_path in files:
    t = file_path.read_text(encoding="utf-8")
    for m in re.findall(r"https://assets\.21st\.dev/[^\s'\"<>`\\)]+", t):
        leftover.append((str(file_path), m))

print(f"Localized {len(mapping)} URLs into {len(list(ASSETS_DIR.iterdir()))} files in public/plane-assets/.")
print(f"Failures: {len(failures)}")
for u, e in failures:
    print("  FAIL:", u, e)
print(f"Leftover assets.21st.dev refs: {len(leftover)}")
for fp, m in leftover[:20]:
    print("  LEFTOVER:", fp, m)

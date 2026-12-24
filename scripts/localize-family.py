import pathlib,re,urllib.request,concurrent.futures,json,hashlib
ROOT=pathlib.Path(__file__).resolve().parent.parent
files=[p for p in (ROOT/'src/sections').rglob('*') if p.suffix in {'.jsx','.js','.css','.json','.svg','.html'}]
texts={p:p.read_text(encoding='utf-8') for p in files}
urls=set()
for text in texts.values():
    urls.update(re.findall(r'https://assets\.21st\.dev/[^\s\'"<>`)]+\.(?:woff2?|png|jpg|jpeg|webp|svg|gif)',text))
    prefixes=re.findall(r'https://assets\.21st\.dev/[^\s\'"<>`)]+/assets/',text)
    suffixes=re.findall(r"(?:\b\w+)\s*\+\s*['\"]([^'\"]+\.(?:png|jpg|webp|svg))['\"]",text)
    for prefix in prefixes:
        for suffix in suffixes:urls.add(prefix+suffix)
        if "'emoji-'" in text:
            for i in range(1,11):urls.add(prefix+f'emoji-{i}.png')
target=ROOT/'public/family-assets';target.mkdir(parents=True,exist_ok=True)
mapping={}; failures=[]
def fetch(url):
    # This name is an identifier for a static file, not a security primitive.
    name=url.split('/studio/')[1].replace('/assets/','-').replace('/','-') if '/studio/' in url else url.rsplit('/',1)[-1]
    dest=target/name
    try:
        if not dest.exists():dest.write_bytes(urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Referer':'https://21st.dev/'}),timeout=40).read())
        return url,'/family-assets/'+name
    except Exception as e:return url,str(e)
with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
    for url,value in pool.map(fetch,sorted(urls)):
        if value.startswith('/'):mapping[url]=value
        else:failures.append((url,value))
for file,text in texts.items():
    for url,local in mapping.items():text=text.replace(url,local)
    # Replace base URL constants only when every referenced file was downloaded.
    for prefix in set(re.findall(r'https://assets\.21st\.dev/[^\s\'"<>`)]+/assets/',text)):
        matching=[u for u in mapping if u.startswith(prefix)]
        if matching and not any(u.startswith(prefix) for u,e in failures):
            base='/family-assets/'+prefix.split('/studio/')[1].replace('/assets/','-')
            text=text.replace(prefix,base)
    file.write_text(text,encoding='utf-8')
(ROOT/'.family-reference/assets-report.json').write_text(json.dumps({'downloaded':len(mapping),'failures':failures},indent=2))
print(f'Localized {len(mapping)} static assets. Failures: {len(failures)}')
for u,e in failures:print(u,e)

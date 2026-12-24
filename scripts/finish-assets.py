from pathlib import Path
import re,urllib.request
root=Path(__file__).resolve().parent.parent
for folder in ['nft-experience','understand-wallet-activity','latest-from-family']:
 p=root/'src/sections'/folder/'App.jsx';s=p.read_text(encoding='utf-8')
 if folder=='latest-from-family':
  prefix=re.search(r'https://assets[^`]+/media/',s).group();names=[n+'.png' for n in re.findall(r"slug: '([^']+)'",s)]
 else:
  prefix=re.search(r"const media='([^']+)'",s).group(1);names=re.findall(r"media\+'([^']+\.png)'",s)
 base='/family-assets/'+prefix.split('/studio/')[1].replace('/','-')
 for n in set(names):
  dest=root/'public'/((base+n).lstrip('/'));dest.parent.mkdir(parents=True,exist_ok=True)
  dest.write_bytes(urllib.request.urlopen(urllib.request.Request(prefix+n,headers={'User-Agent':'Mozilla/5.0','Referer':'https://21st.dev/'})).read())
 s=s.replace(prefix,base);p.write_text(s,encoding='utf-8');print(folder,len(set(names)))
p=root/'src/sections/explore-family-download-call/style.css';s=p.read_text(encoding='utf-8');url=re.search(r"@import url\('([^']+)'\);",s).group(1)
css=urllib.request.urlopen(urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0','Referer':'https://21st.dev/'})).read().decode()
css=css.replace(':root',':scope');s=re.sub(r"@import url\('[^']+'\);",lambda _:css,s);p.write_text(s,encoding='utf-8');print('Inlined source palette')

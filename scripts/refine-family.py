from pathlib import Path
import shutil
root=Path(__file__).resolve().parent.parent
shutil.copyfile(root/'.family-reference/07.png',root/'public/family-assets/activity-capture.png')
rules={
'navigation-and-wallet-hero':'h1 span{top:0}#join{padding-bottom:109px}',
'explore-ethereum':'.explore{padding-top:61px;padding-bottom:45px}',
'send-receive-and-swap':'section{padding-top:152px}',
'wallet-capabilities':'.wallet-capabilities{padding-bottom:91px}',
'nft-experience':'.nft-section{padding-bottom:48px}',
'watch-wallets':'#watch-wallets{padding-top:133px;padding-bottom:40px}',
'understand-wallet-activity':'#wallet-activity{padding-top:141px;padding-bottom:38px}',
'wallet-security':'.security-section{padding-top:156px;padding-bottom:106px}',
'onboarding-and-wallet':'section{padding-top:146px;padding-bottom:42px}',
'latest-from-family':'.latest{padding-top:184px}.posts{padding-bottom:20px}',
'details-and-real-time':'.details{padding-top:175px;padding-bottom:33px}',
'organise-your-wallet':':scope{padding-top:36px;padding-bottom:36px}',
'see-everything-clearly':':scope{padding-top:36px;padding-bottom:54px}',
'friends-of-family':'.friends{padding-top:196px;padding-bottom:160px}',
'frequently-asked-questions':'.faq{padding-top:64px;padding-bottom:67px}',
'explore-family-download-call':':scope{padding-bottom:3px}',
'footer':'footer{padding-bottom:103px}'
}
for p in (root/'src/sections').rglob('*.css'):
 s=p.read_text(encoding='utf-8').replace('overflow-y:scroll','overflow-y:visible')
 p.write_text(s,encoding='utf-8')
for folder,css in rules.items():
 p=root/'src/sections'/folder/'style.css';s=p.read_text(encoding='utf-8')
 if 'Capture spacing refinements' not in s:
  s+=f'\n/* Capture spacing refinements at the reference desktop width. */\n@scope (.{folder}-root){{@media(min-width:1100px){{{css}}}}}\n'
 p.write_text(s,encoding='utf-8')

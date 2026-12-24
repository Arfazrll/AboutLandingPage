import { forwardRef, useImperativeHandle } from 'react';
// External recordings are intentionally not loaded. Supplied stills remain visible.
export default forwardRef(function MediaPoster({ src, poster, style, className }, ref) {
  useImperativeHandle(ref, () => ({ paused: true, play: () => Promise.resolve(), pause() {} }));
  if(src?.includes('promo-')) return <div style={{position:'relative',width:'100%',height:'100%',minHeight:240,background:'#171717'}}>{poster&&<img src={poster} alt="Family video poster" style={{width:'100%',height:'100%',objectFit:'cover'}}/>}<a href="https://family.co/" target="_blank" rel="noopener noreferrer" style={{position:'absolute',bottom:55,left:'50%',transform:'translateX(-50%)',zIndex:25,background:'white',color:'#171717',borderRadius:24,padding:'12px 20px',whiteSpace:'nowrap'}}>Watch on family.co ↗</a></div>;
  if (!poster && src?.endsWith('/activity.mp4')) return <svg viewBox="279 184 326 720" preserveAspectRatio="xMinYMin slice" style={{width:'100%',height:'100%'}} role="img" aria-label="Wallet activity, still from supplied reference"><image href="/family-assets/activity-capture.png" width="1434" height="712" /></svg>;
  return poster ? <img src={poster} alt="Family app preview" className={className} style={{width:'100%',height:'100%',objectFit:'cover',...style}} /> : <div className={className} style={{width:'100%',height:'100%',background:'#f9f7f5',...style}} aria-label="Video preview not included" />;
});

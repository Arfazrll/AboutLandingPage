import {useState,useRef,useEffect} from 'react';
import menus from './menus.json';
import './menu-styles.css';
const link = path => `https://plane.so${path}`;
export default function App(){
 const [open,setOpen]=useState(null);
 const [mobileOpen,setMobileOpen]=useState(false);
 const timer=useRef();
 const openedAt=useRef(0);
 const enter=name=>{clearTimeout(timer.current);if(open!==name){openedAt.current=Date.now();setOpen(name);}};
 const leave=()=>{clearTimeout(timer.current);timer.current=setTimeout(()=>setOpen(null),150)};
 const toggle=name=>{clearTimeout(timer.current);if(open===name&&Date.now()-openedAt.current>250){setOpen(null);}else{openedAt.current=Date.now();setOpen(name);}};
 useEffect(()=>()=>clearTimeout(timer.current),[]);
 return <header id="navigation" onMouseLeave={leave}>
  <nav className="navigation-inner">
   <div className="brand"><a href={link('/')}><img src="/plane-assets/1df01db9f3fc-assets-logo-with-wordmark.svg" alt="Plane" width="96" height="20"/></a></div>
   <div className="nav-center">
    {Object.keys(menus).map(name=><button key={name} aria-haspopup="menu" aria-expanded={open===name} aria-controls={open===name?'nav-panel':undefined} className={open===name?'nav-trigger active':'nav-trigger'} onMouseEnter={()=>enter(name)} onClick={()=>toggle(name)}>{name}</button>)}
    <a className="nav-link" onMouseEnter={()=>setOpen(null)} href={link('/pricing')}>Pricing</a>
    <a className="nav-link" onMouseEnter={()=>setOpen(null)} href={link('/self-hosted')}>Self-host Plane</a>
   </div>
   <div className="nav-actions" onMouseEnter={()=>setOpen(null)}>
    <a className="desktop-only" href={link('/talk-to-sales')}>Contact sales</a>
    <a className="desktop-only" target="_blank" rel="noopener noreferrer" href="https://app.plane.so/">Login</a>
    <a className="start" target="_blank" rel="noopener noreferrer" href="https://app.plane.so/sign-up">Get started free</a>
    <button type="button" className="mobile-toggle" aria-label={mobileOpen?'Close menu':'Open menu'} aria-expanded={mobileOpen} onClick={()=>setMobileOpen(v=>!v)}>
     <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      {mobileOpen?<><path d="M18 6 6 18"/><path d="m6 6 12 12"/></>:<><path d="M4 7h16"/><path d="M4 12h16"/><path d="M4 17h16"/></>}
     </svg>
    </button>
   </div>
  </nav>
  {open&&<div id="nav-panel" className="menu-layer" onMouseEnter={()=>clearTimeout(timer.current)}>
   <div className="menu-content" dangerouslySetInnerHTML={{__html:menus[open]}}/>
   <div className="backdrop" onMouseEnter={leave} onClick={()=>setOpen(null)}/>
  </div>}
  {mobileOpen&&<div className="mobile-drawer">
   <a href={link('/product/projects')} onClick={()=>setMobileOpen(false)}>Product</a>
   <a href={link('/solutions')} onClick={()=>setMobileOpen(false)}>Solutions</a>
   <a href={link('/blog')} onClick={()=>setMobileOpen(false)}>Resources</a>
   <a href={link('/pricing')} onClick={()=>setMobileOpen(false)}>Pricing</a>
   <a href={link('/self-hosted')} onClick={()=>setMobileOpen(false)}>Self-host Plane</a>
   <div className="mobile-drawer-divider"/>
   <a href={link('/talk-to-sales')} onClick={()=>setMobileOpen(false)}>Contact sales</a>
   <a target="_blank" rel="noopener noreferrer" href="https://app.plane.so/" onClick={()=>setMobileOpen(false)}>Login</a>
  </div>}
 </header>
}

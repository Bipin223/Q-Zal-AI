import {useLayoutEffect,useRef,useState} from 'react';
const ease='cubic-bezier(.22,.8,.25,1)';
export default function SettingsPanel({section,children}){
  const desired=section==='overview'?null:section;
  const [shown,setShown]=useState(desired);
  const outer=useRef(null),content=useRef(null),startHeight=useRef(null),generation=useRef(0),animations=useRef([]);
  useLayoutEffect(()=>{
    const root=outer.current;const version=++generation.current;
    const currentHeight=root.getBoundingClientRect().height;
    root.style.height=`${currentHeight}px`;
    animations.current.forEach(animation=>animation.cancel());animations.current=[];
    if(desired&&desired!==shown){startHeight.current=currentHeight;setShown(desired);return;}
    if(!shown){root.style.height='0px';return;}
    const from=startHeight.current??currentHeight;startHeight.current=null;
    const to=desired?content.current.getBoundingClientRect().height:0;
    if(matchMedia('(prefers-reduced-motion:reduce)').matches){root.style.height=desired?'auto':'0px';if(!desired)setShown(null);return;}
    const heightAnimation=root.animate([{height:`${from}px`},{height:`${to}px`}],{duration:420,easing:ease,fill:'both'});
    const textAnimation=content.current.animate(desired?[{opacity:.5,transform:'translateY(-5px)'},{opacity:1,transform:'translateY(0)'}]:[{opacity:1,transform:'translateY(0)'},{opacity:0,transform:'translateY(-5px)'}],{duration:desired?280:220,easing:ease,fill:'both'});
    animations.current=[heightAnimation,textAnimation];
    heightAnimation.finished.then(()=>{if(generation.current!==version)return;root.style.height=desired?'auto':'0px';animations.current.forEach(animation=>animation.cancel());animations.current=[];if(!desired)setShown(null);}).catch(()=>{});
    return()=>{generation.current++;};
  },[desired,shown]);
  useLayoutEffect(()=>()=>{generation.current++;animations.current.forEach(animation=>animation.cancel())},[]);
  const inactive=!desired||desired!==shown;
  return <div ref={outer} id="settings-panel" className="settings-focused-panel settings-fluid-panel" role="tabpanel" aria-labelledby={shown?`settings-tab-${shown}`:undefined} aria-hidden={inactive} inert={inactive} tabIndex={inactive?-1:0} hidden={!shown}>
    <div className="settings-slide-inner"><div ref={content} className="settings-slide-content">{shown&&children(shown)}</div></div>
  </div>;
}

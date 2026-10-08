import SupportLink from './SupportLink';
import {useEffect,useRef,useState} from 'react';
import {CodeXml,ArrowUpRight,MapPin,X} from 'lucide-react';
export default function AuthorIntro(){
  const [photoOpen,setPhotoOpen]=useState(false);const dialog=useRef(null),trigger=useRef(null);
  useEffect(()=>{if(photoOpen&&!dialog.current.open)dialog.current.showModal();},[photoOpen]);
  function closePhoto(){dialog.current?.close();setPhotoOpen(false);trigger.current?.focus({preventScroll:true})}
  return <><section className="settings-author-intro" aria-label="About the author">
    <div className="author-photo-float"><button ref={trigger} type="button" className="author-photo-frame" aria-label="View Bipin Rizal’s photo" aria-haspopup="dialog" data-hover-activate="false" onClick={()=>setPhotoOpen(true)}><img src="/bipin-author.webp" alt="Bipin Rizal" width="900" height="900"/></button><span>Creator · Q-Zal AI</span></div>
    <div className="author-intro-copy"><span className="author-eyebrow">A little about the person behind this.</span><h2>Bipin Rizal<span>.</span></h2><p className="author-lead">BCA student. Curious builder.</p><p>Building tools for learning, creativity, and everyday life — one thoughtful idea at a time.</p><div className="author-links"><span><MapPin aria-hidden="true"/>Itahari-5, Sunsari</span><a href="https://github.com/Bipin223" target="_blank" rel="noopener noreferrer"><CodeXml aria-hidden="true"/>Bipin223<ArrowUpRight aria-hidden="true"/></a><SupportLink/></div></div>
  </section>{photoOpen&&<dialog ref={dialog} className="author-photo-dialog" aria-label="Bipin Rizal — author photo" onCancel={event=>{event.preventDefault();closePhoto()}} onClick={event=>{if(event.target===event.currentTarget)closePhoto()}}><button type="button" className="author-photo-close" aria-label="Close author photo" onClick={closePhoto}><X aria-hidden="true"/></button><img src="/bipin-author.webp" alt="Bipin Rizal, author of Q-Zal AI" width="900" height="900"/></dialog>}</>;
}

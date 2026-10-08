import {useId,useState} from 'react';
export default function ReadMore({text,preview,className='field-note'}){
  const [open,setOpen]=useState(false);const id=useId();
  const summary=preview||text.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim()||text.slice(0,90)+'…';
  return <span className={`read-more-note ${className}`}><span id={id}>{open?text:<span className="read-more-preview">{summary.slice(0,-10)}<span className="read-more-fade">{summary.slice(-10)}</span></span>}</span>{' '}<button type="button" className="read-more-button" aria-expanded={open} aria-controls={id} data-hover-activate="true" onClick={()=>setOpen(v=>!v)}>{open?'Read less':'Read more…'}</button></span>;
}

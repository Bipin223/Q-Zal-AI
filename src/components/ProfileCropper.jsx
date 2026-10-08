import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {Move,X} from 'lucide-react';
import {cropGeometry} from '../lib/profileCrop';
export default function ProfileCropper({src,onClose,onSave}){
  const [dimensions,setDimensions]=useState(null),[frame,setFrame]=useState(256),[zoom,setZoom]=useState(1),[position,setPosition]=useState({x:0,y:0}),[error,setError]=useState('');
  const image=useRef(null),frameRef=useRef(null),drag=useRef(null),dialog=useRef(null);
  const geometry=dimensions?cropGeometry(dimensions.width,dimensions.height,frame,zoom,position.x,position.y):null;
  useLayoutEffect(()=>{const observer=new ResizeObserver(()=>setFrame(frameRef.current.clientWidth));observer.observe(frameRef.current);return()=>observer.disconnect()},[]);
  useEffect(()=>{const previous=document.activeElement;dialog.current.showModal();return()=>{dialog.current?.close();previous?.focus?.({preventScroll:true})}},[]);
  function close(){dialog.current?.close();onClose()}
  function startDrag(event){if(!geometry)return;event.currentTarget.setPointerCapture(event.pointerId);drag.current={clientX:event.clientX,clientY:event.clientY,x:geometry.offsetX,y:geometry.offsetY}}
  function moveDrag(event){if(!drag.current||!geometry)return;setPosition({x:geometry.limitX?Math.max(-1,Math.min(1,(drag.current.x+event.clientX-drag.current.clientX)/geometry.limitX)):0,y:geometry.limitY?Math.max(-1,Math.min(1,(drag.current.y+event.clientY-drag.current.clientY)/geometry.limitY)):0})}
  function save(){if(!geometry)return;try{const canvas=document.createElement('canvas');canvas.width=400;canvas.height=400;const context=canvas.getContext('2d');context.imageSmoothingEnabled=true;context.imageSmoothingQuality='high';context.drawImage(image.current,geometry.sourceX,geometry.sourceY,geometry.sourceSize,geometry.sourceSize,0,0,400,400);const avatar=canvas.toDataURL('image/png');dialog.current?.close();onSave(avatar)}catch{setError('This image could not be saved. Please try another image.')}}
  return <dialog ref={dialog} className="profile-crop-dialog" aria-label="Crop profile picture" onCancel={event=>{event.preventDefault();close()}}><div className="crop-header"><div><h2>Adjust profile picture</h2><p>Drag and zoom. The frame stays inside your photo.</p></div><button type="button" className="topbar-icon" onClick={close} aria-label="Close crop editor"><X/></button></div>
    <div className="crop-stage bounded-crop-stage" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={()=>drag.current=null} onPointerCancel={()=>drag.current=null}>
      <img ref={image} src={src} alt="Photo being cropped" draggable="false" onLoad={event=>setDimensions({width:event.currentTarget.naturalWidth,height:event.currentTarget.naturalHeight})} onError={()=>setError('This image cannot be opened. Please choose another image.')} style={geometry?{width:geometry.displayWidth,height:geometry.displayHeight,transform:`translate(calc(-50% + ${geometry.offsetX}px),calc(-50% + ${geometry.offsetY}px))`}:{visibility:'hidden'}}/>
      <div ref={frameRef} className="crop-frame bounded-crop-frame"/><span className="crop-move"><Move/>Drag to reposition</span>
    </div><div className="crop-controls"><label><span>Zoom</span><input aria-label="Photo zoom" type="range" min="1" max="3" step=".01" value={zoom} disabled={!geometry} onChange={e=>setZoom(Number(e.target.value))}/></label><div className="crop-fine-controls">{[['x','Horizontal','limitX'],['y','Vertical','limitY']].map(([axis,label,limit])=><label key={axis}><span>{label}</span><input aria-label={`${label} photo position`} type="range" min="-1" max="1" step=".001" value={position[axis]} disabled={!geometry||geometry[limit]<.1} onChange={e=>setPosition(p=>({...p,[axis]:Number(e.target.value)}))}/></label>)}</div></div>
    {error&&<p role="alert">{error}</p>}<div className="crop-actions"><button type="button" className="btn btn-outline" onClick={close}>Cancel</button><button type="button" className="btn btn-primary" disabled={!geometry||!!error} onClick={save}>Save profile picture</button></div>
  </dialog>;
}

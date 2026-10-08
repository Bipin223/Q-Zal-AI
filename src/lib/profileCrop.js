// One geometry model shared by the preview and canvas export.
export function cropGeometry(width,height,frame,zoom=1,x=0,y=0){
  const scale=Math.max(frame/width,frame/height)*Math.max(1,zoom);
  const displayWidth=width*scale,displayHeight=height*scale;
  const limitX=Math.max(0,(displayWidth-frame)/2),limitY=Math.max(0,(displayHeight-frame)/2);
  const offsetX=Math.max(-1,Math.min(1,x))*limitX,offsetY=Math.max(-1,Math.min(1,y))*limitY;
  const sourceSize=Math.min(width,height,frame/scale);
  const sourceX=Math.max(0,Math.min(width-sourceSize,(width-sourceSize)/2-offsetX/scale));
  const sourceY=Math.max(0,Math.min(height-sourceSize,(height-sourceSize)/2-offsetY/scale));
  return {scale,displayWidth,displayHeight,limitX,limitY,offsetX,offsetY,sourceX,sourceY,sourceSize};
}

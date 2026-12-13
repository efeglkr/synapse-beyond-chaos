// Warp the iris in a small patch for devices that use the prerecorded film.
export function createFallbackEye(root:HTMLElement){
 const canvas=document.createElement('canvas')
 const output=canvas.getContext('2d')
 if(!output)return
 const sourceImage=new Image()
 const sampleSize=352
 const patch=document.createElement('canvas')
 patch.width=patch.height=sampleSize
 const context=patch.getContext('2d',{willReadFrequently:true})
 if(!context)return
 const result=context.createImageData(sampleSize,sampleSize)
 const size=558
 canvas.width=1280;canvas.height=720
 const left=918-size/2,top=363-size/2
 let pixels:Uint8ClampedArray|undefined
 let lastX=Infinity,lastY=Infinity,lastPupil=Infinity,lastFrame=0
 canvas.className='pointer-eye'
 root.append(canvas)
 sourceImage.onload=()=>{
  output.drawImage(sourceImage,0,0,canvas.width,canvas.height)
  context.drawImage(sourceImage,left*2,top*2,size*2,size*2,0,0,sampleSize,sampleSize)
  pixels=context.getImageData(0,0,sampleSize,sampleSize).data
 }
 sourceImage.src=import.meta.env.BASE_URL+'assets/film/4.webp'
 return {
  render(show:boolean,x:number,y:number,pupil:number,now:number){
   canvas.classList.toggle('tracking',show&&!!pixels)
   if(!show||!pixels||now-lastFrame<31)return
   if(Math.abs(x-lastX)+Math.abs(y-lastY)+Math.abs(pupil-lastPupil)<.006)return
   lastX=x;lastY=y;lastPupil=pupil;lastFrame=now
   const pupilRadius=.167+.303*pupil
   const half=sampleSize/2
   const data=result.data
   for(let row=0;row<sampleSize;row++){
    const v=(row+.5)/half-1
    for(let col=0;col<sampleSize;col++){
     const u=(col+.5)/half-1
     const distance=Math.sqrt(u*u+v*v)
     const feather=Math.min(1,Math.max(0,(.97-distance)/.29))
     const dx=u-x*.25*feather,dy=v-y*.25*feather
     const r=Math.sqrt(dx*dx+dy*dy)
     const sourceR=r<pupilRadius?r*.33/pupilRadius:.33+(r-pupilRadius)*(.67/(1-pupilRadius))
     const factor=r>.001?1+(sourceR/r-1)*feather:1
     const sx=(dx*factor+1)*half-.5,sy=(dy*factor+1)*half-.5
     const x0=Math.min(sampleSize-2,Math.max(0,Math.floor(sx)))
     const y0=Math.min(sampleSize-2,Math.max(0,Math.floor(sy)))
     const blendX=Math.min(1,Math.max(0,sx-x0)),blendY=Math.min(1,Math.max(0,sy-y0))
     const src=(y0*sampleSize+x0)*4,dst=(row*sampleSize+col)*4
     const below=src+sampleSize*4
     for(let c=0;c<3;c++){
      const a=pixels[src+c]+(pixels[src+c+4]-pixels[src+c])*blendX
      const b=pixels[below+c]+(pixels[below+c+4]-pixels[below+c])*blendX
      data[dst+c]=a+(b-a)*blendY
     }
     data[dst+3]=255
    }
   }
   context.putImageData(result,0,0)
   output.drawImage(patch,left,top,size,size)
  },
  destroy(){sourceImage.onload=null;canvas.remove()}
 }
}

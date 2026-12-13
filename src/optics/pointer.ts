export type PointerPose={x:number;y:number;pupil:number}
export function pointerPose(
 clientX:number,clientY:number,centerX:number,centerY:number,extent:number
):PointerPose{
 const dx=(clientX-centerX)/Math.max(1,extent)
 const dy=(clientY-centerY)/Math.max(1,extent)
 const distance=Math.hypot(dx,dy)
 // Smoothly limit the rotation while preserving the direction of the pointer.
 const direction=1/(1+.68*distance)
 const proximity=Math.min(1,Math.max(0,(distance-.08)/1.14))
 return {x:dx*direction,y:dy*direction,pupil:proximity*proximity*(3-2*proximity)}
}

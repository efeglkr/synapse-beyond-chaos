importScripts('./vision/vision.js')
let detector,face,last=-100
self.onmessage=async ({data})=>{
 try{
  if(data==='start'){
   const base=new URL('.',self.location.href).href
   const files=await vision.FilesetResolver.forVisionTasks(base+'vision')
   const options=name=>({baseOptions:{modelAssetPath:base+'assets/'+name+'_landmarker.task',delegate:'CPU'},runningMode:'VIDEO'})
   detector=await vision.HandLandmarker.createFromOptions(files,{
    ...options('hand'),numHands:1,minHandDetectionConfidence:.52,minTrackingConfidence:.52
   })
   try{
    face=await vision.FaceLandmarker.createFromOptions(files,{
     ...options('face'),numFaces:1,outputFaceBlendshapes:true
    })
   }catch{face=null}
   self.postMessage('ready')
  }else{
   const t=performance.now()
   let blink=null,hand
   if(face){
    const result=face.detectForVideo(data,t)
    const weights=result.faceBlendshapes[0]?.categories
    if(weights){
     const score=side=>weights.find(x=>x.categoryName==='eyeBlink'+side)?.score??0
     blink=Math.min(score('Left'),score('Right'))
    }
   }
   if(t-last>44){
    last=t
    hand=detector.detectForVideo(data,t).landmarks[0]||[]
   }
   self.postMessage({hand,blink,faceReady:!!face})
  }
 }catch{self.postMessage('error')}
 finally{data.close?.()}
}

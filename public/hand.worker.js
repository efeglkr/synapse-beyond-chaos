importScripts('./vision/vision.js')
let detector
self.onmessage=async ({data})=>{
 try{
  if(data==='start'){
   const base=new URL('.',self.location.href).href
   const files=await vision.FilesetResolver.forVisionTasks(base+'vision')
   detector=await vision.HandLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:base+'assets/hand_landmarker.task',delegate:'CPU'},
    runningMode:'VIDEO',numHands:1,minHandDetectionConfidence:.55,minTrackingConfidence:.55
   })
   self.postMessage('ready')
  }else{
   const result=detector.detectForVideo(data,performance.now())
   self.postMessage(result.landmarks[0]||[])
  }
 }catch(error){self.postMessage('error')}
 finally{data.close?.()}
}

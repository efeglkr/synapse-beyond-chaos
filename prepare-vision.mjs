import {cpSync,writeFileSync,readFileSync} from 'node:fs'
const source='node_modules/@mediapipe/tasks-vision/'
cpSync(source+'wasm','public/vision',{recursive:true})
// A classic worker is needed by the MediaPipe WASM loader (importScripts).
writeFileSync('public/vision/vision.js','(function(exports){'+readFileSync(source+'vision_bundle.cjs','utf8')+'\n})(self.vision={});')

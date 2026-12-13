import {generate} from './shapes'
self.onmessage=({data:{index,compact}})=>{
 const buffers=generate(index,compact)
 self.postMessage({index,buffers},{transfer:[buffers.pos.buffer,buffers.rgb.buffer,buffers.sizes.buffer]})
}

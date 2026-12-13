import {build,names} from './bodies'
self.onmessage=({data})=>{
 for(const name of names){
  const {vertex,index}=build(name,data.simple)
  self.postMessage({name,vertex,index},{transfer:[vertex.buffer,index.buffer]})
 }
 self.close()
}

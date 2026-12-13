import {analyze,type Row} from './analysis'
self.onmessage=({data}:MessageEvent<Row[]>)=>{
 const small=analyze(data.slice(0,Math.floor(data.length/2)))
 const result=analyze(data)
 self.postMessage({...result,small:small.times})
}

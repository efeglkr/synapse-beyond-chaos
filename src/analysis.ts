export type Row=number[]
export function sample(){
 let seed=98
 function rand(){seed=seed*16807%2147483647;return seed/2147483647-.5}
 return Array.from({length:1200},(_,i)=>{
  const mode=Math.floor(i/40)%3, wave=Math.sin(i/6), fault=i%79===28||i%153===62
  return [58+mode*8+wave+rand()*4+(fault?14:0),2+mode*.8+rand()*.72+(fault?3:0),16+mode*4+rand()*3+wave+(fault?-7:0)]
 })
}
export function parse(text:string){
 const [header,...lines]=text.trim().split(/\r?\n/),sep=header.includes(';')?';':header.includes('\t')?'\t':','
 const split=(s:string)=>s.split(sep).map(x=>x.trim().replace(/^"|"$/g,''))
 const fields=split(header)
 const data=lines.filter(s=>s.trim()).map(s=>split(s).map(x=>x===''?NaN:Number(x.replace(',','.'))))
 const ids=fields.map((_,i)=>i).filter(i=>!/^((time(stamp)?|date|id|index|row|t)(\b|_))/i.test(fields[i])&&data.filter(row=>Number.isFinite(row[i])).length>=data.length*.8).slice(0,8)
 const rows=data.map(row=>ids.map(i=>row[i])).filter(row=>row.every(x=>Number.isFinite(x)&&Math.abs(x)<1e50))
 if(!ids.length||rows.length<12||rows.length>10000)throw Error('Use a header and 12–10,000 complete rows with numeric measurements.')
 return {names:ids.map(i=>fields[i]||'Column '+(i+1)),rows,dropped:data.length-rows.length}
}
const avg=(a:number[])=>a.reduce((s,x)=>s+x,0)/a.length
const dist=(a:Row,b:Row)=>a.reduce((s,x,i)=>s+(x-b[i])**2,0)
function cluster(X:Row[]){
 let centers=[X[0]]
 for(let i=1;i<3;i++){
  const d=X.map(x=>Math.min(...centers.map(c=>dist(c,x))))
  centers.push(X[d.indexOf(Math.max(...d))])
 }
 let labels:number[]=[]
 for(let step=0;step<30;step++){
  const next=X.map(x=>{const d=centers.map(c=>dist(c,x));return d.indexOf(Math.min(...d))})
  if(next.every((v,i)=>v===labels[i]))break
  labels=next
  centers=centers.map((c,k)=>{
   const group=X.filter((_,i)=>labels[i]===k)
   return group.length?c.map((_,j)=>avg(group.map(x=>x[j]))):c
  })
 }
 return labels
}
function isolation(X:Row[]){
 let seed=329
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const c=(n:number)=>n<2?0:n===2?1:2*(Math.log(n-1)+.5772156649)-2*(n-1)/n
 const size=Math.min(256,X.length),depth=Math.ceil(Math.log2(size)),lengths=X.map(()=>0)
 function tree(sample:number[],all:number[],level:number){
  if(level<depth&&sample.length>1){
   const dims=X[0].map((_,j)=>j)
   while(dims.length){
    const j=dims.splice(Math.floor(rand()*dims.length),1)[0]
    const v=sample.map(i=>X[i][j]),lo=Math.min(...v),hi=Math.max(...v)
    if(lo===hi)continue
    const cut=lo+(hi-lo)*rand(),left=(i:number)=>X[i][j]<cut
    tree(sample.filter(left),all.filter(left),level+1)
    tree(sample.filter(i=>!left(i)),all.filter(i=>!left(i)),level+1)
    return
   }
  }
  const length=level+c(sample.length)
  for(const i of all)lengths[i]+=length
 }
 const ids=X.map((_,i)=>i)
 for(let k=0;k<80;k++){
  const pool=ids.slice()
  for(let i=0;i<size;i++){
   const j=i+Math.floor(rand()*(pool.length-i))
   ;[pool[i],pool[j]]=[pool[j],pool[i]]
  }
  tree(pool.slice(0,size),ids,0)
 }
 return lengths.map(x=>2**(-x/(80*c(size))))
}
function holt(a:number[]){
 let value=a[0],trend=0
 for(const x of a){
  const prev=value
  value=.34*x+.66*(value+trend)
  trend=.11*(value-prev)+.89*trend
 }
 return Array.from({length:12},(_,i)=>value+trend*(i+1))
}
export function analyze(rows:Row[]){
 const t=performance.now()
 const means=rows[0].map((_,j)=>avg(rows.map(x=>x[j])))
 const sd=means.map((m,j)=>Math.sqrt(avg(rows.map(x=>(x[j]-m)**2)))||1)
 const z=rows.map(x=>x.map((v,j)=>(v-means[j])/sd[j]))
 const a=performance.now(),labels=cluster(z),b=performance.now(),scores=isolation(z),d=performance.now()
 const future=means.map((_,j)=>holt(rows.map(x=>x[j]))),e=performance.now()
 return {rows,means,z,labels,scores,future,times:[a-t,b-a,d-b,e-d,e-t]}
}

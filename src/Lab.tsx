import StarLab from './StarLab'
import React,{useState,useEffect} from 'react'
import {sample,parse,analyze} from './analysis'
import './lab.css'
const demo={names:['Temperature (°C)','Vibration (mm/s)','Power (kW)'],rows:sample(),dropped:0}
const palette=['#ffe0a4','#af905c','#a6c2d1']
type Result=ReturnType<typeof analyze>&{small:number[]}
const fmt=(x:number)=>Number(x.toPrecision(4)).toString()
export default function Lab({spatial=false}:{spatial?:boolean}){
 const [report,show]=useState(false)
 const [data,setData]=useState(demo),[size,setSize]=useState(360),[sensitivity,setSensitivity]=useState(50),[result,setResult]=useState<Result>(),[axis,setAxis]=useState(0),[error,setError]=useState(''),[file,setFile]=useState(''),[selected,setSelected]=useState(-1)
 useEffect(()=>{
  setResult(undefined);setSelected(-1)
  const worker=new Worker(new URL('./worker.ts',import.meta.url),{type:'module'})
  worker.onmessage=e=>setResult(e.data)
  worker.onerror=()=>setError('Analysis failed. Reopen the lab to retry.')
  const id=setTimeout(()=>worker.postMessage(data.rows.slice(0,size)),100)
  return ()=>{clearTimeout(id);worker.terminate()}
 },[data,size])
 function reset(d:typeof demo,name=''){
  setData(d);setFile(name);setAxis(0);setSize(Math.min(360,d.rows.length));setError('');setResult(undefined)
 }
 const cutoff=.72-sensitivity*.0026
 const alerts=result?.scores.map((s,i)=>({s,i})).filter(v=>v.s>=cutoff).sort((a,b)=>b.s-a.s)||[]
 const picked=alerts.find(x=>x.i===selected)||alerts[0]
 const values=result?.rows.map(r=>r[axis])||[],future=result?.future[axis]||[]
 const lo=Math.min(...values,...future),hi=Math.max(...values,...future)
 const X=(i:number)=>10+860*i/(values.length-1),Y=(v:number)=>202-180*(v-lo)/(hi-lo||1)
 const j=picked&&result?result.z[picked.i].reduce((best,v,k,a)=>Math.abs(v)>Math.abs(a[best])?k:best,0):0
 return <>
 {spatial&&result&&<StarLab data={result} cutoff={cutoff} names={data.names} open={()=>show(true)}/>}
 {spatial&&!result&&!report&&<div className="loading-sky">{error||'Veriler işleniyor…'}</div>}
 {(!spatial||report)&&<article className="lab">
 {spatial&&<button className="report-close" onClick={()=>show(false)}>← Yıldızlara dön</button>}
 <div className="eyebrow">Synapse intelligence</div><h2>Signal analysis</h2>
 <div className="controls">
 <button className={!file?'active':''} onClick={()=>reset(demo)}>Machine sample</button>
 <label className="upload">Upload CSV ↑<input type="file" accept=".csv,text/csv" onChange={async e=>{
  const f=e.target.files?.[0];if(!f)return;e.target.value=''
  try{if(f.size>5000000)throw Error('Choose a CSV up to 5 MB.');reset(parse(await f.text()),f.name)}catch(err){setError((err as Error).message)}
 }}/></label>
 <label>Rows　{size}<input type="range" min="12" max={data.rows.length} value={size} onChange={e=>setSize(+e.target.value)}/></label>
 <label>Sensitivity　{sensitivity}<input type="range" min="0" max="100" value={sensitivity} onChange={e=>{setSensitivity(+e.target.value);setSelected(-1)}}/></label>
 </div>
 <p>{file?file+' · '+data.dropped+' incomplete rows removed':'Simulated industrial sensor readings'} · Processed on this device</p>
 <details><summary>CSV format</summary>Include a header and 12–10,000 rows in time order at equal intervals. Use commas, tabs or semicolons. The first eight numeric measurements are standardized. Time and ID columns are ignored. Use simple fields without embedded delimiters.</details>
 {error&&<p role="alert">{error}</p>}
 {!result?<p role="status">Normalizing signals and fitting models…</p>:<>
 <div className="chartHead"><select aria-label="Measurement" value={axis} onChange={e=>setAxis(+e.target.value)}>{data.names.map((name,k)=><option key={k} value={k}>{name}</option>)}</select>
 <div className="legend">{palette.map((color,k)=><span key={k} style={{color}}>● Cluster {k+1} ({result.labels.filter(c=>c===k).length})</span>)}<span className="red">● {alerts.length} anomalies</span></div></div>
 <svg className="chart" viewBox="0 0 1020 225" role="img" aria-label="Measured values by row and twelve forecast steps">
 {[22,67,112,157,202].map(y=><path key={y} d={'M0 '+y+'h1020'} stroke="#ffffff18"/>)}
 <polyline points={values.map((v,i)=>X(i)+','+Y(v)).join(' ')} fill="none" stroke="#dfbd8066"/>
 <polyline points={[values.at(-1)!,...future].map((v,k)=>870+k*12+','+Y(v)).join(' ')} stroke="#fff" strokeDasharray="5 4" fill="none"/>
 {values.map((v,i)=>{const flag=result.scores[i]>=cutoff
 return <circle key={i} className={flag?'flag':''} onClick={()=>flag&&setSelected(i)} cx={X(i)} cy={Y(v)} r={flag?5:size>500?1.7:3} fill={flag?'#ff5148':palette[result.labels[i]]}><title>Row {i+1} · {fmt(v)} · Score {result.scores[i].toFixed(3)}</title></circle>})}
 {picked&&<circle cx={X(picked.i)} cy={Y(values[picked.i])} r="9" stroke="#fff" fill="none"/>}
 </svg>
 <div className="range"><span>Rows 1–{size} · Range {fmt(lo)} to {fmt(hi)}</span><span>Holt forecast · Step +12　{fmt(future[11])}</span></div>
 <div className="report"><section><small>Isolation Forest · Threshold {cutoff.toFixed(3)}</small>
 {picked?<><select aria-label="Anomaly" value={picked.i} onChange={e=>setSelected(+e.target.value)}>{alerts.map(v=><option key={v.i} value={v.i}>Row {v.i+1} · Score {v.s.toFixed(3)}</option>)}</select>
 <p>Strongest deviation in this reading is {data.names[j]} at {fmt(result.rows[picked.i][j])}, {Math.abs(result.z[picked.i][j]).toFixed(2)} standard deviations {result.z[picked.i][j]>=0?'above':'below'} the mean of {fmt(result.means[j])}. The forest scores all measurements together.</p></>:<p>No scores reached the threshold. Increase sensitivity to include less isolated readings.</p>}</section>
 <section><small>Measured runtime · ms</small><table><thead><tr><th>Rows</th><th>Prep</th><th>K-Means</th><th>Forest</th><th>Holt</th><th>Total</th></tr></thead><tbody>{[result.small,result.times].map((times,i)=><tr key={i}><td>{i?size:Math.floor(size/2)}</td>{times.map((v,k)=><td key={k}>{v<.1?'<0.1':v.toFixed(1)}</td>)}</tr>)}</tbody></table></section></div>
 </>}
 </article>}</>
}

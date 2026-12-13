// Run with Node 22.13+ using node --experimental-strip-types tests/gestures.mjs
import assert from 'node:assert/strict'
import {gestures} from '../src/hand.ts'
const events=[]
const controls=Object.fromEntries(['aim','rotate','zoom','step','hit','hide'].map(type=>[type,(...values)=>events.push([type,...values])]))
const input=gestures(controls,()=>{})
let t=1000
function pose(mode,x=.5,y=.5,frames=4){
 const h=Array.from({length:21},()=>({x,y}))
 h[0].y+=.21
 h[5].x-=.1;h[17].x+=.1
 h[4].x-=mode==='pinch'?.02:.22
 h[4].y-=mode==='pinch'?.17:0
 h[8].y-=.17
 if(mode==='palm')for(const k of [12,16,20])h[k].y-=.17
 for(let i=0;i<frames;i++)input(h,1,t+=40)
}
pose('index');pose('index',.4)
assert(events.some(([kind,dx])=>kind==='rotate'&&dx>0))
pose('pinch');pose('pinch',.5,.32);pose('pinch',.5,.57)
assert.equal(events.filter(([kind])=>kind==='hit').length,1)
assert(events.some(([kind,d])=>kind==='zoom'&&d>0))
assert(events.some(([kind,d])=>kind==='zoom'&&d<0))
pose('palm');pose('palm',.5,.2);pose('palm',.5,.3,24);pose('palm',.5,.7)
assert.deepEqual(events.filter(([kind])=>kind==='step'),[['step',1],['step',-1]])
input([],1,t+=40)
assert.deepEqual(events.at(-1),['hide'])

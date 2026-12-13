import assert from 'node:assert/strict'
import {gestures,blinks} from '../src/hand.ts'
const events=[]
const controls=Object.fromEntries(['aim','rotate','zoom','step','hit','hide','snap','sweep','click','fist'].map(type=>[type,(...values)=>events.push([type,...values])]))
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
 if(mode==='v')h[12].y-=.17
 if(mode==='loaded'){h[12].x-=.2;h[12].y-=.03}
 if(mode==='snapped')h[12].y+=.17
 for(let i=0;i<frames;i++)input(h,1,t+=40)
}
pose('index');pose('index',.4)
assert(events.some(([kind,dx])=>kind==='rotate'&&dx>0))
pose('pinch');pose('pinch',.5,.32);pose('pinch',.5,.57)
assert(!events.some(([kind])=>kind==='hit'||kind==='click'))
assert(events.some(([kind,d])=>kind==='zoom'&&d>0))
assert(events.some(([kind,d])=>kind==='zoom'&&d<0))
pose('palm');pose('palm',.5,.2);pose('palm',.5,.6)
assert(!events.some(([kind])=>kind==='step'))
pose('palm',.72,.6);pose('palm',.5,.6);pose('palm',.7,.6,26);pose('palm',.42,.6)
assert.deepEqual(events.filter(([kind])=>kind==='step'),[['step',1],['step',-1]])
pose('v');pose('v',.4)
assert(events.some(([k])=>k==='sweep'))
pose('loaded');pose('snapped');pose('loaded');pose('snapped')
assert.equal(events.filter(([k])=>k==='snap').length,1)
input([],1,t+=40)
assert.deepEqual(events.at(-1),['hide'])
const blink=blinks(controls.click)
const count=()=>events.filter(([k])=>k==='click').length
blink(.02,0);blink(.89,250);blink(.03,330)
assert.equal(count(),0)
blink(.92,540);blink(.02,635)
assert.equal(count(),1)
blink(.01,2200);blink(.6,2300);blink(.05,2800);blink(.9,3050);blink(.02,3130)
blink(null,3230);blink(.1,3260);blink(.87,3430);blink(.12,3530)
assert.equal(count(),1)
console.log('Gesture checks passed')

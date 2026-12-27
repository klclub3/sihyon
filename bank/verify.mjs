import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {session,check} from './quiz.mjs'
const ids=new Set(),keys=new Set()
for(let g=1;g<=6;g++){
 const bank=JSON.parse(readFileSync(new URL('./g'+g+'.json',import.meta.url)))
 for(const q of bank){
  assert.equal(q.grade,g)
  const key=JSON.stringify([g,q.subject,q.prompt,q.answer])
  assert(!ids.has(q.id)&&!keys.has(key)&&q.prompt&&q.answer&&q.explanation,q.id)
  ids.add(q.id);keys.add(key)
  assert(check(q,q.type==='order'?q.answer.split(' '):q.answer),q.id)
  assert(!check(q,''));assert(!check(q,null))
  if(q.type==='choice'){
   assert(q.options.length>=2&&q.options.includes(q.answer)&&q.options.length===new Set(q.options).size)
   for(const opt of q.options)assert.equal(check(q,opt),opt===q.answer)
  }else if(q.type==='order')assert.deepEqual(q.options.slice().sort(),q.answer.split(' ').sort())
  else {assert.equal(q.type,'number');assert(!check(q,Number(q.answer)+1))}
 }
 for(let i=0;i<50;i++){
  const s=session(bank,{grade:g,subject:'영어',limit:10})
  assert.equal(new Set(s.map(q=>q.prompt)).size,10)
  for(const q of s)if(q.type==='choice')assert.equal(q.options.filter(x=>check(q,x)).length,1)
 }
 console.log(g,bank.length,'OK')
}
assert.equal(ids.size,7728)
console.log('PASS',ids.size)

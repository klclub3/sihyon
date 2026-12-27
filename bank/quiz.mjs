function shuffled(items){
 const a=items.slice()
 for(let i=a.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1))
   ;[a[i],a[j]]=[a[j],a[i]]
 }
 return a
}
export function session(bank,{grade,subject,stage,unit,limit=10,exclude=[]}={}){
 const blocked=new Set(exclude), prompts=new Set(),result=[]
 for(const q of shuffled(bank)){
  if(result.length>=limit)break
  if((grade&&q.grade!==grade)||(subject&&q.subject!==subject)||(stage&&q.stage!==stage)||(unit&&q.unit!==unit)||blocked.has(q.id)||prompts.has(q.prompt))continue
  prompts.add(q.prompt)
  let options=shuffled(q.options)
  if(q.type==='order'&&options.join(' ')===q.answer)options.push(options.shift())
  result.push({...q,options})
 }
 return result
}
export function check(q,value){
 if(q.type==='order')return Array.isArray(value)&&value.length===q.options.length&&value.join(' ')===q.answer
 if(q.type==='choice')return value===q.answer
 const s=String(value??'').trim()
 return /^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(s)&&Number(s.replaceAll(',',''))===Number(q.answer)
}
// Call after grading, on a user gesture
export function speak(q){
 if(!q.speech||!globalThis.speechSynthesis||!globalThis.SpeechSynthesisUtterance)return false
 const msg=new SpeechSynthesisUtterance(q.speech)
 msg.lang='en-US'
 msg.rate=q.grade<=2?0.76:0.9
 speechSynthesis.cancel()
 speechSynthesis.speak(msg)
 return true
}

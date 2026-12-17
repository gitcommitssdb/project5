'use strict'
const $=s=>document.querySelector(s)
const main=$('main'), modal=$('dialog')
const zip=$('.download')
if(location.protocol==='file:'){
  zip.outerHTML='<span class="offline">Offline edition</span>'
}
const range=(n,start=1)=>Array.from({length:n},(_,i)=>i+start)
const diag=range(8), returns=range(30).map(i=>8+i*4), set=range(29,133)
const all=[...diag,...returns,...set]
const pad=(n,d=3)=>String(n).padStart(d,'0')
const escapeHTML=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const arrow='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12h17m-7-7 7 7-7 7"/></svg>'
const searchIcon='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.7"/><path d="m15 15 6 6"/></svg>'
const key='deblabs.project5.v1'
const fresh=()=>({answers:{},notes:{},dates:{},runs:{},scores:{}})
let state=fresh(), tick
try{state={...state,...JSON.parse(localStorage.getItem(key))}}catch{}
function save(){
  try{localStorage.setItem(key,JSON.stringify(state));$('#storage').textContent='Progress saved in this browser'}
  catch{$('#storage').textContent='Storage unavailable. Progress lasts until this tab closes.'}
}
save()
const done=ids=>ids.filter(n=>state.answers[n]).length
const right=n=>state.answers[n]?.choice===BOOK.items[n].key
const lesson=n=>BOOK.titles[n-1]
const due=n=>state.dates[n] && state.dates[n]<=today() && !state.answers[8+n*4]
function today(extra=0){
  const d=new Date()
  d.setDate(d.getDate()+extra)
  return [d.getFullYear(),pad(d.getMonth()+1,2),pad(d.getDate(),2)].join('-')
}
function confirmAction(title,text,label,fn){
  $('#modalTitle').textContent=title
  $('dialog p').textContent=text
  $('dialog .primary').textContent=label
  modal.returnValue=''
  modal.onclose=()=>{if(modal.returnValue==='yes')fn()}
  modal.showModal()
}
function go(path){
  if(location.hash==='#'+path)render()
  else location.hash=path
}
const link=(path,label,cls='btn')=>`<a class="${cls}" href="#${path}">${label}</a>`
const cta=(path,label)=>link(path,label+' '+arrow,'btn primary')
const heading=(badge,title,desc='')=>`<div class="intro"><div class="eyebrow">${badge}</div><h1>${title}</h1>${desc?`<p>${desc}</p>`:''}</div>`
const pageNote=n=>`Question ${pad(n)} · p. ${BOOK.pages[n][0]}`
const topics=['Polynomial and rational','Exponential and logarithmic','Trigonometric and polar']
const sets=[['diagnostic','Diagnostic','8 questions','20 min',diag],['lessons','Two days later','30 lessons','Self-paced',returns],['timed','Timed practice','29 questions','65 min',set]]
// Small plots on the three practice links use families of circles,
// parabolas and phase-shifted waves.
function print(i){
  return `<svg class="plot" aria-hidden="true" viewBox="0 0 170 130" fill="none" stroke="currentColor" stroke-width="1.35">${range(19,0).map(j=>{
    if(i===0)return `<ellipse cx="85" cy="65" rx="60" ry="25" transform="rotate(${j*9.5} 85 65)"/>`
    if(i===1)return `<path d="M4 ${115-j*3.4} Q${50+j*5} ${-99+j*10} 166 ${104-j*5.3}"/>`
    return `<path d="M-4 ${72+j*2.3} C48 ${-99+j*4} 105 ${233-j*4} 176 ${25+j*2.5}" />`
  }).join('')}</svg>`
}
function cards(){
  return `<section id="sets"><div class="spread"><h2>Practice sets</h2>${link('progress',`${done(all)} of 67 answered <span class="meter"><i style="width:${100*done(all)/67}%"></i></span>`,'progress')}</div>
    <div class="sets">${sets.map(([path,name,total,time,ids],i)=>`<a class="set color${i}" href="#${path}">
      <span class="number">0${i+1}</span>${print(i)}
      <strong>${name}</strong><span>${total} <span class="dot">·</span> ${time}</span><span class="arr">${arrow}</span></a>`).join('')}</div></section>`
}
function lookup(){
  return `<section id="lookup" class="spread"><div><h2>Find a question</h2><p>Enter a book number from 001 to 165 to find both pages.</p></div>
    <form id="find"><label for="number" class="sr">Question number from 1 to 165</label>
    <div class="search">${searchIcon}<input type="text" inputmode="numeric" id="number" placeholder="e.g. 039" maxlength="3" required pattern="0*[1-9][0-9]*" title="Enter a question number from 1 to 165"><button class="primary">Look up</button></div></form></section><div aria-live="polite" id="found"></div>`
}
function bindLookup(){
  $('#find').onsubmit=e=>{
    e.preventDefault()
    const n=Number($('#number').value)
    if(!BOOK.pages[n]){$('#found').textContent='Enter a question number from 001 to 165.';return}
    const l=Math.ceil((n-8)/4)
    const name=n<9?'Diagnostic':n<129?`Lesson ${pad(l,2)} · ${lesson(l)} · ${['Opening question','Follow-up','Say why','Two days later'][(n-9)%4]}`:n<133?'Free-response walkthrough':n<162?'Timed multiple choice':'Timed free response'
    $('#found').innerHTML=`<div class="panel spread"><div><b>${name}</b><p>${pageNote(n)} · Solution starts on p. ${BOOK.pages[n][1]}</p></div>
    ${BOOK.items[n]?cta('q/'+n,'Practice question'):l<=30?link('q/'+(8+l*4),'Try the return question'):n>=162?link('frq','Free-response timer'):link('timed','Timed practice')}</div>`
    $('#found').scrollIntoView({block:'nearest'})
  }
}
function home(){
  main.innerHTML=`<section class="hero"><div>
    <div class="eyebrow"><span class="bullet"></span> AP® Precalculus</div>
    <h1>Project <em>5</em></h1>
    <p>The interactive companion to your workbook. Find your starting point and come back for a second attempt.</p>
    <div class="actions">${cta('diagnostic','Start diagnostic')}${link('find',searchIcon+'Find a question','plain')}</div>
    </div>${springMarkup()}</section>${cards()}${lookup()}`
  bindLookup()
  mountSpring(false)
}
function lab(){
  main.innerHTML=heading('Spring lab · Page 10','From circle to <em>wave.</em>','Predict what you’ll see when you turn the spring sideways. At which angle does one horizontal position give just one height?')+
  `<div class="lab">${springMarkup(true)}<div class="panel"><h2 id="shape"></h2><p id="explain"></p>
  <div class="actions">${[0,45,90].map(n=>`<button data-angle="${n}">${n}°</button>`).join('')}</div>
  <label class="spread" for="coils">Turns <output id="turns"></output></label><input type="range" id="coils" min="1" max="8" value="5">
  <details><summary>Why a sine wave?</summary><p>The wire follows (cos t, sin t, t) up to scale. From the end, you see (cos t, sin t). From the side, the horizontal axis follows t while height is still sin t. Every 2π gives another cycle.</p></details>
  ${link('q/100','Try Lesson 23 '+arrow,'plain')}</div></div>`
  mountSpring(true)
}
function lessons(){
  main.innerHTML=heading('Two days later','Revisit a <em>lesson.</em>','Choose a return question or set a date for two days after you study a lesson. You can practice early, too.')+
    `<div class="actions filters">${['All lessons','Due now','Unanswered'].map((s,i)=>`<button data-filter="${i}" aria-pressed="${!i}">${s}</button>`).join('')}</div><div id="list"></div>`
  function draw(i){
    $('#list').innerHTML=topics.map((title,index)=>{
      const nums=range(10,index*10+1).filter(n=>!i||(i===1?due(n):!state.answers[8+n*4]))
      return !nums.length?'':`<section class="unit"><h2>${title}</h2>${nums.map(n=>{
        const id=8+n*4
        return `<div class="row"><a href="#q/${id}"><b>${pad(n,2)}</b><span>${lesson(n)}<small>${pageNote(id)} · ${state.answers[id]?(right(id)?'Correct':'Review'):due(n)?'Due now':'Ready'}</small></span></a>
        <div class="dates"><input type="date" value="${state.dates[n]||''}" data-date="${n}" aria-label="Return date for lesson ${n}"><button data-soon="${n}" aria-label="Schedule lesson ${n} in two days">+2 days</button></div></div>`
      }).join('')}</section>`
    }).join('')||'<p class="panel">No lessons match this filter.</p>'
    document.querySelectorAll('[data-date]').forEach(el=>el.onchange=()=>{state.dates[el.dataset.date]=el.value;save();draw(i)})
    document.querySelectorAll('[data-soon]').forEach(el=>el.onclick=()=>{state.dates[el.dataset.soon]=today(2);save();draw(i)})
  }
  document.querySelectorAll('[data-filter]').forEach(el=>el.onclick=()=>{
    document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',b===el))
    draw(+el.dataset.filter)
  })
  draw(0)
}
function note(n){
  return `<label for="note">Mistake log</label><textarea id="note" rows="2" placeholder="What clue will you look for next time?">${escapeHTML(state.notes[n]||'')}</textarea>`
}
function bindNote(n){
  $('#note').oninput=e=>{state.notes[n]=e.target.value; save()}
}
function answer(n,picked,locked){
  const item=BOOK.items[n]
  return `<div class="problem">${item.prompt}</div>
  <div class="choices">${item.options.map((v,i)=>{
    const k='ABCD'[i]
    const cls=locked?(k===item.key?'correct':k===picked?'wrong':''):''
    return `<button class="choice ${cls}" data-letter="${k}" aria-pressed="${picked===k}" ${locked?'disabled':''}><b>${k}</b><span>${v}</span></button>`
  }).join('')}</div>`
}
function feedback(n,picked){
  const q=BOOK.items[n]
  return `<section class="feedback" tabindex="-1"><div class="eyebrow">Solution · p. ${BOOK.pages[n][1]}</div>
    <h2>${q.key===picked?'Correct.':picked?'You chose '+picked+'.':'Unanswered.'} The answer is ${q.key}.</h2>
    ${q.feedback[picked]?`<p><b>Choice ${picked}</b> · ${q.feedback[picked]}</p>`:''}
    <div class="solution">${q.solution}</div><p>Revisit ${q.lessons.map(l=>link('q/'+(8+4*l),'Lesson '+l+' · p. '+(25+l*4),'inline')).join(', ')}.</p>
    ${note(n)}</section>`
}
function guided(n){
  if(!BOOK.items[n])return go('practice')
  const group=n<9?diag:n<129?returns:set, idx=group.indexOf(n)
  const back=n<9?'diagnostic':n<129?'lessons':'timed'
  let picked=state.answers[n]?.choice, guess=state.answers[n]?.guess||false
  function show(locked){
    main.innerHTML=`<div class="read"><div class="spread">${link(back,'← '+(n<9?'Diagnostic':n<129?'All lessons':'Timed practice'),'inline')}<span>${idx+1} of ${group.length}</span></div>
      ${heading(group===returns?pageNote(n):(group===diag?'Diagnostic':'Multiple choice')+' · p. '+BOOK.pages[n][0],group===returns?lesson(idx+1):'Question '+pad(n))}
      <p class="tag">${BOOK.items[n].calculator?'Calculator':'No calculator'}</p>
      ${answer(n,picked,locked)}
      ${locked?feedback(n,picked):`<label class="check"><input type="checkbox" id="guess" ${guess?'checked':''}> I guessed this one</label>`}
      <div class="actions">${locked?`<button id="retry">Try again</button>${idx+1===group.length?cta('progress','Review progress'):cta('q/'+group[idx+1],'Next question')}`:'<button id="check" class="primary" disabled>Check answer</button>'}</div></div>`
    if(locked){
      bindNote(n)
      $('#retry').onclick=()=>{picked=null;guess=false;show(false);window.scrollTo(0,0)}
    }else{
      $('#check').disabled=!picked
      document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
        picked=b.dataset.letter
        document.querySelectorAll('.choice').forEach(el=>el.setAttribute('aria-pressed',el===b))
        $('#check').disabled=false
      })
      $('#check').onclick=()=>{
        state.answers[n]={choice:picked,guess:$('#guess').checked}
        save();show(true);$('.feedback').focus()
      }
    }
  }
  show(!!picked)
}

const modes={
  diagnostic:{name:'Diagnostic',ids:diag,time:20,text:'Eight questions, no calculator. Flag guesses so you can see which lessons to revisit, even if you get the answer right.'},
  timed:{name:'Timed practice',ids:set,time:65,text:'Try the 29 questions from Part A without a calculator. Mark any you want to revisit before you submit.'},
  a:{name:'Free response · Part A',ids:[162,163],time:35,text:'Use a graphing calculator and the questions on pages 202 and 203. Write your work on paper.'},
  b:{name:'Free response · Part B',ids:[164,165],time:35,text:'Put away the calculator and turn to pages 204 and 205. Write your work on paper.'}
}
function start(mode){
  const m=modes[mode]
  state.runs[mode]={end:Date.now()+60000*m.time,pos:0,choices:{},flags:{}}
  if(!BOOK.items[m.ids[0]])m.ids.forEach(n=>delete state.scores[n])
  save();go('run/'+mode)
}
function finish(mode){
  const r=state.runs[mode]
  r.finished=true
  if(mode==='timed'||mode==='diagnostic'){
    for(const n of modes[mode].ids){
      if(r.choices[n])state.answers[n]={choice:r.choices[n],guess:!!r.flags[n]}
    }
  }
  save()
}
function clockText(ms){
  const seconds=Math.max(0,Math.ceil(ms/1000))
  return pad(Math.floor(seconds/60),2)+':'+pad(seconds%60,2)
}
function startButton(mode){
  const r=state.runs[mode]
  return r?cta('run/'+mode,r.finished?'Review session':'Resume session'):`<button class="primary" data-start="${mode}">Start ${modes[mode].time} min ${arrow}</button>`
}
function bindStart(){
  document.querySelectorAll('[data-start]').forEach(b=>b.onclick=()=>start(b.dataset.start))
}
function picker(mode){
  const m=modes[mode]
  main.innerHTML=heading(mode==='diagnostic'?'Pages 17 to 27':'Pages 173 to 200',m.name,m.text)+
  `<div class="pair"><div class="panel"><h2>Guided</h2><p>Check one answer at a time. Get an explanation and the page to revisit.</p>
  ${cta('q/'+(m.ids.find(n=>!state.answers[n])||m.ids[0]),done(m.ids)?'Continue practice':'Practice now')}</div>
  <div class="panel lavender"><h2>On the clock</h2><p>The timer keeps running if you leave. Answers appear after submission or when time runs out.</p>
  ${startButton(mode)}</div></div>
  <section class="unit"><h2>Question list</h2>${buttons(m.ids)}</section>
  ${mode==='timed'?link('frq','Free-response timer '+arrow,'plain'):''}`
  bindStart()
}
function buttons(ids){
  return `<div class="numbers">${ids.map(n=>link('q/'+n,pad(n),'btn '+(state.answers[n]?(right(n)?'correct':'wrong'):''))).join('')}</div>`
}
function frq(){
  main.innerHTML=heading('Pages 201 to 212','Free response','Use your workbook and a sheet of paper. Start each 35-minute part separately, then check your work against the six points in each printed solution.')+
    `<div class="pair">${['a','b'].map((mode,i)=>`<div class="panel ${i?'lavender':''}"><h2>Part ${mode.toUpperCase()}</h2><p>${modes[mode].text}</p>${startButton(mode)}</div>`).join('')}</div>`
  bindStart()
}
function run(mode){
  const m=modes[mode],r=state.runs[mode],paper=mode==='a'||mode==='b'
  if(!Object.hasOwn(modes,mode)||!Object.hasOwn(state.runs,mode))return go('practice')
  if(r.finished)return results(mode)
  const n=m.ids[r.pos]
  main.innerHTML=`<div class="read">
  <div class="spread"><b>${m.name}</b><b id="clock" role="timer"></b></div>
  ${paper?heading('Questions '+m.ids.join(' and '),'Write on paper',m.text):`
    <div class="numbers">${m.ids.map((id,i)=>`<button data-pos="${i}" class="${r.choices[id]?'filled':''}" aria-pressed="${id===n}" aria-label="Question ${id}${r.flags[id]?', flagged':''}${r.choices[id]?', answered':''}">${i+1}${r.flags[id]?'•':''}</button>`).join('')}</div>
    <div class="spread"><b>${pageNote(n)}</b><span>No calculator</span></div>
    ${answer(n,r.choices[n],false)}
    <label class="check"><input type="checkbox" id="flag" ${r.flags[n]?'checked':''}> ${mode==='diagnostic'?'I guessed this one':'Flag for review'}</label>`}
  <div class="spread"><div class="actions">${paper?'':`<button data-pos="${r.pos-1}" ${!r.pos?'disabled':''}>Back</button><button class="primary" data-pos="${r.pos+1}" ${r.pos===m.ids.length-1?'disabled':''}>Next ${arrow}</button>`}</div>
  <button id="submit">${paper?'Finish part':'Submit set'}</button></div></div>`
  function checkTime(){
    if(Date.now()<r.end){
      $('#clock').textContent=clockText(r.end-Date.now())
      return true
    }
    if(modal.open)modal.close('cancel')
    finish(mode);render()
    return false
  }
  if(!checkTime())return
  tick=setInterval(checkTime,400)
  document.querySelectorAll('[data-pos]').forEach(b=>b.onclick=()=>{r.pos=+b.dataset.pos;save();render()})
  document.querySelectorAll('.choice').forEach(b=>b.onclick=()=>{
    if(!checkTime())return
    r.choices[n]=b.dataset.letter
    document.querySelectorAll('.choice').forEach(v=>v.setAttribute('aria-pressed',v===b))
    document.querySelector('[data-pos="'+r.pos+'"]').classList.add('filled')
    save()
  })
  if(!paper)$('#flag').onchange=e=>{r.flags[n]=e.target.checked;save();render()}
  $('#submit').onclick=()=>confirmAction('Finish now?',paper?'The clock will stop. Use the printed solutions to score your work.':`${m.ids.length-Object.keys(r.choices).length} unanswered. You won’t be able to change this attempt after submission.`,'Finish',()=>{finish(mode);render()})
}
function results(mode){
  const m=modes[mode],r=state.runs[mode],paper=mode==='a'||mode==='b'
  const score=()=>m.ids.reduce((a,n)=>a+(state.scores[n]||0),0)
  const missed=paper?[]:m.ids.filter(n=>r.choices[n]!==BOOK.items[n].key)
  const lessonsToTry=[...new Set([...missed,...m.ids.filter(n=>r.flags[n])].flatMap(n=>BOOK.items[n].lessons))]
  main.innerHTML=heading(m.name,paper?'Score your work':`${m.ids.length-missed.length} of ${m.ids.length} correct`,paper?'Check each point you earned in the book. Each question is worth six points.':'Open any question to see the explanation. Practice results do not predict an AP score.')+
    (paper?`<h2 id="score">${score()} of 12 points</h2>${m.ids.map(n=>`<div class="panel"><b>${pageNote(n)} · Solution p. ${BOOK.pages[n][1]}</b><div class="actions">${range(6).map(i=>`<label class="check"><input type="checkbox" data-point="${n}" value="${i}" ${r.points?.[n]?.[i]?'checked':''}> Point ${i}</label>`).join('')}</div></div>`).join('')}`:
    `${lessonsToTry.length?`<h2>Lessons to revisit</h2><p>Based on missed or flagged questions</p><div class="actions">${lessonsToTry.map(l=>link('q/'+(8+l*4),pad(l,2)+' · '+lesson(l))).join('')}</div>`:''}
    <section class="unit">${m.ids.map(n=>`<details><summary>Question ${pad(n)} · ${r.choices[n]===BOOK.items[n].key?'Correct':r.choices[n]?'Incorrect':'Unanswered'} ${r.flags[n]?'· Flagged':''}</summary>${answer(n,r.choices[n],true)}
    <h3>Answer ${BOOK.items[n].key} · p. ${BOOK.pages[n][1]}</h3><div class="solution">${BOOK.items[n].solution}</div>${link('q/'+n,'Practice again '+arrow,'plain')}</details>`).join('')}</section>`)+
    `<div class="actions">${paper?link('frq','Both parts'):link('progress','My progress')}<button id="new">New attempt</button></div>`
  document.querySelectorAll('[data-point]').forEach(b=>b.onchange=()=>{
    const n=b.dataset.point
    r.points??={}
    r.points[n]??={}
    r.points[n][b.value]=b.checked
    state.scores[n]=Object.values(r.points[n]).filter(Boolean).length
    save();$('#score').textContent=score()+' of 12 points'
  })
  $('#new').onclick=()=>confirmAction('Start another attempt?','This replaces the last timed session for this set. Your mistake log stays here.','Start timer',()=>start(mode))
}
function progress(){
  const misses=all.filter(n=>state.answers[n]&&(!right(n)||state.answers[n].guess))
  const recs=[...new Set(diag.filter(n=>misses.includes(n)).flatMap(n=>BOOK.items[n].lessons))]
  const entries=all.filter(n=>state.notes[n]?.trim())
  const upcoming=range(30).filter(n=>state.dates[n]&&!state.answers[8+n*4]).sort((a,b)=>state.dates[a].localeCompare(state.dates[b]))
  main.innerHTML=heading('My progress',done(all)+' of 67 answered',`${all.filter(right).length} correct on your latest submitted answers. Progress and notes stay in this browser. Online and extracted copies have separate storage.`)+
  `<div class="actions">${sets.map(([path,name,,,ids])=>link(path,`${name} · ${done(ids)} of ${ids.length}`)).join('')}</div>
  ${Object.keys(state.runs).map(mode=>`<p>${link('run/'+mode,modes[mode].name+' · '+(state.runs[mode].finished?'Review':'Resume'),'inline')}</p>`).join('')}
  ${recs.length?`<section class="unit"><h2>From your diagnostic</h2><div class="actions">${recs.map(l=>link('q/'+(8+l*4),pad(l,2)+' · '+lesson(l))).join('')}</div></section>`:''}
  <section class="unit"><h2>Missed or guessed</h2>${misses.length?buttons(misses):'<p>No questions to revisit yet.</p>'}</section>
  <section class="unit"><h2>Return dates</h2>${upcoming.map(l=>`<p>${link('q/'+(8+4*l),state.dates[l]+' · '+lesson(l)+(due(l)?' · Due':''),'inline')}</p>`).join('')}${link('lessons','Schedule a lesson '+arrow,'plain')}</section>
  <section class="unit"><h2>Mistake log</h2>${entries.map(n=>`<p>${link('q/'+n,pad(n),'inline')} · ${escapeHTML(state.notes[n])}</p>`).join('')||'<p>After checking an answer, write down the clue you want to remember.</p>'}</section>
  <button id="clear">Reset progress</button>`
  $('#clear').onclick=()=>confirmAction('Reset progress?','This clears all answers, return dates, sessions and notes for this companion in this browser. This cannot be undone.','Reset everything',()=>{state=fresh();save();render()})
}
function render(){
  if(modal.open)modal.close('cancel')
  const [path,id]=location.hash.slice(1).split('/')
  if(path==='main'&&main.children.length){main.focus();return}
  clearInterval(tick)
  for(const mode of Object.keys(state.runs)){
    const r=state.runs[mode]
    if(!r.finished&&Date.now()>=r.end)finish(mode)
  }
  const active=['home','lab','progress'].includes(path)?path:path?'practice':'home'
  document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'))
  switch(path){
    case 'practice':main.innerHTML=cards()+`<div class="actions space">${link('frq','Free-response timer '+arrow,'plain')}</div>`+lookup();bindLookup();break
    case 'find':main.innerHTML=lookup();bindLookup();break
    case 'lab':lab();break
    case 'lessons':lessons();break
    case 'diagnostic':case 'timed':picker(path);break
    case 'frq':frq();break
    case 'run':run(id);break
    case 'q':guided(Number(id));break
    case 'progress':progress();break
    default:home()
  }
  window.scrollTo(0,0)
  main.focus({preventScroll:true})
  if(path==='find')$('#number').focus()
}
$('.skip').onclick=e=>{e.preventDefault();main.focus()}
window.addEventListener('hashchange',render)
render()

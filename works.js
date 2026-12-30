// Reader navigation, bookmarks and passage comparisons.
(() => {
'use strict';
const data=window.ReaderWorks, keys=['globe','second'], byId=id=>document.getElementById(id);
const pane=byId('novelPane'), res=byId('paperPane'), paperTitle='The Question Behind the Question';
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const title=k=>data[k]?.title||({globe:'The Globe on the Plaque',second:'The Watch',paper:paperTitle})[k];
const link=(k,i)=>k==='paper'?'#research/read/'+i:'#novellas/'+k+'/'+i;
const remember={}, bmKey=k=>'rp.works.'+k+'.v1';
let current='',typeScale=0;
try{typeScale=Math.max(-1,Math.min(5,parseInt(localStorage.getItem('rp.works.size'))||0))}catch{}
function getMark(k){
 let m=remember[k];
 try{m=m||JSON.parse(localStorage.getItem(bmKey(k)))}catch{}
 if(m&&Number.isInteger(m.i)&&Number.isInteger(m.p)&&typeof m.sample==='string'&&data[k]?.sections[m.i-1]?.paragraphs[m.p]?.slice(0,80)===m.sample)return m;
}
function makeResume(k){
 const m=getMark(k);
 if(!m)return '';
 return `<div class="wk-resume"><a href="${link(k,m.i)}/p${m.p}">Resume · ${esc(data[k].sections[m.i-1].title)}</a><button data-clear="${k}" aria-label="Clear bookmark for ${esc(title(k))}">Clear</button></div>`;
}
function options(k){
 const w=data[k];
 if(!w)return '';
 return `<a class="wk-go" href="${link(k,1)}">${k==='paper'?'Read the paper':'Start reading'}</a>${w.pdf?`<a href="${esc(w.pdf)}" download>Download PDF</a>`:''}`;
}
const footer=(research=false)=>`<nav class="wk-foot" aria-label="More to explore">
<a href="#read/shelf">Stories</a>${research?'<a href="#novellas">Two Novellas, One Calendar</a>':'<a href="#research">The Question Behind the Question</a>'}<a href="#start">Where to start</a></nav>`;
function terms(w){
 if(!w.terms)return '';
 if(w===data.paper&&w.terms.endsWith('https://creativecommons.org/licenses/by/4.0/')){
  return '<p class="wk-meta"><a href="https://creativecommons.org/licenses/by/4.0/" rel="noreferrer">CC BY 4.0</a> · Credit Richard Porter, link to the paper and license, and indicate changes. <a href="reuse.html#paper">Reading and reuse</a></p>';
 }
 return '<p class="wk-meta">'+esc(w.terms)+' <a href="reuse.html#novellas">Reading and reuse</a></p>';
}
function research(){
 const w=data.paper;
 res.innerHTML=`<div class="wk-essay">
 <p class="wk-over">Research &nbsp; / &nbsp; A first-year retrospective</p>
 <h1>${title('paper')===paperTitle?'The Question<br><em>Behind the Question</em>':esc(title('paper'))}</h1>
 ${w?`<p class="wk-meta">${esc(w.byline)}${w.version?' · Version '+esc(w.version):''} · 29 December 2026</p>`:''}
 <div class="wk-quote"><p>When did the assistant become part of the question?</p></div>
 <p>A study of 460 Claude conversations finds an early example of curiosity about collaboration and asks why the year looks different when disputed cases are set aside.</p>
 ${w?`<div class="wk-links">${options('paper')}</div>${makeResume('paper')}${contents('paper',0)}
 ${terms(w)}`:'<p class="wk-meta">The white paper could not be loaded. Please reload the page.</p>'}
 <div class="wk-related"><h2>Follow a question</h2>
 <p class="wk-meta">The paper cites question numbers from the full research index. The 48 questions below are a separate selection for readers.</p>
 <a href="#universe/index/question">Browse the 48 selected questions</a>
 <a href="#universe/index/discipline">Explore the thinking disciplines</a>
 <a href="#count">Did every chapter of <i>Tokens</i> get shorter?</a>
 ${window.WorkBridges.links('paper')}</div>${footer(true)}</div>`;
}
function bookRow(k){
 const b=data[k], name=esc(title(k));
 return `<section class="wk-volume">
 <p class="wk-over">${k==='globe'?'With Zeno':'With Claude'}</p>
 <h2>${b?`<a href="${link(k,1)}">${name}</a>`:name}</h2>
 ${b?`<p class="wk-meta">${esc(b.byline)} · ${b.sections.length} chapter${b.sections.length===1?'':'s'}</p>
 <div class="wk-links">${options(k)}</div>${makeResume(k)}`:
 `<p class="wk-meta">The book could not be loaded. Please reload the page.</p>`}
 </section>`;
}
// A practice reading uses the two existing openings. It never makes claims
// about either new manuscript. Paired days require separate source records.
const rehearsal={
 day:'Practice',
 globe:{title:'Attended',url:'#read/s2-p1',excerpt:'You learn a shop from the floor. Forty-one years behind the paint counter at Kowalczyk’s and I could walk you to every low spot in that concrete blindfolded, because the low spots are where the spills went. Spilled paint finds its level the same as water does. It outlasts whatever knocked it over, and then it tells you where the floor was wrong all along.'},
 second:{title:'Hack',url:'#read/s3-p1',excerpt:'People ask me forty-one thousand questions a year. Eleven hundred are some version of how much time they get when somebody dies.\n\nThe answer is three days. Five if there’s travel. Policy 6.4 does not define somebody, so there is a chart. The chart ranks the people you might lose by how much of you the company believes each one takes.'}
};
const dated=data.days.length>0, both=keys.every(k=>data[k]), practice=!both;
function cut(s){
 const p=s.paragraphs.find(p=>!p.includes('\t'))||s.paragraphs[0];
 if(p.length<=500)return p;
 const end=p.slice(0,500).search(/[.!?][”"]?\s+[^.!?]*$/u);
 return (end>150?p.slice(0,end+1):p.slice(0,500).replace(/\s+\S*$/,''))+' …';
}
function pairs(){
 if(dated)return data.days;
 if(!both)return [rehearsal];
 return Array.from({length:Math.min(...keys.map(k=>data[k].sections.length))},(_,i)=>({
  day:'Section '+(i+1),...Object.fromEntries(keys.map(k=>[k,{excerpt:cut(data[k].sections[i]),section:i+1}]))
 }));
}
const rows=pairs();
function dayPicker(n){
 if(rows.length===1)return '';
 return `<nav class="wk-days" aria-label="${dated?'Paired days':'Section pairs'}">${rows.map((r,i)=>`<a href="#novellas/compare/${i+1}" ${i===n?'aria-current="step"':''}>${esc(r.day)}</a>`).join('')}</nav>`;
}
function collection(){
 pane.innerHTML=`<div class="wk-intro"><div>
 <p class="wk-over">Dimensional Authorship</p>
 <h1>Two Novellas,<br><em>One Calendar</em></h1>
 <p class="wk-lead">Twelve mornings, two stories, one chapter of each a day. Where can you hear the person who set both in motion?</p>
 <a class="wk-go" href="#novellas/compare/1">${practice?'Try a blind reading':'Compare the passages'}</a>
 <p class="wk-meta">${practice?'Practice with two stories from the shelf.':dated?'Read two passages before you see the titles. The notes contain spoilers.':'Compare section openings in order.'}</p></div>
 <img width="600" height="385" alt="The sun rises and the moon sets on opposite pages of an open book." src="almanac.svg"></div>
 <div class="wk-books">${keys.map(bookRow).join('')}</div>
 ${both?`<section class="wk-compass"><h2>${dated?'The calendar':'Side by side'}</h2>
 <p>${dated?'December 19–30, 2026. Richard Porter gave Zeno and Claude the same deadline and left both endings open. The records show different choices on offer. Pick a day to see what each writer did with an idea.':'These passages are paired by position in each book. They may have been written on different days.'}</p>${dayPicker(-1)||'<a href="#novellas/compare/1">Compare this pair</a>'}</section>`:''}
 ${footer()}`;
}
function contents(k,n){
 const w=data[k];
 if(w.sections.length<2)return '';
 return `<details class="wk-toc"><summary>Contents · ${w.sections.length} ${k==='paper'?'sections':'chapters'}</summary><nav aria-label="Sections of ${esc(w.title)}">${w.sections.map((s,i)=>`<a href="${link(k,i+1)}" ${i+1===n?'aria-current="page"':''}>${k==='paper'?(i+1)+'. ':''}${esc(s.title)}</a>`).join('')}</nav></details>`;
}
const paperHeads=new Set(["Why the distinction matters", "Archive selection", "From a user turn to a question", "When the rules were set", "What qualified on January 17", "Separate patterns within the combined outcome", "Counting questions separately", "What the filter changed", "What if the startup rule was a capability question?", "Both positive cases depended on eligibility", "When the follow-up stayed on the task", "Four grades and no question card", "Who set the criterion?", "What prompted a question about the assistant?", "Examining the method", "Did questions follow a consistent sequence?", "An alternative based on the immediate task", "What a count can conceal", "Evidence from a second platform", "Participant and AI contributions", "A prospective test"]);
function paperText(t,n){
 const safe=esc(t);
 if(n===9&&/^\[\d+\]/.test(t))return '<strong>'+safe+'</strong>';
 const notes=data.paper.sections[8]?.paragraphs||[];
 return safe.replace(/\[(\d+)\]|\b[Ss]ection ([1-9])\b/g,(phrase,note,section)=>{
  if(section&&data.paper.sections[+section-1])return '<a href="'+link('paper',section)+'">'+phrase+'</a>';
  const j=notes.findIndex(x=>x.startsWith('['+note+'] '));
  return j<0?phrase:'<a href="#research/read/9/p'+j+'" aria-label="Evidence note '+note+'">'+phrase+'</a>';
 });
}
function block(text,i,k,n){
 if(k==='paper'&&paperHeads.has(text))return '<h3 data-p="'+i+'">'+esc(text)+'</h3>';
 if(k==='paper'&&/^Table [1-6]\. /.test(text))return '<p class="wk-caption" data-p="'+i+'">'+esc(text)+'</p>';
 if(!text.includes('\t'))return `<p data-p="${i}">${k==='paper'?paperText(text,n):esc(text)}</p>`;
 const tableHint=k==='paper'?'<small class="wk-table-hint">Scroll across for more columns.</small>':'';
 const lines=text.split('\n'),row=(r,t)=>'<tr>'+r.split('\t').map(c=>'<' + t+(t==='th'?' scope="col"':'')+'>'+esc(c)+'</'+t+'>').join('')+'</tr>';
 return `<div class="wk-table" data-p="${i}" role="region" aria-label="${esc(lines[0].replaceAll('\t',' · '))}" tabindex="0">${tableHint}<table><thead>${row(lines[0],'th')}</thead><tbody>${lines.slice(1).map(r=>row(r,'td')).join('')}</tbody></table></div>`;
}
function read(k,n,anchor){
 const w=data[k],doc=k==='paper'?res:pane,sec=w.sections[n-1],length=w.sections.length;
 const back=k==='paper'?'#research':'#novellas',home=k==='paper'?'Research':'Two Novellas, One Calendar';
 document.title=sec.title+' · '+w.title;
 doc.innerHTML=`<article class="wk-reader">
 <a href="${back}" class="wk-return">${home}</a>
 <h1>${esc(w.title)}</h1><p class="wk-meta">${esc(w.byline)}${k==='paper'?'':k==='globe'?' · With Zeno':' · With Claude'}${w.version?' · Version '+esc(w.version):''}</p>
 ${contents(k,n)}
 <div class="wk-tools">
 <span>${n} / ${length}</span>
 <button data-type="-1" aria-label="Smaller text">A−</button><button data-type="1" aria-label="Larger text">A+</button>
 <button data-mark>Save place</button><output aria-live="polite"></output></div>
 <div class="wk-body"><h2>${k==='paper'?n+'. ':''}${esc(sec.title)}</h2>${sec.paragraphs.map((p,i)=>block(p,i,k,n)).join('')}</div>
 <nav aria-label="Continue reading" class="wk-links">
 ${n>1?`<a href="${link(k,n-1)}">Previous</a>`:''}
 ${n<length?`<a class="wk-go" href="${link(k,n+1)}">Next · ${esc(w.sections[n].title)}</a>`:`<a class="wk-go" href="${back}">Back to ${home}</a>`}
 </nav>
 ${terms(w)}
 <nav class="wk-foot" aria-label="Connections">${window.WorkBridges.links(k)}${w.pdf?`<a href="${esc(w.pdf)}" download>Download PDF</a>`:''}
 <a href="${back}">${home}</a></nav></article>`;
 const find=s=>doc.querySelector(s),blocks=Array.from(doc.querySelectorAll('[data-p]')),bar=find('.wk-tools');
 function currentBlock(){
  const top=Math.max(0,bar.getBoundingClientRect().bottom);
  const target=find('.wk-saved');
  // A short tail of the preceding paragraph may still show above a linked note.
  if(target){
   const y=target.getBoundingClientRect().top;
   if(y>=top-1&&y<=top+30)return target;
  }
  return blocks.find(p=>p.getBoundingClientRect().bottom>top+6)||blocks.at(-1);
 }
 function font(){
  find('.wk-body').style.setProperty('--lift',typeScale*.14+'rem');
  for(const b of bar.querySelectorAll('[data-type]'))b.disabled=b.dataset.type==='1'?typeScale>=5:typeScale<=-1;
 }
 font();
 bar.onclick=e=>{
  const t=e.target,p=currentBlock();
  if(t.dataset.type){
   const y=p.getBoundingClientRect().top;
   typeScale+=+t.dataset.type;font();window.scrollBy(0,p.getBoundingClientRect().top-y);
   try{localStorage.setItem('rp.works.size',typeScale)}catch{}
  }else if(t.hasAttribute('data-mark')){
   const m={i:n,p:+p.dataset.p,sample:sec.paragraphs[+p.dataset.p].slice(0,80)};
   remember[k]=m;
   try{localStorage.setItem(bmKey(k),JSON.stringify(m));find('output').textContent='Saved on this device.'}
   catch{find('output').textContent='Saved for this tab.'}
  }
 };
 if(/^p\d+$/.test(anchor||'')){
  const p=blocks[+anchor.slice(1)];
  // Let the route finish its reset. Resume even in a throttled or background tab.
  if(p)queueMicrotask(()=>{
   if(!p.isConnected)return;
   p.tabIndex=-1;p.classList.add('wk-saved');p.focus({preventScroll:true});
   const head=doc.parentElement.querySelector('.bar');
   p.style.scrollMarginTop=(head.offsetHeight+bar.offsetHeight+24)+'px';
   p.scrollIntoView({block:'start',behavior:'instant'});
  });
 }
}


let swap=Math.random()<.5;
function compare(n){
 const r=rows[n],flip=swap!==Boolean(n%2);
 const idx=flip?[...keys].reverse():keys, names=['A','B'];
 pane.innerHTML=`<div class="wk-pair">
 <a class="wk-return" href="#novellas">Two Novellas, One Calendar</a>
 <p class="wk-over">${practice?'Practice · Two openings from the shelf':esc(r.day)}</p>
 <h1>What sounds <em>familiar?</em></h1>
 <p class="wk-lead">What, if anything, feels like the work of the same person?</p>
 ${dayPicker(n)}
 <div class="wk-duet">${idx.map((k,i)=>`<section class="wk-sample"><h2>Passage ${names[i]}</h2><blockquote>${esc(r[k].excerpt)}</blockquote></section>`).join('')}</div>
 <form class="wk-choice">
 <label for="wk-note">Which words gave you that impression? <small>Optional</small></label>
 <textarea id="wk-note" autocomplete="off" rows="2" maxlength="1800" placeholder="A phrase, a rhythm, or no resemblance at all…"></textarea>
 <fieldset><legend>Which passage would you keep reading?</legend>
 <div>${['A','B','Both','Neither'].map((v,i)=>`<label><input type="radio" name="prefer" value="${i}" required><span>${v}</span></label>`).join('')}</div></fieldset>
 <div class="wk-links"><button type="submit" class="wk-go">${dated?'Reveal the day’s choices':'Reveal the stories'}</button>
 <button type="button" class="wk-text" id="wk-skip">Skip the vote</button></div>
 <p class="wk-meta">Your notes and pick stay on this page. They disappear when you leave.</p>
 </form><section id="wk-reveal" hidden></section></div>`;
 const form=pane.querySelector('form'),result=byId('wk-reveal');
 function reveal(vote){
  const option=form.querySelector('input:checked')?.value;
  const note=byId('wk-note').value.trim();
  result.hidden=false;form.hidden=true;
  result.innerHTML=`<h2 tabindex="-1">${dated?'Behind the choices':'The two stories'}</h2>
  ${note?`<p class="wk-reflection"><b>Your words</b> &nbsp;${esc(note)}</p>`:''}
  ${vote?`<p class="wk-meta">You chose ${['passage A','passage B','both passages','neither passage'][option]}.</p>`:''}
  <div class="wk-duet">${idx.map((k,i)=>{
   const part=r[k],dest=practice?part.url:link(k,part.section);
   return `<section class="wk-sample"><p class="wk-over">Passage ${names[i]}${practice?'':k==='globe'?' · With Zeno':' · With Claude'}</p>
   <h3><a href="${dest}">${esc(practice?part.title:title(k))}</a></h3>
   ${!practice?`<p class="wk-meta">${esc(data[k].sections[part.section-1].title)}</p>`:''}
   ${dated?`<dl><dt>What was chosen</dt><dd>${esc(part.choice)}</dd><dt>What changed</dt><dd>${esc(part.consequence)}</dd><dt>Source</dt><dd>${esc(part.source)}</dd></dl>`:''}
   <a class="wk-text" href="${dest}">Read in context</a></section>`;
  }).join('')}</div>
  ${practice?'<p class="wk-insight">Both narrators say “forty-one.” One counts years behind a counter. The other counts thousands of questions a year. Did the number catch your ear, or was it something else?</p>':
  `<p>${dated?'Both writers had a daily deadline and a choice of premises. What did you notice before you knew who wrote each passage?':'These are section openings. The calendar notes could not be loaded.'}</p>`}
  <div class="wk-links">${n+1<rows.length?`<a class="wk-go" href="#novellas/compare/${n+2}">Next pair</a>`:''}<button class="wk-text" id="wk-again">Read in reverse order</button><a href="#novellas">Back to the collection</a></div>`;
  const heading=result.querySelector('h2');heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
  byId('wk-again').onclick=()=>{swap=!swap;compare(n);pane.querySelector('h1').tabIndex=-1;pane.querySelector('h1').focus();scrollTo(0,0)};
 }
 form.onsubmit=e=>{e.preventDefault();reveal(true)};
 byId('wk-skip').onclick=()=>reveal(false);
}
for(const root of [res,pane])root.addEventListener('click',e=>{
 const k=e.target.dataset.clear;
 if(!k)return;
 delete remember[k];try{localStorage.removeItem(bmKey(k))}catch{}
 e.target.closest('.wk-resume').remove();root.querySelector('.wk-go')?.focus();
});
if(data.paper)document.querySelector('#start a[href="#research"] span').textContent=title('paper');
byId('calendarSearch').dataset.keywords=['daily stories','Zeno','Claude',title('globe'),title('second')].join(' ');
function open(level,parts){
 current=location.hash;
 const sub=parts[1],n=Number(parts[2]||1),k=level==='research'?'paper':sub;
 const isBook=k==='paper'?(level==='research'&&sub==='read'):keys.includes(k);
 if(isBook&&Number.isInteger(n)&&data[k]?.sections[n-1]){read(k,n,parts[3]);return}
 if(level==='research'){
  document.title=title('paper')+' · Research';research();return;
 }
 document.title='Two Novellas, One Calendar · Richard Porter';
 if(sub==='compare'&&Number.isInteger(n)&&rows[n-1])compare(n-1);
 else collection();
}
window.addEventListener('hashchange',()=>{
 if(!location.hash.startsWith('#novellas')&&pane.childElementCount)pane.replaceChildren();
 if(!location.hash.startsWith('#research')&&res.childElementCount)res.replaceChildren();
});
window.NewWorks={open,last:()=>current};
})();

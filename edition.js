(()=>{
const chapters=[["s6-p1", 1701, 1713], ["s6-p25", 766, 768], ["s6-p38", 755, 761], ["s6-p50", 549, 555], ["s6-p61", 496, 501], ["s6-p70", 489, 493], ["s6-p78", 389, 392], ["s6-p87", 348, 350], ["s6-p94", 338, 339], ["s6-p101", 213, 215], ["s6-p107", 69, 69], ["s6-p112", 69, 69], ["s6-p119", 29, 29]],scenes=[{"title":"The Orchard Stands Up","text":"At four the last post would go out from the closed station. Nell had one stamp left. The picking account showed six equal shares and nothing owing. She tucked it into her application for winter relief. The other envelope held a paper orchard that stood up when you opened the card. Her son would be six on Wednesday.","choices":[{"label":"The application for winter relief","outcome":"By supper the application was on its way. Nell stood the orchard on the kitchen table. She cut a gate in the fence and worked it back and forth with her thumbnail until it swung easily."},{"label":"The birthday card","outcome":"Nell posted the card and set out on foot for the county seat. At half past nine she eased the application through the slot in the office door. Going down the steps she held the banister with both hands."}]},{"title":"The Price of a Line","text":"At four the last post would go out from the closed station. Nell had one stamp left. On the sill beside her application for pruning work lay the envelope for the county paper. Picking pay unclaimed, six dollars. Nell Dyer, 9 Mill Lane. Ten words, just enough to fill the line she could afford.","choices":[{"label":"The application for pruning work","outcome":"Nell posted the application. At home she tried her shears on the apple tree. It took both hands to get through a water shoot as thin as her little finger. She sat down on the back step and loosened the nut."},{"label":"The notice for the county paper","outcome":"Nell sent the notice. After supper she went out to see how well the nine on her door showed up in the dark. From the gate it might have been a three. She fetched a rag and a saucer of vinegar."}]},{"title":"The Soprano Class","text":"At four the last post would go out from the closed station. Nell had one stamp left. The county show wanted singing entries sent to Hull and offers to judge vegetables to York. Nell had both envelopes ready. The soprano class and the onions were down for the same hour.","choices":[{"label":"The booking hall","outcome":"Nell posted the Hull envelope. In the booking hall she tried the last verse, letting the top note come out as thin as it pleased. By the time the van came she could do the verse in two breaths."},{"label":"Nell’s string bag","outcome":"Nell posted the York envelope. At home she found a soft spot at the neck of the big onion in her string bag. She pencilled six out of ten on the sheet music and put the good half in butter."}]},{"title":"Three Streets Apart","text":"At four the last post would go out from the closed station. Nell had one stamp left. The twins lived three streets apart now. If she put both birthday cards in one envelope, one son would have to call on the other. She let the thought sit a minute while she got her gloves off.","choices":[{"label":"The blank half of Len’s card","outcome":"In Len’s card she added, Give your brother his when you see him. She struck out when you see him and wrote on Tuesday. The flap only just held. She got it into the box by four."},{"label":"The bus timetable in the porch","outcome":"The Sunday bus went as far as Arthur’s flats. She posted Len’s card and took the bus. At Arthur’s door she fed the envelope halfway through the slot, then pulled it back and knocked."}]},{"title":"The Fare Home","text":"At four the last post would go out from the closed station. Nell had one stamp left. She read the December picking account again. Six equal shares paid in full. Balance due $0. She crossed out a line in her letter. “I’ll let you know when they settle up.” The two dollars in her letter to her sister were also her bus fare home.","choices":[{"label":"The postbox on the platform","outcome":"Nell let the letter go with both dollars in it. A mile down the road she stopped to tie the handles of her bag together with her scarf. It rode quite comfortably now in the small of her back."},{"label":"The blank side of the account","outcome":"Nell kept the fare and wrote a fresh letter on the back of the account. She folded it figures out and posted it. On the bus she wished she’d put a little cross beside that zero for a kiss."}]},{"title":"The December Pick","text":"At four the last post would go out from the closed station. Nell had one stamp left. The December picking account showed $6 held for a picker listed as unknown. On the sill of the ticket window she laid out a notice for the county weekly and a letter asking the packing shed for the December weigh slips.","choices":[{"label":"The notice for the weekly","outcome":"Nell put her home number in the notice and posted it. That evening she tried saying “Picking office” into the receiver. It sounded grand for a kitchen. She tried again with just her name."},{"label":"The letter to the packing shed","outcome":"She posted the letter. That evening she cut a divider from a cereal box to hold a place for the slips in the picking file. She put it ahead of A and wrote $6 on the tab."}]}];
const get=id=>document.getElementById(id),query=get('searchHub'),start=get('start'),post=get('post'),counts=get('counts');
const normalize=s=>s.toLowerCase().replace(/[’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function filter(){
 const terms=normalize(query.value).split(' ');let total=0;
 start.querySelectorAll('.ways10,.shortcut,.shelf10,.repos').forEach(group=>{
  let num=0;
  for(let el of group.children){
   const row=normalize(el.innerText+' '+(el.dataset.keywords||'')+' '+(el.getAttribute('href')||el.querySelector('a')?.getAttribute('href')||'')+' '+el.textContent);
   el.hidden=!terms.every(t=>row.includes(t));if(!el.hidden)num++;
  }
  group.hidden=!num;let head=group.previousElementSibling;
  if(head.tagName==='H3')head.hidden=!num;
  total+=num;
 });
 start.querySelector('.edition').hidden=!!query.value;
 get('searchNote').textContent=query.value?(total?total+(total===1?' match':' matches'):'No matches. Try a shorter phrase or clear the search.'):'';
}
query.addEventListener('input',filter);
const picks=Array(6).fill(null);
const escapeText=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function printScene(n,k){
 const c=scenes[n],seen=picks.filter(v=>v!==null).length;
 if(k!==null)picks[n]=k;
 let step='<nav class="dates10" aria-label="Choose a scene">'+scenes.map((item,j)=>'<a href="#station/'+(j+1)+'" '+(j===n?'aria-current="step"':'')+' aria-label="'+(j+1)+'. '+item.title+(picks[j]!==null?', played':'')+'">'+(j+1)+(picks[j]!==null?' ✓':'')+'</a>').join('')+'</nav>';
 let question='<p>'+escapeText(c.text)+'</p><p class="press">What goes in the post?</p>';
 let options=c.choices.map((v,i)=>'<a class="letter" href="#station/'+(n+1)+'/'+(i+1)+'">'+escapeText(v.label)+'</a>').join('');
 if(k!==null){
  picks[n]=k;
  let next=picks.findIndex((p,i)=>p===null&&i>n);if(next<0)next=picks.indexOf(null);
  question='<p class="press">Sent · '+escapeText(c.choices[k].label)+'</p><p>'+escapeText(c.choices[k].outcome)+'</p>';
  options='<div class="shortcut"><a href="#station/'+(n+1)+'">Choose again</a><a href="#station/'+(n+1)+'/'+(2-k)+'">Try the other ending</a></div>'+(next<0?'<p>All six letters have gone out. Which choice was hardest to make?</p><a class="stamp10" href="#play">Back to Play</a>':'<a class="stamp10" href="#station/'+(next+1)+'">Next scene</a>');
 }
 post.innerHTML=step+'<div class="leaf10"><h3 tabindex="-1">'+escapeText(c.title)+'</h3>'+question+options+'</div>';
 if(k!==null)post.querySelector('[aria-current]').textContent=(n+1)+' ✓';
}
function chart(kind){
 const values=chapters.map(c=>c[kind]),top=Math.max(...values);
 const good=values.slice(1).filter((n,i)=>n<values[i]).length;
 counts.innerHTML='<div class="methods"><button aria-pressed="'+(kind===1)+'" data-unit="1">Words</button><button aria-pressed="'+(kind===2)+'" data-unit="2">Space-separated</button></div><p class="method10">'+(kind===1?'Words include numbers. Internal hyphens and apostrophes keep a word together.':'Each group of characters between spaces or line breaks counts once, even a lone dash.')+' Both counts omit headings and editorial notes.</p><div class="plot" aria-label="Lengths by chapter">'+values.map((n,i)=>'<a class="measure '+(n>=values[i-1]?'tie':'')+'" href="#read/'+chapters[i][0]+'"><span>Ch. '+(i+1)+'</span><i><span style="width:'+n/top*100+'%"></span></i><b>'+n.toLocaleString('en-US')+'</b></a>').join('')+'</div><p class="result10" aria-live="polite"><em>'+good+' of 12</em> transitions get shorter. Chapters <a href="#read/s6-p107">11</a> and <a href="#read/s6-p112">12</a> tie at 69 under either count.</p>';
}
counts.addEventListener('click',e=>{if(e.target.dataset.unit){let u=e.target.dataset.unit;chart(+u);counts.querySelector('[data-unit="'+u+'"]').focus({preventScroll:true})}});
window.routes10=(level,parts)=>{
 const index=Number(parts[1]),after=el=>requestAnimationFrame(()=>{el.focus({preventScroll:true});el.scrollIntoView({block:'center'})});
 if(level==='station'){
  const n=Number.isInteger(index)&&index>=1&&index<=6?index-1:0;
  printScene(n,['1','2'].includes(parts[2])?Number(parts[2])-1:null);
  if(parts[1])after(post.querySelector('h3'));
 }
 if(level==='count')chart(1);
 if(level==='tools'){
  const group=[...document.querySelectorAll('#tools .pick details')];
  if(group[index]){group.forEach((el,i)=>el.open=i===index);after(group[index].querySelector('summary'))}
 }
 if(level==='start'){query.value='';filter()}
};

})();
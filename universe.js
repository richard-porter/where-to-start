/* v11 · Reader edition of the map. */
(()=>{
'use strict';
const root='#universe',href=i=>root+'/'+encodeURIComponent(i), el=id=>document.getElementById(id);
const f=n=>n.toLocaleString('en-US'),esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const fold=s=>s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f’']/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const names={word:'Word',song:'Song',concept:'Concept',discipline:'Discipline',question:'Question',story:'Story',experiment:'Experiment',project:'Project',tool:'Tool',person:'Person',memory:'Memory',detour:'Detour'};
const labels={...Object.fromEntries(Object.entries(names).map(([k,v])=>[k,v+'s'])),story:'Stories',memory:'Memories',person:'People'};
const portals=['word','song','concept','discipline','question'], starters=['wgrandfather','c1195','unintended-consequences','CF','Q-741'];
const types={text:'In the text',cue:'Jukebox cue',review:'Discipline review',reading:'Story interpretation',related:'Question Bank',index:'Project record',pair:'Suggested pairing',named:'Named reference',same:'Title match',game:'Six Degrees',jukebox:'Jukebox',pick:'Jukebox pairing',interpret:'Suggested link',match:'Word match'};
const rank=Object.keys(types), has=(obj,k)=>Object.hasOwn(obj,k);
const reasonsFor=(rs,mode)=>mode==='recorded'?rs.filter(([c])=>!['match','reading','interpret','named','same'].includes(c)):mode==='substance'?rs.filter(([c,v])=>!['same','match','cue'].includes(c)&&!/(^“|proximity|neighbors| apart$|Title word|Same title|Title variant)/i.test(v)):rs;
function graph(data){
 const N=data.nodes,ids=Object.keys(N),edges=data.edges,A=new Map(ids.map(i=>[i,new Map()]));
 const by=Object.fromEntries(Object.keys(names).map(t=>[t,ids.filter(i=>N[i][0]===t)]));
 for(const [a,b,rs] of edges){
  rs.sort((r,s)=>rank.indexOf(r[0])-rank.indexOf(s[0]));
  A.get(a).set(b,rs);A.get(b).set(a,rs);
 }
 function walk(sources,mode='all',target){
  let queue=sources.slice(),parent=new Map(queue.map(k=>[k,null])),dist=new Map(queue.map(k=>[k,0]));
  for(const i of queue){
   if(i===target)break;
   for(const [j,rs] of A.get(i)){
    if(!parent.has(j)&&reasonsFor(rs,mode).length){queue.push(j);parent.set(j,i);dist.set(j,dist.get(i)+1)}
   }
  }
  return {dist,parent};
 }
 function path(a,b,mode){
  const {parent}=walk([a],mode,b);if(!parent.has(b))return [];
  const p=[];for(let i=b;i;i=parent.get(i))p.push(i);
  return p.reverse();
 }
 function coverage(mode){
  const spans=portals.map(k=>walk(by[k],mode).dist);
  const depths=ids.map(i=>Math.max(...spans.map(d=>d.get(i)??Infinity)));
  const counts=[1,2,3,4,5,6].map(n=>depths.filter(k=>k<=n).length);
  return {counts,depths,all:depths.filter(Number.isFinite).length,isolated:ids.filter((_,j)=>!isFinite(depths[j]))};
 }
 const search=new Map(ids.map(i=>[i,fold(i+' '+N[i][1]+' '+N[i][2]+' '+N[i][3]+' '+names[N[i][0]]+' '+(N[i][0]==='discipline'?'thinking':'')+' '+(i==='CF'?'what if':'')+' '+(i==='wgrandfather'?'grandpa':'')+' '+(i==='ST'?'steel man':'')+' '+(i==='perspective'?'culture point of view experience':'') )]));
 function find(query,items=ids){
  const term=fold(query),bits=term.split(' ');
  if(!term)return items;
  const exact=term.replace(/^q\s*0*(\d+)$/,(_,s)=>'q '+s.padStart(3,'0'));
  const result=[[],[],[],[],[]];
  for(const i of items){
   const key=fold(i),n=fold(N[i][1]);
   if(key===exact||n===term)result[0].push(i);
   else if(bits.every(s=>search.get(i).includes(s)))result[n.startsWith(term)?1:n.includes(term)?2:bits.every(s=>n.includes(s))?3:4].push(i);
  }
  return result.flat();
 }
 return {N,A,by,edges,ids,counts:data.counts,walk,path,coverage,find};
}
if(typeof module!=='undefined'&&module.exports){module.exports={graph,reasonsFor};return}
let G,N,A,by,loading,loc=root,prior='',trail=[],current='',seq=0;
const title=i=>N[i][1],type=i=>N[i][0],link=(i,s=title(i))=>'<a href="'+href(i)+'">'+esc(s)+'</a>';
const count=(n,noun)=>f(n)+' '+noun+(n===1?'':'s');
const hint=i=>[type(i)==='question'?i:names[type(i)],N[i][2]].filter(Boolean).join(' · ');
const url=(i)=>href(i);
const uPage=()=>el('u-page');
function name(i){return (type(i)==='question'?i+' · ':'')+title(i)}
const svg=(d,w=24)=>'<svg width="'+w+'" height="'+w+'" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const glyphs=[
 '<path d="M4 26 14 5h2l10 21M8 19h14M2 26h7m12 0h8"/>',
 '<path d="M10 24V8l17-4v16M10 13l17-4"/><ellipse cx="6.5" cy="24" rx="3.7" ry="3" transform="rotate(-20 6.5 24)"/><ellipse cx="23.5" cy="20" rx="3.7" ry="3" transform="rotate(-20 23.5 20)"/>',
 '<circle cx="11" cy="19" r="9"/><circle cx="21" cy="19" r="9"/><circle cx="16" cy="10.5" r="9"/>',
 '<path d="M16 4 28 11v12l-12 6-12-6V11Z M4 11l12 6 12-6M16 29V17M16 4v7M4 23l7-4m17 4-7-4"/><circle cx="16" cy="16" r="3"/>',
 '<path d="M8 11c0-10 17-10 16 0 0 6-9 5-9 11"/><circle cx="15" cy="27" r="1.2" fill="currentColor"/>',
 '<path d="m16 2 3.6 10.4L30 16l-10.4 3.6L16 30l-3.6-10.4L2 16l10.4-3.6Z"/><path d="m5 3 4 4m18 18 3 3m-26 0 3-3M25 7l4-4"/>'
];
const searchIcon=svg('<circle cx="13" cy="13" r="9"/><path d="m20 20 8 8"/>');
const R=183,xy=(k,r)=>[Math.sin(k*Math.PI/3)*r,-Math.cos(k*Math.PI/3)*r].map(t=>Number(t.toFixed(2)));
const pts=r=>Array.from({length:6},(_,k)=>xy(k+.5,r)).join(' ');
const ring=(r,fill,stroke='none',s=1)=>'<polygon points="'+pts(r)+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+s+'"/>';
const rep=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const group=(x,y,s)=>'<g transform="translate('+x+' '+y+')">'+s+'</g>';
const hue=['#235d5c','#a64329','#876125','#43577c','#526a42','#80425b'];
const tint=['#d6e6dd','#f4d8c6','#f2e3bd','#dee4ec','#e1e7ce','#f2dbe0'];
function flower(r,c){
 return ring(r,'none',c,r*.023)+rep(6,j=>group(...xy(j,.57*r),ring(.28*r,'none',c,r*.024)+ring(.108*r,c)))+ring(.26*r,c);
}
function splitLabel(str,len=11){
 const words=str.split(' '),lines=[''];
 for(const w of words){
  let t=lines.length-1;
  if(lines[t]&&lines[t].length+1+w.length>len)lines.push(w);else lines[t]+=(lines[t]?' ':'')+w;
 }
 if(lines.length>3){lines.length=3;lines[2]=lines[2].slice(0,9)+'…'}
 return lines.map(x=>x.length>13?x.slice(0,11)+'…':x);
}
function drawing(center='',around=[]){
 const home=!center;
 const nodes=home?[...starters,'random']:around;
 const tone=i=>i==='random'?5:Math.max(0,portals.includes(type(i))?portals.indexOf(type(i)):5);
 function glyph(i,mid=false){
  const isRand=i==='random',col=mid?'#f8d09e':hue[tone(i)];
  const which=mid?'#universe':isRand?'#universe/random':url(i);
  const caption=isRand?'Surprise me':home?names[type(i)]:type(i)==='question'?i:title(i);
  const lines=i==='CF'?['Counter-','factual','reasoning']:splitLabel(caption,12);
  const size=Math.min(lines.length===3?22:28,269/Math.max(...lines.map(l=>l.length)));
  const display=!mid&&home, kind=mid?'Universe':isRand?'Random':names[type(i)];
  const disc=mid?'#173b42':tint[tone(i)];
  return '<a class="u-gem" href="'+which+'" tabindex="0" aria-label="'+esc(mid?'Return to all five ways':isRand?caption:kind+' · '+name(i))+'"><title>'+esc(mid?'All five ways':isRand?caption:name(i))+'</title>'+
   ring(100,'#fbf9f3')+ring(95,disc,col,1.35)+
   '<g opacity=".44">'+rep(6,k=>group(...xy(k,72),flower(9,col)))+'</g>'+
   ring(89,'none',col,.52)+
   (display?'<g transform="translate(-15 -38) scale(.94)" style="color:'+col+'" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none">'+glyphs[tone(i)]+'</g>':
    '<text y="'+(-13-lines.length*9)+'" class="u-tiny" fill="'+col+'">'+esc(mid?'Now here':type(i)==='question'?'Question':kind)+'</text>')+
   lines.map((l,j)=>'<text y="'+((display?19:15)+(j-(lines.length-1)/2)*(size*.99))+'" fill="'+(mid?'#fff8e8':'#132f35')+'" font-size="'+size+'">'+esc(l)+'</text>').join('')+
   (display&&!isRand?'<text y="41" class="u-amt" fill="'+col+'">'+f(by[type(i)].length)+'</text>':'')+ring(97,'transparent','transparent',4)+'</a>';
 }
 const spokes=rep(6,j=>'<path d="M0 0L'+xy(j,312)+'" stroke="#698480" stroke-width=".65"/>');
 let centerArt=home?'<a class="u-gem" href="#universe/index" aria-label="Browse all entries"><title>Browse all entries</title>'+ring(100,'#fbf9f3')+ring(95,'#153940')+ring(88,'none','#dbb57e')+
   rep(36,j=>'<path d="M0 -33V-'+(j%3?48:62)+'" stroke="#f4c882" stroke-width="'+(j%3?1:2.3)+'" transform="rotate('+j*10+')"/>')+
   '<circle r="26" fill="#f1ac66"/><circle r="21" fill="none" stroke="#153940" stroke-width="1.3"/>'+flower(15,'#153940')+ring(96,'transparent')+'</a>':glyph(center,true);
 return '<svg class="u-rose" viewBox="-332 -301 664 602" role="group" aria-label="'+(home?'Five ways into the universe and a surprise':'Connections to '+esc(name(center)))+'" text-anchor="middle">'+
  '<g fill="none" stroke="#6c8983"><circle r="291" stroke-opacity=".32"/><circle r="278" stroke-dasharray="1 5"/><circle r="184" opacity=".32"/>'+ring(318,'none','#95aaa0',.9)+ring(308,'none','#95aaa0',.5)+spokes+
  rep(6,j=>group(...xy(j+.5,302),flower(19,hue[j])))+
  rep(72,j=>'<path d="M0 -290V-'+(j%6?284:279)+'" transform="rotate('+j*5+')" opacity=".5"/>')+'</g>'+
  rep(6,k=>group(...xy(k,R),nodes[k]?glyph(nodes[k]):'<g opacity=".3">'+flower(78,'#799187')+'</g>'))+centerArt+'</svg>';
}
function header(s){return '<p class="u-kicker">'+s+'</p>'}
function ticker(){
 return '<div class="u-ruler"><span><b>'+f(G.ids.length)+'</b> entries</span><span><b>'+f(G.edges.length)+'</b> connections</span><a href="#universe/coverage">How we counted</a></div>';
}
function search(place='Search the universe',id='u-query',value=''){
 return '<label class="u-search">'+searchIcon+'<input aria-label="'+esc(place)+'" placeholder="'+esc(place)+'" type="search" id="'+id+'" autocomplete="off" value="'+esc(value)+'"></label>';
}
function landing(){
 uPage().innerHTML='<div class="u-hero"><div class="u-intro">'+header('The connection map · v12')+
   '<h1>Five ways in.<br><em>One universe.</em></h1>'+
   '<p class="u-lead">Pick a hexagon. Each choice becomes the center of a new map.</p><a class="p-try" href="#universe/prism/s8">Take the prism detour</a></div>'+
   '<div class="u-figure">'+drawing()+'</div>'+
   '<div class="u-lookup">'+search('Search titles, words or questions')+
   '<div id="u-results" aria-live="polite"></div><div class="u-examples"><p>Try a starting point</p>'+
   starters.map((i,k)=>'<a href="'+url(i)+'"><span style="color:'+hue[k]+'">'+svg(glyphs[k],19)+names[type(i)]+'</span><b>'+esc(k===4?'Q-741 · Would I have challenged it?':title(i))+'</b></a>').join('')+'</div></div></div>'+ticker()+
   '<section class="u-trips">'+header('Paths worth taking')+
   '<div><a href="#universe/path/Q-641/Q-006">Baseball meets time travel</a><a href="#universe/path/c1195/s8">Little Willow to Alien Easter</a><a href="#universe/perspective">Whose perspective is missing?</a></div></section>';
 const input=el('u-query');
 input.oninput=()=>{const q=input.value.trim();const rr=G.find(q);
 el('u-results').innerHTML=q?'<div class="u-pop">'+rows(rr.slice(0,6))+(rr.length>6?'<a class="u-more" href="#universe/index/all/'+encodeURIComponent(q)+'">All '+f(rr.length)+' matches</a>':'')+'</div>':'';
 };
 input.onkeydown=e=>{if(e.key==='Enter'&&input.value.trim())location.hash=href('index')+'/all/'+encodeURIComponent(input.value.trim())};
}
function rows(list,make=url){
 return list.length?list.map(i=>'<a class="u-item" href="'+make(i)+'"><small>'+esc(hint(i))+'</small><span>'+esc(title(i))+'</span></a>').join(''):'<p class="u-empty">No matches. Try fewer words or another category.</p>';
}
function tabs(list,t,stat){
 return list.map(([id,n])=>'<button data-filter="'+id+'" aria-pressed="'+(id===t)+'">'+esc(n)+(stat?' <span>'+f(stat[id])+'</span>':'')+'</button>').join('');
}
function index(t,q=''){
 if(!has(names,t))t='all';
 const options=[['all','All'],...Object.entries(labels)];
 uPage().innerHTML='<section class="u-sheet">'+header('The universe')+'<h1>Index</h1>'+search('Search the index','u-query',q)+'<div class="u-tabs" id="u-categories"></div><div id="u-catalog"></div></section>';
 const input=el('u-query');
 let n=36,shown;
 function refresh(){
  let a=G.find(input.value),stats={all:a.length};for(const [k] of Object.entries(names))stats[k]=0;
  a.forEach(i=>stats[type(i)]++);if(t!=='all')a=a.filter(i=>type(i)===t);
  if(!input.value.trim()&&t!=='question')a=[...a].sort((i,j)=>title(i).localeCompare(title(j),'en'));
  shown=a;
  el('u-categories').innerHTML=tabs(options,t,stats);
  el('u-catalog').innerHTML='<p class="u-note" role="status">'+f(a.length)+(a.length===1?' entry':' entries')+(t==='question'?' · Selection from edition 42 · Edited for privacy':'')+'</p><div class="u-grid">'+rows(a.slice(0,n))+'</div>'+(n<a.length?'<button class="u-more" id="u-next">Show more</button>':'');
  const more=el('u-next');if(more)more.onclick=()=>{n+=36;refresh();el('u-catalog').querySelectorAll('.u-item')[n-36]?.focus()};
 }
 input.oninput=()=>{n=36;refresh();history.replaceState(null,'','#universe/index/'+t+'/'+encodeURIComponent(input.value));loc=location.hash};
 input.onkeydown=e=>{if(e.key==='Enter'&&shown.length)location.hash=url(shown[0])};
 el('u-categories').onclick=e=>{const b=e.target.closest('[data-filter]');if(!b)return;
  t=b.dataset.filter;n=36;refresh();el('u-categories').querySelector('[aria-pressed=true]').focus({preventScroll:true});
  history.replaceState(null,'','#universe/index/'+t+'/'+encodeURIComponent(input.value));loc=location.hash;
 };
 refresh();
}
function evidence(rs,full=true){
 const [code,reason]=rs[0];
 const anchors=Array.from(new Set(rs.flatMap(r=>r[2]||[])));
 const sub=rs.slice(1).filter(([k,v])=>v!==reason);
 const line=(c,v)=>'<b>'+esc(types[c])+'</b> · '+esc(c==='pair'?v.replace(/^Passage pairing · /,''):c==='jukebox'&&v==='Jeff Lynne'?'Shared credit for Jeff Lynne':v);
 return '<div class="u-reason">'+line(code,reason)+'</div>'+
 (full&&sub.length?'<details class="u-alt"><summary>'+count(sub.length,'other reason')+'</summary>'+sub.map(([k,v])=>'<p>'+line(k,v)+'</p>').join('')+'</details>':'')+
 (full&&anchors.length?'<details class="u-pass"><summary>'+(anchors.length===1?'See passage':'See '+count(anchors.length,'passage'))+'</summary>'+anchors.map((h,n)=>'<div><p>'+wordExcerpt(h)+'</p><a href="#read/hit'+h+'">Read in '+esc(library[catalog.hits[h][0]].title)+'</a></div>').join('')+'</details>':'');
}
function choices(i){
 const groups={},sort=['story','discipline','concept','experiment','question','project','song','word','tool','memory','detour','person'];
 const score=j=>{const rc=A.get(i).get(j),k=rc[0][0];return (k==='same'?-4:rank.indexOf(k))+(rc.some(r=>r[0]==='pair')?-12:0)};
 const all=[...A.get(i).keys()].sort((a,b)=>score(a)-score(b));
 for(const j of all)(groups[type(j)]??=[]).push(j);
 if(groups.word?.includes('wgrandfather'))groups.word.sort((a,b)=>Number(b==='wgrandfather')-Number(a==='wgrandfather'));
 const keys=sort.filter(t=>groups[t]);
 // Interleave sources so a very common word cannot bury all the other routes.
 const group=keys.slice().sort((u,v)=>score(groups[u][0])-score(groups[v][0]));
 const mixed=[];for(let x=0;mixed.length<all.length;x++)for(const k of group)if(groups[k][x])mixed.push(groups[k][x]);
 return {all:mixed,...groups};
}
function nearest(i){
 const todo=[i],visited=new Set(todo),found=new Map(),depth=new Map([[i,0]]);
 for(const node of todo){
  if(portals.includes(type(node))&&!found.has(type(node)))found.set(type(node),node);
  if(found.size===5)break;
  const adjacent=[...A.get(node).keys()];
  // Prefer specific editorial examples over generic high-frequency word hits on a tie.
  adjacent.sort((a,b)=>Number(starters.includes(b))-Number(starters.includes(a)));
  for(const j of adjacent)if(!visited.has(j)){
   todo.push(j);visited.add(j);depth.set(j,depth.get(node)+1);
  }
 }
 if(found.size<2)return '';
 return '<details class="u-nearest"><summary>Nearest in all five categories</summary>'+
  portals.map(t=>{
   const j=found.get(t),n=depth.get(j);
   return '<a href="'+(n?href('path')+'/'+encodeURIComponent(i)+'/'+encodeURIComponent(j):'#universe/index/'+t)+'"><small>'+names[t]+'</small><span>'+esc(t==='question'?j:title(j))+'</span><small>'+(n?count(n,'step'):'Here')+'</small></a>';
  }).join('')+'</details>';
}
function detail(i){
 const [t,n,sub,description,source,status]=N[i];
 const groups=choices(i);
 const options=Object.keys(groups).map(k=>[k,k==='all'?'All':labels[k]]);
 const from=prior&&A.get(i).get(prior);
 const picked=from?'<div class="u-came">From '+link(prior,type(prior)==='question'?prior:title(prior))+' · '+esc(from[0][1])+'</div>':'';
 const intro={matched:'Both readings assigned the same set of disciplines.',adjudicated:'The readings differed. The reviewed set is shown.',pending:'Awaiting discipline review. Related questions are available.',unassigned:'Reviewed without a discipline assignment.'};
 const cta=t==='story'?'Read the story':t==='song'?'Open in Jukebox':t==='word'?'Read first occurrence':source.startsWith('https:')?'View on GitHub':t==='tool'?'Try the tool':'Open source';
 const open=source?'<a class="u-go" href="'+esc(source)+'" '+(source.startsWith('https:')?'target="_blank" rel="noopener noreferrer"':'')+'>'+cta+'</a>':'';
 const hasCode=t==='discipline'&&groups.question?.some(q=>A.get(i).get(q).some(r=>r[0]==='review'));
 const facts=t==='question'?'<p class="u-note">'+intro[status]+' <span>Edited for privacy.</span></p>':t==='discipline'&&!hasCode?'<p class="u-note">No selected question received this code. Links to other work are editorial readings.</p>':'';
 const crumb=trail.slice(-4,-1).map(j=>link(j,type(j)==='question'?j:title(j))).join('<i> / </i>');
 uPage().innerHTML='<div class="u-trail"><a href="#universe">Five ways in</a>'+(crumb?'<i> / </i>'+crumb:'')+'<i> / </i><strong>'+esc(t==='question'?i:n)+'</strong></div>'+
  '<div class="u-detail"><div class="u-focus">'+header('<a href="#universe/index/'+t+'">'+names[t]+'</a>'+(t==='question'?' · '+i:''))+
  '<h1 class="'+(n.length>55?'u-extended':n.length>20?'u-long':'')+'">'+esc(n)+'</h1>'+
  '<p class="u-sub">'+esc(sub)+'</p>'+(description?'<p class="u-body">'+esc(description)+'</p>':'')+facts+picked+
  '<div class="u-acts">'+open+'<a href="#universe/prism/'+encodeURIComponent(i)+'">Try the prism</a><a href="#universe/path/'+encodeURIComponent(i)+'">Find a path from here</a>'+(t==='word'?'<a href="'+urlOfHit(+source.split('hit')[1])+'">Zoom into the text</a>':'')+'</div>'+nearest(i)+'</div>'+
  '<aside class="u-diagram" id="u-graphic"></aside><div class="u-links"><h2>'+count(groups.all.length,'connection')+'</h2><div class="u-tabs" id="u-tabs"></div>'+
  (groups.all.length>7?search('Filter these connections','u-filter'):'')+
  '<div id="u-group"></div></div></div><div class="u-bottom"><a href="#universe/index/'+t+'">All '+labels[t].toLowerCase()+'</a><a href="#universe/random">Surprise me</a><a href="#universe/coverage">Coverage</a></div>';
 let filter='all',start=0;
 function paint(){
  const q=el('u-filter')?.value||'';
  const list=G.find(q,groups[filter]),page=list.slice(start,start+6);
  el('u-tabs').innerHTML=options.length<=2?'':tabs(options,filter,Object.fromEntries(Object.entries(groups).map(([k,l])=>[k,l.length])));
  const pg=list.length>6?'<div class="u-pages"><button data-step="-1" '+(start===0?'disabled':'')+'>Previous</button><span>'+f(start+1)+'–'+f(start+page.length)+' of '+f(list.length)+'</span><button data-step="1" '+(start+6>=list.length?'disabled':'')+'>Next</button></div>':'';
  el('u-graphic').innerHTML=drawing(i,page)+pg;
  el('u-group').innerHTML=(page.length?page.map(j=>'<article>'+rows([j])+evidence(A.get(i).get(j))+'</article>').join(''):groups.all.length?'<p class="u-empty">No matches in this group.</p>':'<p class="u-empty">Where did someone make the strongest fair case for an opposing view? This question remains open for review.</p>')+pg;
 }
 uPage().onclick=e=>{
  const b=e.target.closest('[data-step],[data-filter]');if(!b)return;
  const group=b.closest('.u-diagram')?'u-graphic':'u-group';
  if(b.dataset.step){start=Math.max(0,start+6*Number(b.dataset.step));paint();if(group==='u-group')el(group).scrollIntoView({block:'start'});el(group).querySelector('a')?.focus({preventScroll:true})}
  else{start=0;filter=b.dataset.filter;paint();el('u-tabs').querySelector('[aria-pressed=true]')?.focus({preventScroll:true})}
 };
 if(el('u-filter'))el('u-filter').oninput=()=>{start=0;paint()};
 paint();
}
const rules=[['all','All links'],['substance','Skip word matches and list proximity'],['recorded','Earlier records only']];
function modeLabel(m){return (rules.find(([k])=>k===m)||rules[0])[1]}
function trace(a,b,mode){
 if(!has(N,a))a='';if(!has(N,b))b='';if(!rules.some(r=>r[0]===mode))mode='all';
 const points=[a,b];
 const display=i=>name(i)+(type(i)==='song'?' · '+N[i][2]:'');
 const chooser=(i,slot)=>'<div class="u-picker"><label for="u-point'+slot+'">'+(slot?'To':'From')+'</label>'+search(slot?'Choose a destination':'Choose a starting point','u-point'+slot,i?display(i):'')+'<div class="u-list" id="u-list'+slot+'"></div></div>';
 uPage().innerHTML='<section class="u-sheet u-path">'+header('Across the universe')+'<h1>Find a path</h1><p class="u-lead">Choose two entries to see a shortest route between them. Each connection counts as one step.</p>'+
 '<div class="u-endpoints">'+chooser(a,0)+chooser(b,1)+'</div><div class="u-tabs" id="u-rules">'+tabs(rules,mode)+'</div>'+
 '<div id="u-route" aria-live="polite"></div><div class="u-trips">'+header('Try a route')+'<div><a href="#universe/path/Q-641/Q-006">Baseball to time travel</a><a href="#universe/path/wgrandfather/Q-741">Grandfather to Q-741</a><a href="#universe/path/c1195/s8">Little Willow to Alien Easter</a></div></div></section>';
 const route=el('u-route');
 const submit=()=>{if(points[0]&&points[1]){
  let address=href('path')+'/'+points.map(encodeURIComponent).join('/')+'/'+mode;
  if(address!==location.hash)location.hash=address;else trace(...points,mode);
 }};
 el('u-rules').onclick=e=>{const b=e.target.closest('[data-filter]');if(b){mode=b.dataset.filter;el('u-rules').innerHTML=tabs(rules,mode);submit()}};
 points.forEach((point,idx)=>{
  const input=el('u-point'+idx), list=el('u-list'+idx);
  let found=[];
  function show(){
   const matches=input.value.trim()!==''?G.find(input.value):[...starters,'s8','Q-641','Q-006'];
   found=matches.slice(0,12);
   list.innerHTML=found.length?found.map(i=>'<button data-choice="'+esc(i)+'"><small>'+esc(hint(i))+'</small>'+esc(title(i))+'</button>').join(''):'<p>No matches. Try a shorter phrase.</p>';
  }
  function choose(i){
   points[idx]=i;input.value=display(i);list.innerHTML='';if(!points[1-idx])el('u-point'+(1-idx)).focus();else submit();
  }
  input.onfocus=()=>{input.select();if(!points[idx])show()};
  input.oninput=()=>{points[idx]='';route.innerHTML='';show()};
  input.onkeydown=e=>{if(e.key==='Enter'&&found.length){e.preventDefault();choose(found[0])}if(e.key==='ArrowDown'&&list.firstElementChild){e.preventDefault();list.querySelector('button')?.focus()}};
  list.onmousedown=e=>e.preventDefault();
  list.onclick=e=>{const b=e.target.closest('[data-choice]');if(b)choose(b.dataset.choice)};
  input.parentElement.parentElement.onfocusout=e=>{if(!e.currentTarget.contains(e.relatedTarget))list.innerHTML=''};
 });
 if(!a||!b)return;
 const routeIds=G.path(a,b,mode);
 if(!routeIds.length){route.innerHTML='<p class="u-empty">These entries have no path under the selected rules. <a href="#universe/coverage">Check the gaps</a>.</p>';return}
 const section=routeIds.map((i,j)=>'<li><div>'+rows([i])+(j<routeIds.length-1?evidence(reasonsFor(A.get(i).get(routeIds[j+1]),mode)):'')+'</div></li>').join('');
 route.innerHTML='<div class="u-route-head"><h2>'+count(routeIds.length-1,'step')+'</h2><a href="'+href('path')+'/'+encodeURIComponent(b)+'/'+encodeURIComponent(a)+'/'+mode+'">Reverse route</a></div><ol class="u-road">'+section+'</ol><p class="u-note">Links work in either direction. A short route can follow a coincidence as easily as a theme. The Six Degrees game uses its own move rules.</p>';
}
function coverage(mode){
 if(!rules.some(r=>r[0]===mode))mode='all';
 const report=G.coverage(mode),total=G.ids.length;
 const pairs=G.edges.filter(e=>reasonsFor(e[2],mode).length).length;
 const percent=n=>n===total?'100%':(100*n/total).toFixed(2)+'%';
 const dist=report.depths, maxDepth=Math.max(6,...dist.filter(Number.isFinite)), counts=Array.from({length:maxDepth},(_,i)=>dist.filter(n=>n<=i+1).length);
 const bar=counts.map((n,j)=>'<button data-range="'+(j+1)+'"><span>≤ '+(j+1)+' '+(j?'steps':'step')+'</span><i><i style="width:'+100*n/total+'%"></i></i><span>'+f(n)+'</span><b>'+percent(n)+'</b></button>').join('');
 const summary={
 all:'Includes recorded links, word and title matches, and suggested readings.',
 substance:'Hides automatic word matches, Jukebox word cues, identical-title matches and labeled list neighbors. A pair survives if another reason remains.',
 recorded:'Uses links preserved from the earlier game, Jukebox, project index, concordance, Question Bank and discipline review. This removes the concept layer introduced in v11, so no entry can reach all five kinds.'};
 uPage().innerHTML='<section class="u-sheet u-audit">'+header('Reader edition')+'<h1>How much connects?</h1>'+
 '<div class="u-tabs" id="u-rules">'+tabs(rules,mode)+'</div><p class="u-note">'+summary[mode]+'</p>'+
 '<p class="u-big"><em>'+f(report.all)+'</em> of '+f(total)+'</p><p class="u-lead">entries can reach all five categories. This view includes '+f(pairs)+' distinct links.</p>'+
 '<p class="u-body">Reachability measures how far you can travel on this map. There’s no known total for every possible connection.</p>'+
 (mode==='all'?'<p class="u-storyline">'+link('s8')+' is the only entry with a direct link to all five categories. Open its map to follow any of them.</p>':'')+
 '<h2>How many steps does it take?</h2><p class="u-note">From each entry we find the nearest word, recording, concept, discipline and question. We count the longest of those five distances. An entry counts for its own kind. Select a row to see examples.</p>'+
 '<div class="u-bars">'+bar+'</div><div id="u-depth-detail" aria-live="polite"></div>'+
 '<h2>Outside the network</h2><p class="u-note">'+(report.isolated.length?f(report.isolated.length)+(report.isolated.length===1?' entry':' entries')+' cannot reach all five kinds with these settings.':'Every entry can reach all five kinds.')+'</p>'+
 '<div class="u-grid">'+rows(report.isolated.slice(0,6))+'</div>'+(report.isolated.length===total?'<p><a href="#universe/index">View the full index</a></p>':report.isolated.length>6?'<details><summary>See all remaining entries</summary>'+rows(report.isolated.slice(6))+'</details>':'')+
 '<h2>What we indexed</h2><p class="u-note">The full edition counts each pair once, even when several sources give reasons. The source counts below can overlap.</p>'+
 '<div class="u-stats">'+Object.entries(by).map(([k,v])=>'<a href="#universe/index/'+k+'">'+labels[k]+' <b>'+f(v.length)+'</b></a>').join('')+'</div>'+
 '<details open><summary>Selected questions</summary><p>This edition shows a selection of 48 edited questions. They retain their original identifiers, so there are gaps in the numbering. These examples cover all 52 thinking disciplines assigned in the review. The full research bank remains private.</p><p>Follow '+link('Q-641')+' to '+link('Q-006')+' by way of Comparison. Some connections reflect an editorial interpretation. A shared discipline gives you a route, even when the subject changes.</p></details>'+
 '<details><summary>Stories and interpretations</summary><p>All 16,552 indexed occurrences of 621 selected words link to the reader, forming 2,998 word–story pairs. The index is a selection of the vocabulary. A story interpretation links a theme or discipline to a passage. The 108 readings are proposals and may reveal the ending.</p><p>For a check on whose experience shapes the map, start with '+link('perspective')+'.</p></details>'+
 '<details><summary>Music, games and projects</summary><p>All 5,739 pairs on this Six Degrees board are here alongside the Jukebox links. The 503 pairs with identical displayed titles include 354 beyond the game board. A matching title can describe quite different songs. The 48 story pairings are suggestions, including the 26 primary picks.</p><p>The eight repository guides, tools and selected research projects are entry points. Private chats, individual repository files and every possible theme remain outside this count.</p></details></section>';
 el('u-rules').onclick=e=>{const b=e.target.closest('[data-filter]');if(b)location.hash=href('coverage')+'/'+b.dataset.filter};
 uPage().querySelector('.u-bars').onclick=e=>{const b=e.target.closest('[data-range]');if(!b)return;
  const n=+b.dataset.range,examples=G.ids.filter((i,j)=>dist[j]===n);
  el('u-depth-detail').innerHTML='<p class="u-note">'+f(examples.length)+' entries first reach all five kinds at this distance.</p>'+(examples.length?'<div class="u-grid">'+rows(examples.slice(0,4))+'</div>':'');
 };
}
function open(parts){
 const id=++seq;
 loc=location.hash;
 const decode=s=>{try{return decodeURIComponent(s)}catch{return ''}};
 const [area='',a='',b='',mode='']=parts.slice(1).map(decode);
 document.title='The universe · Richard Porter';
 if(!G){
  uPage().innerHTML='<p class="u-empty" role="status">Opening the map…</p>';
  if(!loading)loading=fetch('universe.json').then(r=>{if(!r.ok)throw Error('Index unavailable');return r.json()}).then(d=>{window.WorkBridges?.map(d);G=graph(d);({N,A,by}=G)});
  loading.then(()=>{if(id===seq&&location.hash.startsWith(root))open(parts)}).catch(err=>{console.error(err);loading=null;uPage().innerHTML='<p class="u-empty">The index did not open. <button id="u-retry">Try again</button></p>';el('u-retry').onclick=()=>open(parts)});
  return;
 }
 uPage().onclick=null;
 const section=['path','index','coverage','prism'].includes(area)?area:'main';
 for(const l of el('universe').querySelectorAll('[data-area]'))l.dataset.area===section?l.setAttribute('aria-current','page'):l.removeAttribute('aria-current');
 if(area==='random'){
  const pool=by[portals[Math.floor(Math.random()*5)]].filter(i=>A.get(i).size);
  location.replace(href(pool[Math.floor(Math.random()*pool.length)]));return;
 }
 if(area&&has(N,area)){
  prior=current;current=area;
  if(area===trail.at(-2))trail.pop();else if(trail.at(-1)!==area)trail.push(area);
  trail=trail.slice(-12);
  document.title=name(area)+' · Richard Porter';detail(area);
 }else{
  current='';trail=[];
  if(area==='prism')window.Prism.mount({G,N,A,choices,esc,title,name,labels,names,hint,evidence,href,parts:[a,b,mode,decode(parts[5]||'')]});else if(area==='index')index(a,b);else if(area==='path')trace(a,b,mode);else if(area==='coverage')coverage(a);else landing();
 }
}
window.Universe={open,last:()=>loc};
})();

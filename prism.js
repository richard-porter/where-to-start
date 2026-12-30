/* A face move and a link in the collection are separate units. */
(()=>{
'use strict';
const floor=6,roof=7,faces=[0,1,2,3,4,5,6,7];
const views={stack:'Stack',row:'On its side',star:'Star net',strip:'Strip net'};
const order=['word','song','concept','discipline','question','memory','story','person','project','experiment','tool','detour'];
function topology(mode){
 const adj=faces.map(()=>[]),pair=(i,j)=>{adj[i].push(j);adj[j].push(i)};
 if(mode==='strip'){
  pair(floor,0);for(let j=0;j<5;j++)pair(j,j+1);pair(5,roof);
 }else{
  for(let j=0;j<6;j++){
   pair(floor,j);
   if(mode!=='star'){pair(j,roof);pair(j,(j+1)%6)}
  }
  if(mode==='star')pair(0,roof);
 }
 return adj.map(a=>a.sort((x,y)=>x-y));
}
function shortest(mode,a,b){
 const adj=topology(mode),todo=[[a]],seen=new Set([a]);
 for(const path of todo){
  let i=path.at(-1);if(i===b)return path;
  for(const j of adj[i])if(!seen.has(j)){seen.add(j);todo.push([...path,j])}
 }
}
function stats(mode){
 const ds=faces.flatMap(i=>faces.slice(i+1).map(j=>shortest(mode,i,j).length-1));
 return {pairs:ds.length,seams:ds.filter(n=>n===1).length,max:Math.max(...ds),mean:ds.reduce((a,b)=>a+b,0)/ds.length,through:shortest(mode,floor,roof).length-1};
}
function divide(groups){
 const out=order.filter(k=>groups[k]?.length).map(k=>({k,list:groups[k],start:0}));
 if(out.length>6)throw Error('Unexpected category in the v11 snapshot');
 // Split the largest remaining group into consecutive shelves when a side is spare.
 while(out.length<6){
  const size=Math.max(0,...out.map(x=>x.list.length));
  if(size<2)break;
  const i=out.findIndex(x=>x.list.length===size),g=out[i],n=Math.ceil(size/2);
  out.splice(i,1,{k:g.k,list:g.list.slice(0,n),start:g.start},{k:g.k,list:g.list.slice(n),start:g.start+n});
 }
 while(out.length<6)out.push({k:'',list:[],start:0});
 return out;
}
if(typeof module!=='undefined'&&module.exports){module.exports={topology,shortest,stats,divide};return}
const base='#universe/prism/',num=n=>n.toLocaleString('en-US'),id=s=>document.getElementById(s);
const color=['#246562','#a3482a','#886320','#3c567d','#496c41','#864666','#193c44','#873a26'];
const tint=['#c9e2d9','#f1cdb8','#f0dfaa','#d5dfef','#dde7c6','#eed5e2','#cee1df','#f6dcc1'];
const ticks=Array.from({length:72},(_,j)=>'<path d="M0 -203v'+(j%6?4:10)+'" transform="rotate('+j*5+')"/>').join('');
const rotate='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 22 22" height="19" width="19" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M19 11a8 8 0 1 1-3-6m2-3v6h-6"/></svg>';
const icons=['M7 8 15 4 23 8 15 12ZM7 8V20L15 24 23 20V8M15 12V24M7 14L15 18 23 14','M3 14 7 7H23L27 14 23 21H7ZM7 7 11 14 7 21M11 14H27M17 7 21 14 17 21','M11 14 13 10H17L19 14 17 18H13ZM13 10V4H17V10M13 18V24H17V18M11 14 6 11 8 7 13 10M17 18 22 21 24 17 19 14M11 14 6 17 8 21 13 18M17 10 22 7 24 11 19 14','M3 10H27V18H3ZM7 10V18M11 10V18M15 10V18M19 10V18M23 10V18M3 10 1 6 3 2H7L9 6 7 10M23 18 21 22 23 26H27L29 22 27 18'];
const logo=i=>'<svg aria-hidden="true" viewBox="0 0 30 28" width="27" height="26" stroke="currentColor" stroke-width="1.45" stroke-linejoin="round" fill="none"><path d="'+icons[i]+'"/></svg>';
const coord=(x,y)=>[+x.toFixed(2),+y.toFixed(2)];
const center=points=>[0,1].map(k=>points.reduce((s,p)=>s+p[k],0)/points.length);
function hex(x,y,r){
 return faces.slice(0,6).map(j=>coord(x+r*Math.cos(Math.PI*j/3),y+r*Math.sin(Math.PI*j/3)));
}
const poly=(points,fill,stroke,s=1.5,extra='')=>'<polygon points="'+points.join(' ')+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+s+'" stroke-linejoin="round" '+extra+'/>';
const seg=(a,b,extra='')=>'<path d="M'+a+'L'+b+'" '+extra+'/>';
const text=(x,y,t,c,size=18,extra='')=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" fill="'+c+'" text-anchor="middle" '+extra+'>'+t+'</text>';
const pin=(x,y,r,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>';
const wrap=i=>(i%6+6)%6;
let state=null,frame=0;
function mount({G,N,A,choices,esc,title,name,labels,names,hint,evidence,href,parts}){
 cancelAnimationFrame(frame);
 const [entry,v,walk,initial]=parts;
 const items=String(entry||'s8').split('~').filter(i=>Object.hasOwn(N,i));
 let path=items.length?[items[0]]:['s8'];
 for(const i of items.slice(1))if(A.get(path.at(-1)).has(i))path.push(i);
 const i=path.at(-1),prev=path.at(-2);
 const groups=choices(i),sides=divide(groups),count=groups.all.length;
 const startCode=j=>j===floor?'floor':j===roof?'ceiling':'wall'+(j+1);
 const entryFace=faces.find(j=>startCode(j)===initial)??floor;
 const url=(p,m,r,start=floor)=>base+p.map(encodeURIComponent).join('~')+'/'+m+'/'+(r?'walk':'free')+(start===floor?'':'/'+startCode(start));
 const mode=Object.hasOwn(views,v)?v:'stack';
 const identity=path.join('~');
 const s=state?.identity===identity&&state.start===entryFace?state:{identity,start:entryFace,face:entryFace,front:entryFace<6?entryFace:0,tilt:entryFace===roof?1:-1,pick:null,moves:0,page:0};
 state=s;s.mode=mode;s.walk=walk!=='free';
 const host=id('u-page');
 document.title='The prism · '+name(i)+' · Richard Porter';
 const short=(j,max=26)=>N[j][0]==='question'?j:title(j).length>max?title(j).slice(0,max-1)+'…':title(j);
 const faceTitle=j=>j===floor?'Floor':j===roof?'Ceiling':sides[j].k?labels[sides[j].k]:'Empty';
 const faceName=j=>j>=6?faceTitle(j):'Wall '+(j+1)+' · '+faceTitle(j);
 const nlabel=n=>num(n)+' link'+(n===1?'':'s');
 const valid=j=>s.face!==j&&(!s.walk||topology(s.mode)[s.face].includes(j));
 const route=()=>s.walk?shortest(s.mode,s.face,roof):s.face===roof?[roof]:[s.face,roof];
 const paintChrome=()=>{
  host.innerHTML='<div class="p-shell"><div class="p-crumb"><a href="'+href(path[0])+'">Leave detour</a>'+
   (path.length>1?' <span> / </span> '+path.slice(-4,-1).map((j,n)=>'<a href="'+url(path.slice(0,Math.max(path.length-4,0)+n+1),s.mode,s.walk)+'">'+esc(short(j))+'</a>').join(' / ')+' / '+esc(short(i)):'')+'</div>'+
   '<div class="p-head"><div><p class="u-kicker">Prism detour · '+esc(names[N[i][0]])+'</p><h1 class="'+(name(i).length>35?'p-long':'')+'">'+esc(name(i))+'</h1></div>'+
   '<div class="p-actions"><a href="'+href(i)+'">Flat map</a><button data-act="change" aria-expanded="false">Change entry</button></div></div>'+
   '<div id="p-chooser" hidden><label class="u-search"><input type="search" id="p-search" autocomplete="off" placeholder="Find any entry or question ID" aria-label="Search all entries"></label><div id="p-found"></div></div>'+
   '<div class="p-tools"><div role="group" aria-label="Prism layout" class="p-layout">'+Object.entries(views).map(([k,n],j)=>'<button data-view="'+k+'">'+logo(j)+n+'</button>').join('')+'</div>'+
   '<label class="p-rule"><input type="checkbox" id="p-walk" '+(s.walk?'checked':'')+'><span></span>Follow edges</label></div>'+
   '<div class="p-work"><div class="p-left"><div id="p-art"></div><div id="p-spinner"></div>'+
   '<label class="p-start">Start on <select id="p-start">'+[floor,roof,0,1,2,3,4,5].map(j=>'<option value="'+j+'" '+(s.start===j?'selected':'')+'>'+esc(faceName(j))+'</option>').join('')+'</select></label></div>'+
   '<section class="p-right" aria-label="Prism navigation"><div id="p-status" aria-live="polite"></div><div id="p-buttons"></div><div id="p-route"></div><div id="p-selection"></div></section></div>'+
   '<div id="p-compare"></div><div class="u-bottom"><a href="'+href(i)+'">Open flat map</a><a href="#universe/index">All entries</a><a href="#universe/coverage">Map coverage</a></div></div>';
 };
 paintChrome();
 function paintFace(j,points,opts={}){
  const active=j===s.face,can=valid(j),col=color[j],mid=center(points),side=sides[j];
  const fill=active?'#173b43':can?tint[j]:'#e7e9df',fg=active?'#fff9e9':can?'#15373e':'#596861';
  const inner=points.map(([x,y])=>coord(mid[0]+(x-mid[0])*.918,mid[1]+(y-mid[1])*.918));
  const n=side?.list.length||0,label=faceTitle(j),caption=faceName(j)+(j<6?' · '+nlabel(n):'');
  const W=opts.w||126,H=opts.h||108;
  let motif=poly(points,fill,active?'#123039':can?col:'#94a59e',active?2.9:1.6)+poly(inner,'none',active?'#f3c880':col,1,'opacity="'+(active?1:can?.56:.25)+'"');
  if(!can&&!active)motif+=poly(points,'url(#hatch12)','none',0);
  const [x,y]=mid;
  if(opts.cap){
   motif+=text(x,y+6,j===roof?'Ceiling':'Floor',fg,22);
  }else if(j>=6){
   motif+=text(x,y+1,label,fg,Math.min(W*.23,23))+text(x,y+20,j===floor?'Return':'Open',active?'#efc888':col,14,'class="p-small"');
  }else if(W<68||H<68){
   motif+=text(x,y+7,String(j+1),fg,21,'class="p-small"');
  }else{
   const size=Math.min(H<80?19:24,1.7*W/label.length),dy=Math.min(33,H*.275);
   motif+=text(x,y-dy+4,'W'+(j+1),active?'#f6cd94':can?col:fg,14,'class="p-small"');
   motif+=text(x,y+size*.33,esc(label),fg,size);
   motif+=text(x,y+dy+3,num(n),active?'#f6cd94':can?col:fg,16,'class="p-small"');
  }
  return '<g class="p-face" data-face="'+j+'" role="button" tabindex="'+(can?'0':'-1')+'" aria-label="'+esc(caption+(active?' · current face':''))+'" aria-disabled="'+(!can)+'"><title>'+esc(caption)+'</title>'+motif+'</g>';
 }
 function net(){
  const radial=s.mode==='star';let out='',lines=[];
  if(radial){
   const r=96,l=96*180/163,a=r*Math.sqrt(3)/2,y0=83;
   out=paintFace(floor,hex(0,y0,r),{w:148})+paintFace(roof,hex(0,y0-2*a-l,r),{w:150});
   for(let j=0;j<6;j++){
    let co=Math.cos(j*Math.PI/3),si=Math.sin(j*Math.PI/3);
    const at=(x,y)=>coord(x*co+y*si,y0+x*si-y*co);
    const ps=[at(-r/2,a),at(r/2,a),at(r/2,a+l),at(-r/2,a+l)];
    out+=paintFace(j,ps,{w:j===0||j===3?86:82,h:94});lines.push([ps[0],ps[1]]);
    if(j===0)lines.push([ps[2],ps[3]]);
   }
  }else{
   const r=85,l=85*180/163,a=r*Math.sqrt(3)/2;
   out=paintFace(floor,hex(-2.5*r,-l/2-a,r),{w:126})+paintFace(roof,hex(2.5*r,l/2+a,r),{w:126});
   for(let j=0;j<6;j++){
    const left=(j-3)*r;
    const ps=[[left,-l/2],[left+r,-l/2],[left+r,l/2],[left,l/2]];
    out+=paintFace(j,ps,{w:79,h:l});
    if(j)lines.push([ps[0],ps[3]]);
    if(!j)lines.push([ps[0],ps[1]]);
    if(j===5)lines.push([ps[2],ps[3]]);
   }
  }
  return out+lines.map(([a,b])=>seg(a,b,'stroke="#fbf9f3" stroke-width="3.2"')+seg(a,b,'stroke="#1a4e53" stroke-dasharray="4 4" stroke-width="1.6"')).join('');
 }
 function solid(rot,roll,tilt){
  const rad=163,ang=roll*Math.PI/2,cos=Math.cos(ang),sin=Math.sin(ang),pitch=tilt*.37;
  function project(x,h,z){
   let y=h*Math.cos(pitch)+z*Math.sin(pitch);
   return coord(x*cos-y*sin,x*sin+y*cos);
  }
  const pt=(j,h)=>{
   let a=(j-rot-.5)*Math.PI/3;
   return project(rad*Math.sin(a),h,rad*Math.cos(a));
  };
  const cap=h=>faces.slice(0,6).map(j=>pt(j,h));
  const side=(j,lo,hi)=>[pt(j,lo),pt(j+1,lo),pt(j+1,hi),pt(j,hi)];
  const visible=faces.slice(0,6).filter(j=>Math.cos((j-rot)*Math.PI/3)>.001);
  const horizontal=roll>.5;
  let out='<g fill="none" stroke="#688a82" stroke-width=".9" opacity=".55"><circle r="202" stroke-dasharray="2 5"/><circle r="212"/>'+ticks+'</g>';
  out+=seg(project(0,-239,0),project(0,239,0),'stroke="#687f75" stroke-width="1" stroke-dasharray="5 5"');
  function plate(j){
   const sign=j===roof?-1:1,selected=s.face===j,enabled=valid(j),p1=sign*109,p2=sign*152;
   const c=selected?'#173b43':j===roof?'#f3d4b5':'#cedfda';
   const facing=(tilt>0?roof:floor)===j;
   const normal=horizontal?'#2a4649':'#223b40';
   const mid=project(0,(p1+p2)/2,rad*.866);
   let band=poly(cap(facing?p1:p2),c,'#738c88',1.2);
   for(const k of visible){
    const ps=side(k,p1,p2);
    const shade=Math.cos((k-rot)*Math.PI/3);
    band+=poly(ps,c,'#4d6f6c',1.4)+poly(ps,'#153b3b','none',0,'opacity="'+((1-shade)*.28)+'"');
   }
   const caption=j===floor?(prev?short(prev,14):'Flat map'):(s.pick?short(s.pick,14):'Ceiling');
   band+=text(mid[0],mid[1]+5,esc(caption.toUpperCase()),selected?'#fff9e9':normal,caption.length>10?12:15,'class="p-small" transform="rotate('+(horizontal?-90:0)+' '+mid.join(' ')+')"');
   if(facing){
    let top=cap(p2),[x,y]=center(top);
    band+=poly(top,c,selected?'#173b43':'#496b6a',1.6);
    band+=poly(top.map(([a,b])=>coord(x+(a-x)*.87,y+(b-y)*.87)),'none',selected?'#f0c58f':'#567d7b',1.1);
    band+=text(x,y+7,faceTitle(j),selected?'#fffaed':normal,24,'transform="rotate('+(horizontal?-90:0)+' '+x+' '+y+')"');
   }
   return '<g class="p-face" data-face="'+j+'" role="button" aria-label="'+faceTitle(j)+'" aria-disabled="'+(!enabled)+'" tabindex="'+(enabled?'0':'-1')+'"><title>'+faceTitle(j)+'</title>'+band+'</g>';
  }
  out+=plate(tilt>0?floor:roof);
  out+=poly(cap(tilt>0?-90:90),'#e6e6d9','#557770',1.6);
  for(const j of visible){
   let wide=rad*Math.cos((j-rot)*Math.PI/3);
   out+=paintFace(j,side(j,-90,90),{w:horizontal?Math.min(145,wide*1.18):wide*.93,h:horizontal?wide*.87:152});
  }
  out+=plate(tilt>0?roof:floor);
  return out;
 }
 function draw(rot=s.front,roll=s.mode==='row'?1:0,tilt=s.tilt){
  const flat=s.mode==='star'||s.mode==='strip';
  const box=s.mode==='star'?'-260 -293 520 586':s.mode==='strip'?'-309 -222 618 444':'-264 -235 528 470';
  id('p-art').innerHTML='<svg class="p-shape" viewBox="'+box+'" aria-label="'+views[s.mode]+' · '+esc(faceName(s.face))+'" role="group"><defs><pattern id="hatch12" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 7 7 0" stroke="#516c66" stroke-width=".55" opacity=".2"/></pattern></defs>'+(flat?net():solid(rot,roll,tilt))+'</svg>';
 }
 function redraw(from){
  cancelAnimationFrame(frame);
  const flat=['star','strip'].includes(s.mode);
  const roll=s.mode==='row'?1:0;
  if(!from||flat||from.flat||matchMedia('(prefers-reduced-motion:reduce)').matches){draw();return}
  const t0=performance.now(),delta=wrap(s.front-from.front+3)-3;
  const motion=t=>{
   if(!id('p-art')||state!==s)return;
   const p=Math.min(1,(t-t0)/390),q=p*p*(3-2*p);
   if(p<1){draw(from.front+delta*q,from.roll+(roll-from.roll)*q,from.tilt+(s.tilt-from.tilt)*q);frame=requestAnimationFrame(motion)}
   else draw();
  };
  frame=requestAnimationFrame(motion);
 }
 const before=()=>({front:s.front,roll:s.mode==='row'?1:0,tilt:s.tilt,flat:s.mode==='strip'||s.mode==='star'});
 function compare(){
  id('p-compare').innerHTML='<section class="p-math"><div><p class="u-kicker">Same entry · different moves</p><h2>What changes?</h2>'+
   '<p>Turning the prism leaves every shared edge intact. Cutting it open leaves seven hinges. On the strip you pass all six walls on the way to the ceiling.</p>'+
   '<p>These are face moves. Following a link to a new entry counts separately. Turning off <b>Follow edges</b> lets you jump to any other face in one move.</p></div>'+
   '<div><table><caption>With Follow edges on</caption><thead><tr><th scope="col">Layout</th><th scope="col">From floor</th><th scope="col">From wall '+(s.face<6?s.face+1:1)+'</th><th scope="col">Floor to ceiling</th></tr></thead><tbody>'+
   Object.entries(views).map(([k,n])=>'<tr '+(s.mode===k?'class="p-chosen"':'')+'><th scope="row">'+n+'</th><td>'+topology(k)[floor].length+'</td><td>'+topology(k)[s.face<6?s.face:0].length+'</td><td>'+stats(k).through+'</td></tr>').join('')+'</tbody></table>'+
   '<p class="u-note">The middle columns count neighboring faces. The last counts the fewest moves between the ends.</p></div></section>'+
   '<details class="p-about"><summary>How the walls work</summary><p>This detour uses the same 3,141 entries and 15,232 connections as the flat map. Each prism holds one entry. The lower band leads back. The upper band leads onward. Lay the prism on its side and those ends move to the left and right. The two nets unfold just the current prism.</p>'+
   '<p>Each type of link gets a wall. If fewer than six types appear, the largest group splits into smaller shelves. An empty wall is still a surface you can cross. The links stay the same in all four layouts.</p>'+
   '<p>In the star, the floor touches every wall and the ceiling hangs from wall 1. In the strip, only the dotted seams count. The flat map and the Six Degrees game keep their original rules.</p></details>';
 }
 function pickInfo(){
  const dest=s.pick;
  if(!dest)return '';
  return '<div class="p-picked"><small>Chosen destination · '+esc(hint(dest))+'</small><b>'+esc(title(dest))+'</b>'+evidence(A.get(i).get(dest))+'</div>';
 }
 function selection(){
  const here=s.face;
  let body='';
  if(here===floor){
   body='<p class="p-why">'+(count?'Pick a wall to browse its links. Choose a destination, then go to the ceiling to enter it.':'This entry has no mapped links. The prism lets you inspect its faces or return.')+'</p>'+
    (s.pick?pickInfo():'')+
    '<a class="p-text" href="'+(prev?url(path.slice(0,-1),s.mode,s.walk):href(i))+'">'+(prev?'Return to '+esc(short(prev)):'Return to the flat map')+'</a>';
  }else if(here===roof){
   body=s.pick?pickInfo()+'<a class="u-go" href="'+url([...path,s.pick],s.mode,s.walk)+'">Enter '+esc(short(s.pick))+'</a>':'<p class="p-why">'+(count?'Choose a destination on a wall, then return here to enter the next prism.':'There are no onward links for this entry.')+'</p>';
  }else{
   const g=sides[here],hasMany=g.list.length>6;
   const position=g.k&&groups[g.k].length>g.list.length?' · '+(g.start+1)+'–'+(g.start+g.list.length)+' of '+groups[g.k].length:'';
   body=(s.pick?pickInfo():'')+(g.list.length?
    '<div class="p-browse"><p class="p-label">Choose a destination'+position+'</p>'+
     (hasMany?'<label class="u-search"><input autocomplete="off" type="search" placeholder="Filter '+nlabel(g.list.length)+'" aria-label="Filter this wall" id="p-filter"></label>':'')+'<div id="p-options"></div></div>':
    '<p class="p-why">No links on this wall. You can still cross it.</p>');
  }
  id('p-selection').innerHTML=body;
  if(id('p-options'))list();
  if(id('p-filter'))id('p-filter').oninput=()=>{s.page=0;list()};
 }
 function list(){
  const filtered=G.find(id('p-filter')?.value||'',sides[s.face].list),a=s.page*6;
  id('p-options').innerHTML=filtered.slice(a,a+6).map(j=>'<button class="p-option" data-pick="'+esc(j)+'" aria-pressed="'+(j===s.pick)+'">'+
   '<span>'+esc(name(j))+(N[j][0]==='song'?'<small>'+esc(N[j][2])+'</small>':'')+'</span><small>'+(j===s.pick?'Chosen':'Choose')+'</small></button>').join('')+
   (!filtered.length?'<p class="u-note">No matches on this wall.</p>':'')+(filtered.length>6?'<div class="u-pages"><button data-page="-1" '+(a?'':'disabled')+'>Previous</button><span>'+(a+1)+'–'+Math.min(a+6,filtered.length)+' of '+filtered.length+'</span><button data-page="1" '+(a+6>=filtered.length?'disabled':'')+'>Next</button></div>':'');
 }
 function status(){
  const at=s.face,next=faces.filter(valid),remaining=route().length-1;
  const place=at<6?'Wall '+(at+1)+' · '+esc(faceTitle(at)):at===floor?(s.mode==='row'?'Floor · left end':'Floor'):(s.mode==='row'?'Ceiling · right end':'Ceiling');
  id('p-status').innerHTML='<div class="p-meta"><span>Current face</span><span>'+s.moves+' face move'+(s.moves===1?'':'s')+'</span></div>'+
    '<h2 tabindex="-1">'+place+'</h2><p class="p-summary"><b>'+next.length+' possible move'+(next.length===1?'':'s')+'</b> · '+(at<6?nlabel(sides[at].list.length)+' here':nlabel(count)+' in this prism')+'</p>';
  id('p-buttons').innerHTML=faces.map(j=>{
   let current=at===j,can=valid(j),sub=j<6?nlabel(sides[j].list.length):j===floor?'Return':s.pick?'Enter':'Onward';
   return '<button class="p-door" data-face="'+j+'" '+(can?'':'disabled')+' aria-pressed="'+current+'" style="--p-accent:'+color[j]+';--p-fill:'+tint[j]+'" aria-label="'+esc(faceName(j)+' · '+sub+(current?' · current face':''))+'"><i>'+(j<6?j+1:j===floor?'F':'C')+'</i><span>'+esc(faceTitle(j))+'<small>'+(current?'Here':sub)+'</small></span></button>';
  }).join('');
  id('p-route').innerHTML='<div class="p-line">'+(at===roof?'<span>At the ceiling</span>':'<button data-act="step" class="p-text">Step toward ceiling</button>')+
   '<button data-act="reset" '+(!s.moves&&at===s.start&&!s.pick?'disabled':'')+' class="p-reset">Reset walk</button></div>'+
    (remaining?'<p class="p-distance">'+remaining+' move'+(remaining===1?'':'s')+' left · '+route().map(j=>j===floor?'Floor':j===roof?'Ceiling':'W'+(j+1)).join(' / ')+'</p>':'');
 }
 function controls(){
  for(const b of host.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',b.dataset.view===s.mode);
  const flat=s.mode==='strip'||s.mode==='star';
  id('p-spinner').innerHTML=flat?'<span class="p-fold">Dotted lines are hinges</span>':
   '<button data-turn="-1" aria-label="Rotate one wall left">'+rotate+'Turn left</button><button data-act="flip">Flip ends</button><button data-turn="1" aria-label="Rotate one wall right">Turn right'+rotate+'</button>';
 }
 function refresh(old,all=true){
  redraw(old);controls();status();if(all)selection();compare();
  history.replaceState(null,'',url(path,s.mode,s.walk,s.start));
 }
 function step(j){
  if(!valid(j))return;
  const old=before();
  s.face=j;s.moves++;s.page=0;
  if(j<6)s.front=j;else s.tilt=j===roof?1:-1;
  refresh(old);
 }
 function spin(d){const old=before();s.front=wrap(s.front+d);redraw(old)}
 function followFocus(preferred){
  const b=host.querySelector(preferred);if(b)b.focus({preventScroll:true});
 }
 function settleMobile(target){
  if(!window.matchMedia('(max-width:800px)').matches)return;
  const x=id(target),rect=x.getBoundingClientRect();
  if(rect.top<0||rect.bottom>innerHeight)x.scrollIntoView({block:'start'});
 }
 function chooser(){
  const q=id('p-search').value.trim();
  const options=q?G.find(q).slice(0,10):['s8','wgrandfather','c1195','unintended-consequences','CF','Q-741','ST'];
  id('p-found').innerHTML=options.length?options.map(j=>'<a href="'+url([j],s.mode,s.walk)+'"><small>'+esc(hint(j))+'</small>'+esc(title(j))+'</a>').join(''):'<p class="u-note">No matches. Try a shorter phrase.</p>';
 }
 function reset(start){
  const old=before();s.moves=0;s.page=0;s.start=s.face=start;s.front=start<6?start:0;
  s.tilt=start===roof?1:-1;s.pick=null;refresh(old)
 }
 id('p-start').onchange=e=>{reset(+e.target.value);settleMobile('p-status')};
 id('p-search').oninput=chooser;
 id('p-walk').onchange=e=>{s.walk=e.target.checked;refresh()};
 id('p-art').onkeydown=e=>{
  const f=e.target.closest('[data-face]');
  if(f&&(e.key==='Enter'||e.key===' ')){e.preventDefault();step(+f.dataset.face);id('p-status').querySelector('h2').focus()}
 };
 let pointer;
 id('p-art').onpointerdown=e=>{pointer=[e.clientX,e.clientY]};
 id('p-art').onpointerup=e=>{
  if(!pointer||before().flat)return;
  const dx=e.clientX-pointer[0],dy=e.clientY-pointer[1];pointer=null;
  if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4){spin(dx>0?-1:1);s.swipe=performance.now()}
 };
 host.onclick=e=>{
  const b=e.target.closest('[data-view],[data-face],[data-act],[data-turn],[data-pick],[data-page]');if(!b||b.disabled)return;
  const old=before(),d=b.dataset;
  if(d.view){s.mode=d.view;refresh(old,false)}
  else if(d.turn)spin(+d.turn);
  else if(d.face!==undefined){
   if(s.swipe&&performance.now()-s.swipe<300)return;step(+d.face);
   if(e.detail===0)id('p-status').querySelector('h2').focus();
   else if(+d.face<6)settleMobile('p-status');else if(+d.face===roof&&s.pick)settleMobile('p-selection');
  }else if(d.pick){
   s.pick=d.pick;status();selection();draw();settleMobile('p-route');
   followFocus('[data-act="step"]');
  }else if(d.page){s.page+=+d.page;list();followFocus('.p-option');settleMobile('p-options')}
  else if(d.act==='change'){
   const panel=id('p-chooser');panel.hidden=!panel.hidden;b.setAttribute('aria-expanded',!panel.hidden);
   if(!panel.hidden){chooser();id('p-search').focus()}
  }else if(d.act==='flip'){s.tilt*=-1;redraw(old)}
  else if(d.act==='step'){step(route()[1]);followFocus(s.face===roof?'.p-right .u-go':'[data-act="step"]');if(s.face===roof)settleMobile('p-selection')}
  else if(d.act==='reset'){reset(s.start);settleMobile('p-status')}
 };
 refresh();
}
window.Prism={mount};
})();

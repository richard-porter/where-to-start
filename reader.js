(()=>{
const $=s=>document.querySelector(s),main=$('main'),key='rp.shelf.mark.v1';
const bar=document.createElement('div'),resume=document.createElement('div');
bar.id='markbar';bar.className=resume.className='controls10';resume.id='resume10';
bar.innerHTML='<a href="#shelf">Stories</a><button id="minus10" aria-label="Smaller text">A−</button><button id="plus10" aria-label="Larger text">A+</button><button id="save10">Save place</button><output aria-live="polite"></output>';
resume.innerHTML='<a></a><button>Clear</button>';
main.prepend(bar);$('#shelf .hero').after(resume);
let size=0,mark='';
try{size=+localStorage.getItem(key+'size')||0;mark=localStorage.getItem(key)||''}catch{}
let pars=[...document.querySelectorAll('article .text p')];
if(/^mark[0-9]+$/.test(mark)){const saved=pars[+mark.slice(4)];if(saved&&!saved.id)saved.id=mark}
const note=$('#markbar output');
function refresh(){
 let active=document.getElementById(location.hash.slice(1))?.closest('article');
 bar.hidden=!active;note.textContent='';
 let p=document.getElementById(mark);
 resume.hidden=!p||!pars.includes(p);
 if(!resume.hidden){
 const link=resume.querySelector('a');link.href='#'+mark;
 link.textContent='Resume '+p.closest('article').querySelector('h1').textContent+' · '+p.textContent.substring(0,32)+'…';
 }
}
function current(){return pars.find(p=>p.offsetHeight&&p.getBoundingClientRect().bottom>bar.offsetHeight+12)}
function zoom(delta){
 let p=delta&&current(),y=p&&p.getBoundingClientRect().top;
 size=Math.max(-1,Math.min(4,size+delta));
 for(const t of document.querySelectorAll('article .text'))t.style.fontSize='calc(clamp(1.14rem, 2vw, 1.3rem) + '+(size*.13)+'rem)';
 $('#minus10').disabled=size===-1;$('#plus10').disabled=size===4;
 if(p)scrollBy(0,p.getBoundingClientRect().top-y);
 if(delta)try{localStorage.setItem(key+'size',size)}catch{}
}
$('#minus10').onclick=()=>zoom(-1);$('#plus10').onclick=()=>zoom(1);
$('#save10').onclick=()=>{
 const p=current()||[...pars].reverse().find(el=>el.offsetHeight);
 if(!p)return;
 if(!p.id)p.id='mark'+pars.indexOf(p);mark=p.id;refresh();
 try{localStorage.setItem(key,mark);note.textContent='Saved on this device. Resume from Stories.'}catch{note.textContent='Saved for this tab only.'}
};
resume.querySelector('button').onclick=()=>{mark='';try{localStorage.removeItem(key)}catch{}refresh()};
window.addEventListener('hashchange',refresh);
window.addEventListener('load',refresh);window.addEventListener('pageshow',refresh);refresh();zoom(0);
})();

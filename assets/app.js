const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
// Arrivée sur une ancre : on s'y place avant tout le reste, le logo ne se montre pas
const ancre=()=>{const c=location.hash&&document.getElementById(location.hash.slice(1));if(c)c.scrollIntoView()};ancre();
const borne=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
// En-tête : se cache en descendant, revient en remontant. Menu latéral.
{const t=$('.tete'),m=$('.menu');let y0=scrollY;
 addEventListener('scroll',()=>{const y=scrollY,seuil=$('.ouv')?innerHeight*1.15:120;if(Math.abs(y-y0)<6)return;t.classList.toggle('cache',y>seuil&&y>y0);y0=y},{passive:true});
 $('.ouvre').addEventListener('click',()=>m.showModal());$('.ferme').addEventListener('click',()=>m.close());
 m.addEventListener('click',e=>{if(e.target===m&&e.clientX>m.offsetWidth||e.target.closest('a'))m.close()})}
// Accueil : on traverse le logo en faisant défiler
const ec=$('#ecran');
if(ec){const logo=$('.logo',ec),bt=$('button',ec),fond=$('.hero .vue');let pos=null,actif=false;
 const image=()=>{const but=borne(scrollY/innerHeight);pos=pos===null||calme?but:pos+(but-pos)*.3;if(Math.abs(but-pos)<.001)pos=but;
  const e=pos*pos*(3-2*pos),voile=1-borne((pos-.4)/.5);
  logo.style.transform=calme?'':`scale(${1+e*5.5})`;logo.style.opacity=1-borne((pos-.3)/.4);
  bt.style.opacity=1-borne(pos*4);ec.style.backgroundColor=`rgba(1,2,5,${voile})`;
  ec.style.visibility=pos>=.92?'hidden':'visible';ec.style.pointerEvents=pos>.5?'none':'';
  fond.style.scale=calme||pos>=1?'':1.14-.14*borne((pos-.3)/.7);
  if(pos!==but)requestAnimationFrame(image);else actif=false};
 const lancer=()=>{if(!actif){actif=true;requestAnimationFrame(image)}};
 const entrer=()=>scrollTo({top:innerHeight,behavior:calme?'auto':'smooth'});
 addEventListener('scroll',lancer,{passive:true});addEventListener('resize',lancer);bt.addEventListener('click',entrer);
 document.addEventListener('focusin',e=>{if(scrollY<innerHeight*.9&&!ec.contains(e.target)&&!e.target.closest('dialog')&&e.target.matches(':focus-visible'))entrer()});
 image();
 // Diaporama plein écran, avec pause
 const im=$$('.hero .vue img'),h=$('.hero'),pa=$('.pause');let i=0,stop=calme,vu=true;
 const etat=()=>{h.classList.toggle('stop',stop);pa.setAttribute('aria-pressed',stop);pa.setAttribute('aria-label',stop?'Relancer le diaporama':'Mettre le diaporama en pause')};
 const suiv=()=>{if(stop||!vu||document.hidden)return;const n=im[(i+1)%im.length];if(n.dataset.src){n.src=n.dataset.src;delete n.dataset.src}
  n.decode().then(()=>{if(stop)return;im[i].classList.remove('on');n.classList.add('on');i=im.indexOf(n)},()=>{const c=im[i];im.splice(im.indexOf(n),1);i=im.indexOf(c)})};
 setInterval(suiv,5500);new IntersectionObserver(x=>{vu=x[0].isIntersecting}).observe(h);
 pa.addEventListener('click',()=>{stop=!stop;etat()});etat()}
// Véhicules : filtres, « voir tout », seconde photo au survol, fond qui passe au noir
const g=$('.tuiles');
if(g){const f=$$('.filtres button'),cars=[...g.children],n=$('#nb');
 f.forEach(b=>b.addEventListener('click',()=>{const c=b.dataset.c;f.forEach(x=>x.setAttribute('aria-pressed',x===b));let k=0;
  cars.forEach(a=>{const ok=!c||a.dataset.c.split(' ').includes(c);a.hidden=!ok;k+=ok});g.classList.toggle('replie',!c);n.textContent=k+(k>1?' véhicules':' véhicule');g.scrollTo({left:0,behavior:'instant'});ou();maj()}));
 // Téléphone : les véhicules défilent de gauche à droite, avec le repère « 3 / 19 »
 const rep=document.createElement('p');rep.className='rang';rep.setAttribute('aria-hidden','true');g.after(rep);
 const ou=()=>{const v=cars.filter(a=>!a.hidden),x=g.scrollLeft,fin=x+g.clientWidth>=g.scrollWidth-4;let i=0;v.forEach((a,k)=>{if(Math.abs(a.offsetLeft-v[0].offsetLeft-x)<Math.abs(v[i].offsetLeft-v[0].offsetLeft-x))i=k});if(fin&&x>4)i=v.length-1;rep.textContent=v.length>1?(i+1)+' / '+v.length:''};
 g.addEventListener('scroll',ou,{passive:true});addEventListener('resize',ou);ou();
 $('.tout')?.addEventListener('click',()=>{g.classList.remove('replie');$('.tuile.plus .go').focus({preventScroll:true})});
 if(matchMedia('(hover:hover)').matches)cars.forEach(a=>a.addEventListener('pointerenter',()=>{const b=$('.b',a);if(b.dataset.src){b.src=b.dataset.src;delete b.dataset.src;b.decode().then(()=>b.classList.add('ok'),()=>{})}},{once:true}));
 const s=$('.gamme'),maj=()=>{const r=s.getBoundingClientRect();document.body.classList.toggle('sombre',r.top<innerHeight*.35&&r.bottom>innerHeight*.55)};
 addEventListener('scroll',maj,{passive:true});addEventListener('resize',maj);maj()}
// Bandeau photo : léger glissement
{const b=$('.bande'),i=b&&$('img',b);if(b&&!calme)addEventListener('scroll',()=>{const r=b.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight)i.style.transform=`translateY(${-10*borne((innerHeight-r.top)/(innerHeight+r.height))}%)`},{passive:true})}
// Apparition des blocs
{const io=new IntersectionObserver(x=>x.forEach(e=>{if(e.isIntersecting){e.target.classList.add('vu');io.unobserve(e.target)}}),{rootMargin:'0px 0px -6% 0px'});
 $$('.pc,.sv,.tuile,.gamme h2,.avis>*,.cherche>*,.recit>*,.det>*,.noir>h2').forEach(e=>{e.classList.add('ap0');if(e.matches('.pc,.sv'))e.style.transitionDelay=[...e.parentElement.children].indexOf(e)*110+'ms';io.observe(e)})}
// Fiche : galerie et barre du téléphone
const p=$('.piste');
if(p){let im=[...p.children];const c=$('.cmd span');let cur=0;
 const x=i=>im[i].offsetLeft-im[0].offsetLeft;
 const aller=i=>p.scrollTo({left:x((i+im.length)%im.length),behavior:calme?'auto':'smooth'});
 p.addEventListener('scroll',()=>{let i=0;im.forEach((_,k)=>{if(Math.abs(x(k)-p.scrollLeft)<Math.abs(x(i)-p.scrollLeft))i=k});if(p.scrollLeft+p.clientWidth>=p.scrollWidth-4)i=im.length-1;cur=i;c.textContent=(i+1)+' / '+im.length},{passive:true});
 p.addEventListener('error',e=>{e.target.remove();im=[...p.children];c.textContent=(Math.min(cur,im.length-1)+1)+' / '+im.length;if(im.length<2)$('.cmd').hidden=true;if(!im.length)$('.galerie').hidden=true},true);
 $('.av').addEventListener('click',()=>aller(cur-1));$('.ap').addEventListener('click',()=>aller(cur+1));
 const ba=$('.barre');new IntersectionObserver(e=>ba.classList.toggle('vis',!e[0].isIntersecting)).observe($('.hero .act'))}
// Photo supprimée à la source : pas d'image cassée à l'écran
{const rate=i=>{if(i.tagName==='IMG'&&!i.closest('.piste'))i.style.visibility='hidden'};addEventListener('error',e=>{if(e.target.tagName)rate(e.target)},true);
 $$('img[src]').forEach(i=>{if(i.complete&&!i.naturalWidth&&i.loading!=='lazy')rate(i)})}
ancre();addEventListener('load',()=>setTimeout(()=>document.documentElement.classList.add('pret'),100));
// Souris : anneau qui inverse les couleurs et grandit sur ce qui se clique
if(matchMedia('(any-hover:hover) and (any-pointer:fine)').matches){
 const c=document.createElement('div'),h=document.documentElement;c.className='curseur';c.setAttribute('aria-hidden','true');c.innerHTML='<i></i>';document.body.append(c);
 let x=0,y=0,cx=0,cy=0,vu=false,r=0,t0=0;
 const suivre=t=>{const k=calme?1:1-Math.exp(-Math.min(t-t0,50)/14);t0=t;cx+=(x-cx)*k;cy+=(y-cy)*k;const fin=Math.abs(x-cx)+Math.abs(y-cy)<.2;if(fin){cx=x;cy=y}c.style.transform=`translate3d(${cx}px,${cy}px,0)`;r=fin?0:requestAnimationFrame(suivre)};
 const cible=e=>c.classList.toggle('lien',!!(e&&e.closest&&e.closest('a,button,select,input,summary,label')));
 addEventListener('pointermove',e=>{if(e.pointerType==='touch')return;x=e.clientX;y=e.clientY;if(!vu){vu=true;cx=x;cy=y;h.classList.add('souris')}c.classList.remove('hors');cible(e.target);if(!r){t0=performance.now();r=requestAnimationFrame(suivre)}},{passive:true});
 addEventListener('pointerdown',()=>c.classList.add('appui'));addEventListener('pointerup',()=>c.classList.remove('appui'));addEventListener('pointercancel',()=>c.classList.remove('appui'));
 h.addEventListener('mouseleave',()=>c.classList.add('hors'));
 addEventListener('scroll',()=>{if(vu)cible(document.elementFromPoint(x,y))},{passive:true});
 // le menu passe au-dessus de tout : l'anneau y entre avec lui
 const m=$('.menu');new MutationObserver(()=>(m.open?m:document.body).append(c)).observe(m,{attributes:true,attributeFilter:['open']});

 // Molette : le défilement glisse jusqu'à sa cible au lieu d'avancer par crans
 let but=0,pos=0,a=0,q=0;
 const stop=()=>{if(a){cancelAnimationFrame(a);a=0}};
 const max=()=>h.scrollHeight-innerHeight;
 const pas=t=>{if(Math.abs(scrollY-pos)>4)pos=scrollY;const d=Math.min(t-q,50);q=t;pos+=(but-pos)*(1-Math.exp(-d/115));const fin=Math.abs(but-pos)<.4;if(fin)pos=but;scrollTo({top:pos,behavior:'instant'});a=fin?0:requestAnimationFrame(pas)};
 if(!calme)addEventListener('wheel',e=>{if(e.ctrlKey||e.metaKey||e.shiftKey||e.defaultPrevented||m.open||Math.abs(e.deltaX)>Math.abs(e.deltaY))return;
  e.preventDefault();const u=e.deltaMode===1?32:e.deltaMode===2?innerHeight:1;if(!a)but=pos=scrollY;but=borne(but+e.deltaY*u,0,max());if(!a){q=performance.now();a=requestAnimationFrame(pas)}},{passive:false});
 addEventListener('pointerdown',stop);addEventListener('keydown',stop)}

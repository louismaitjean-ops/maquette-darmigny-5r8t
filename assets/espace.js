// Espace perso (démonstration) : liste, ajout, modification, vente
const S=window.Stock,{esc,nb,eur,nom,photo}=S,$=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const ecrans={entree:$('#entree'),liste:$('#liste'),form:$('#edition')},f=$('#edition form');
let vue='ligne',cours=null,photos=[],neuves=[],sale=false,lot=0;
const montrer=e=>{for(const k in ecrans)ecrans[k].hidden=k!==e;$('.haut a').hidden=e==='entree';scrollTo(0,0)};
// Messages
let min;const dire=(t,bouton,action)=>{const m=$('#message');clearTimeout(min);m.innerHTML=`<span>${esc(t)}</span>`;if(bouton){const b=document.createElement('button');b.type='button';b.textContent=bouton;b.onclick=()=>{m.classList.remove('vu');action()};m.append(b)}m.classList.add('vu');min=setTimeout(()=>m.classList.remove('vu'),9000)};
const essai=f=>{try{f();return true}catch{dire('La mémoire de ce navigateur est pleine ou bloquée. Rien n’a été enregistré.');return false}};

// Liste
const liste=()=>{const t=S.tous(),v=t.filter(c=>c.vendu),l=t.filter(c=>!c.vendu),q=$('#chercher').value.trim().toLowerCase();
 $('#n-ligne').textContent=l.length;$('#n-vendus').textContent=v.length;
 $$('.onglets button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===vue));
 const r=(vue==='ligne'?l:v).filter(c=>(nom(c)+' '+c.version).toLowerCase().includes(q));
 $('#vehicules').innerHTML=r.map(c=>`<li data-id="${esc(c.id)}"><img ${photo(c.photos[0])} width="160" height="120" alt="" loading="lazy"><div class="quoi"><h3>${esc(nom(c))}</h3><p>${eur(c.prix)}<span>${esc(c.an)}</span><span>${nb(c.km)} km</span></p></div><div class="faire">${c.vendu?`<button type="button" data-a="remettre">Remettre en vente</button>${c.ajout?'<button type="button" data-a="oter">Supprimer</button>':''}`:`<button type="button" data-a="modifier">Modifier</button><button type="button" data-a="vendu">Vendu</button>`}</div></li>`).join('')||`<li class="rien">${q?'Aucun véhicule ne correspond à cette recherche.':vue==='ligne'?'Aucun véhicule en ligne. Ajoutez le premier.':'Les véhicules marqués « Vendu » arrivent ici.'}</li>`;
 S.images($('#vehicules'))};
$('#vehicules').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.closest('li').dataset.id,c=S.trouver(id),a=b.dataset.a;
 if(a==='modifier')ouvrir(c);
 if(a==='vendu'&&essai(()=>S.vendre(id,true))){liste();dire(nom(c)+' est retiré du site.','Annuler',()=>{S.vendre(id,false);liste()})}
 if(a==='remettre'&&essai(()=>S.vendre(id,false))){liste();dire(nom(c)+' est de nouveau en ligne.')}
 if(a==='oter'&&confirm(`Supprimer définitivement ${nom(c)} et ses photos ?`)){S.oter(id);S.jeter(c.photos).catch(()=>{});liste();dire(nom(c)+' est supprimé.')}});
$('.onglets').addEventListener('click',e=>{const b=e.target.closest('button');if(b){vue=b.dataset.v;liste()}});
$('#chercher').addEventListener('input',liste);$('#ajouter').addEventListener('click',()=>ouvrir());
$('#entrer').addEventListener('click',()=>{try{sessionStorage.setItem('espace','1')}catch{}liste();montrer('liste')});
$('#zero').addEventListener('click',async()=>{if(!confirm('Effacer tous vos essais et retrouver les véhicules de départ ?'))return;try{await S.zero();vue='ligne';liste();dire('La démo est remise à zéro.')}catch{dire('La remise à zéro n’a pas fonctionné. Fermez les autres onglets du site, puis réessayez.')}});

// Formulaire
const V=k=>f.elements[k].value.trim(),entier=k=>parseInt(V(k).replace(/\D/g,''),10)||0;
const ouvrir=c=>{cours=c||null;f.reset();lot++;neuves=[];photos=c?[...c.photos]:[];$('#edition h1').textContent=c?'Modifier le véhicule':'Ajouter un véhicule';$('#publier').textContent=c?'Enregistrer':'Publier';
 if(c){for(const k of['marque','modele','version','couleur','court','garantie','energie','boite'])f.elements[k].value=c[k]||'';f.elements.prix.value=nb(c.prix);f.elements.km.value=nb(c.km);f.elements.an.value=c.an;f.elements.ch.value=c.ch||'';f.elements.url.value=c.url||'';f.elements.desc.value=c.desc.join('\n\n');f.elements.equip.value=c.equip.join('\n');$$('[name=cats]').forEach(x=>x.checked=c.cats.includes(x.value))}
 $$('.err').forEach(x=>x.textContent='');$$('[aria-invalid]').forEach(x=>x.removeAttribute('aria-invalid'));$('details').open=!!c;vignettes();apercu();montrer('form');sale=false};
const fermer=()=>{if(sale&&!confirm('Quitter sans enregistrer vos changements ?'))return;lot++;S.jeter(neuves).catch(()=>{});neuves=[];sale=false;liste();montrer('liste')};
$('#annuler').addEventListener('click',fermer);addEventListener('beforeunload',e=>{if(sale)e.preventDefault()});
const vignettes=()=>{$('#photos').innerHTML=photos.map((p,i)=>`<li><img ${photo(p)} alt="Photo ${i+1}">${i?'':'<b>Photo principale</b>'}<div>${i?`<button type="button" data-i="${i}" data-a="un">En premier</button>`:''}<button type="button" data-i="${i}" data-a="x" aria-label="Retirer la photo ${i+1}">Retirer</button></div></li>`).join('');S.images($('#photos'))};
$('#photos').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const p=photos.splice(+b.dataset.i,1)[0];if(b.dataset.a==='un')photos.unshift(p);sale=true;vignettes();apercu()});
// Réduit chaque photo : plus rapide à charger, et sans les données de position du téléphone
const reduire=async fich=>{const u=URL.createObjectURL(fich),i=new Image;try{i.src=u;await i.decode();const k=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement('canvas');c.width=Math.round(i.naturalWidth*k);c.height=Math.round(i.naturalHeight*k);c.getContext('2d').drawImage(i,0,0,c.width,c.height);return await new Promise((ok,non)=>c.toBlob(b=>b?ok(b):non(),'image/jpeg',.82))}finally{URL.revokeObjectURL(u)}};
let enCours=0;
$('#fichiers').addEventListener('change',async e=>{const l=[...e.target.files],moi=lot;e.target.value='';if(!l.length)return;const et=$('#etat-photos');let rate=0,n=0;enCours++;$('#publier').disabled=true;
 for(const x of l){et.textContent=`Préparation des photos : ${++n} sur ${l.length}`;if(photos.length>=30){rate+=l.length-n+1;break}
  try{const k=await S.poser(await reduire(x));if(moi!==lot){S.jeter([k]).catch(()=>{});break}photos.push(k);neuves.push(k);sale=true;vignettes()}catch{rate++}}
 enCours--;if(!enCours)$('#publier').disabled=false;if(moi!==lot)return et.textContent='';et.textContent=rate?`${rate} photo${rate>1?'s n’ont':' n’a'} pas pu être ajoutée${rate>1?'s':''} (30 au maximum, format JPG ou PNG conseillé).`:'';if(photos.length)erreur('photos','');apercu()});
const fiche=()=>({...(cours||{id:'n'+Date.now().toString(36),ajout:true,mec:'',cv:0,portes:'',places:'',crit:'',note:''}),marque:V('marque'),modele:V('modele'),version:V('version'),prix:entier('prix'),km:entier('km'),an:entier('an'),energie:V('energie'),boite:V('boite'),ch:entier('ch'),couleur:V('couleur'),court:V('court'),garantie:V('garantie'),url:S.lienLC(V('url')),desc:V('desc').split(/\n+/).map(x=>x.trim()).filter(Boolean),equip:V('equip').split('\n').map(x=>x.trim()).filter(Boolean),cats:[...new Set([...$$('[name=cats]:checked').map(x=>x.value),...(V('energie').startsWith('Hybride')?['hybride']:[])])],photos:[...photos]});
const apercu=()=>{const c=fiche();$('#apercu').innerHTML=`<div class="ph">${c.photos[0]?`<img ${photo(c.photos[0])} alt="">`:'<span>Votre photo principale</span>'}</div><small>${esc(c.marque||'Marque')}</small><h3>${esc(c.modele||'Modèle')}</h3><p class="tags"><span>${c.prix?eur(c.prix):'Prix'}</span>${c.an?`<span>${c.an}</span>`:''}${V('km')?`<span>${nb(c.km)} km</span>`:''}${c.energie?`<span>${esc(c.energie)}</span>`:''}</p>`;S.images($('#apercu'))};
f.addEventListener('input',e=>{sale=true;if(['prix','km'].includes(e.target.name)){const v=e.target.value.replace(/\D/g,'').slice(0,7);e.target.value=v?nb(+v):''}if(e.target.name&&e.target.getAttribute('aria-invalid'))erreur(e.target.name,'');apercu()});
const erreur=(k,t)=>{const z=$('#e-'+k),c=k==='photos'?$('#fichiers'):f.elements[k];z.textContent=t;if(t){c.setAttribute('aria-invalid','true');c.setAttribute('aria-describedby','e-'+k)}else c.removeAttribute('aria-invalid')};
f.addEventListener('submit',e=>{e.preventDefault();if(enCours)return;const c=fiche(),an=new Date().getFullYear()+1;
 const t={photos:c.photos.length?'':'Ajoutez au moins une photo.',marque:c.marque?'':'Indiquez la marque.',modele:c.modele?'':'Indiquez le modèle.',prix:c.prix?'':'Indiquez le prix.',km:V('km')?'':'Indiquez le kilométrage.',an:c.an>=1900&&c.an<=an?'':'Indiquez l’année, par exemple 2019.',energie:c.energie?'':'Choisissez l’énergie.',boite:c.boite?'':'Choisissez la boîte.',url:!V('url')||c.url?'':'Collez l’adresse complète de l’annonce La Centrale, ou laissez vide.'};
 for(const k in t)erreur(k,t[k]);const p=Object.keys(t).find(k=>t[k]);
 if(p){const x=p==='photos'?$('#fichiers'):f.elements[p];if(x.closest('details'))x.closest('details').open=true;x.focus();x.scrollIntoView({block:'center'});return}
 const avant=cours?cours.photos:[];if(!essai(()=>S.garder(c)))return;
 S.jeter([...avant,...neuves].filter(x=>!c.photos.includes(x))).catch(()=>{});neuves=[];sale=false;vue='ligne';$('#chercher').value='';liste();montrer('liste');
 dire(nom(c)+(cours?' est à jour sur le site.':' est en ligne.'),'Voir la fiche',()=>{location.href=S.fiche(c)})});
addEventListener('storage',()=>{if(!ecrans.liste.hidden)liste()});
let deja;try{deja=sessionStorage.getItem('espace')}catch{}
if(deja){liste();montrer('liste')}else montrer('entree');

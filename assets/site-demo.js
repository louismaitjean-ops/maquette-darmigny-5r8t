// Site public : applique les essais faits dans l'espace perso (chargé avant app.js)
(()=>{const S=window.Stock,fiche=document.body.dataset.fiche;if(!S||!S.change()&&!fiche)return;
 const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)],{esc,nb,eur,nom,photo}=S;
 const b=document.body.dataset.base||'',FD='<svg class="f" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13.5 6.5 19 12l-5.5 5.5"/></svg>',EXT='target="_blank" rel="noopener"';
 const dispo=S.enLigne(),modifs=S.lire().modifs;
 const tuile=(c,i)=>{const n=esc(nom(c)),l=S.lienLC(c.url),f=c.photos[Math.min(3,c.photos.length-1)];
  return`<article class="tuile${i>5?' plus':''}" data-c="${esc(c.cats.join(' '))}"><img ${photo(c.photos[0],1)} width="1200" height="900" loading="lazy" alt="${n}"><img class="b" ${f.startsWith('idb:')?'':photo(f,1).replace('src=','data-src=')} width="1200" height="900" alt="">
<h3><small>${esc(c.marque)}</small>${esc(c.modele)}</h3><div class="pied"><p class="tags"><span>${eur(c.prix)}</span><span>${esc(c.an)}</span><span>${nb(c.km)} km</span><span>${esc(c.energie)}</span></p><p class="des">${esc(S.phrase(c))}</p>
${l?`<a class="lc" href="${esc(l)}" ${EXT} aria-label="${n} sur La Centrale (nouvel onglet)">Voir sur La Centrale ↗</a>`:''}</div><a class="go" href="${b+S.fiche(c)}" aria-label="Voir la fiche ${n}"><span>Voir la fiche</span>${FD}</a></article>`};
 const petite=c=>`<a class="pc" href="${b+S.fiche(c)}"><img ${photo(c.photos[0])} width="800" height="600" loading="lazy" alt=""><span>${esc(nom(c))}<small>${eur(c.prix)}</small></span><i>${FD}</i></a>`;
 // Grille des véhicules
 const g=$('.tuiles');
 if(g){g.innerHTML=dispo.map(tuile).join('');const n=dispo.length,t=`Voir ${n>1?'les '+n+' véhicules':'les véhicules'}`;
  $('.tout').textContent=t;$('.hero .act .btn').textContent=t;if(n<=6)$('.tout').remove()}
 // Fiche ajoutée, modifiée ou vendue
 const id=fiche==='?'?new URLSearchParams(location.search).get('v'):fiche,c=id&&S.trouver(id);
 if(fiche==='?'&&!c){$('main').innerHTML='<section class="txt-legal"><h1>Véhicule introuvable</h1><p>Cette fiche n’est pas enregistrée dans ce navigateur.</p><p><a class="btn n" href="index.html#vehicules">Voir les véhicules</a></p></section>'}
 else if(c&&(fiche==='?'||modifs[id])){const n=esc(nom(c)),l=c.vendu?'':S.lienLC(c.url),TEL='<a class="btn v" href="tel:+33613876499">Appeler le 06 13 87 64 99</a>',P=c.photos;
  const lc=t=>l?`<a class="btn r" href="${esc(l)}" ${EXT}>${t} ↗</a>`:'',dl=[['Mise en circulation',c.mec],['Puissance',c.ch&&c.ch+' ch'],['Puissance fiscale',c.cv&&c.cv+' CV'],['Couleur',c.couleur],['Portes',c.portes],['Places',c.places],['Crit’Air',c.crit],['Garantie',c.garantie]].filter(x=>x[1]);
  const ch=[[c.ch,'ch','Puissance'],[nb(c.km),'km'+(c.note?'*':''),'Kilométrage'],[c.an,'','Année'],[c.boite,'','Boîte'],[c.energie,'','Énergie']].filter(x=>x[0]);
  const eto=$('footer template')?.innerHTML||'';
  document.title=`${nom(c)} ${c.an}, ${c.vendu?'vendu':eur(c.prix)} | Darmigny Automobiles`;
  $('main').innerHTML=`<section class="hero vh"><div class="vue"><img class="on" ${photo(P[0],1)} width="1200" height="900" alt="${n}"></div>
<div class="txt"><p class="mq">${esc(c.marque)}</p><h1>${esc(c.modele)}</h1><p class="in">${esc(c.version)}</p><p class="prix">${c.vendu?'Vendu':eur(c.prix)}</p><div class="act">${c.vendu?`<a class="btn v" href="${b}index.html#vehicules">Voir les véhicules disponibles</a>`:lc('Voir l’annonce sur La Centrale')+TEL}</div></div></section>
<section class="chiffres"><dl>${ch.map(x=>`<div><dd>${esc(x[0])}<small>${x[1]}</small></dd><dt>${x[2]}</dt></div>`).join('')}</dl>${c.note?`<p class="min2">* ${esc(c.note)}</p>`:''}</section>
<section class="recit"><h2>${esc(S.phrase(c))}</h2><div>${c.desc.map(t=>`<p>${esc(t)}</p>`).join('')}<a class="gnote" href="${b}index.html#avis">${eto}<span>Garage noté 5/5 sur Google, 42 avis</span></a></div></section>
<section class="galerie"><div class="piste" tabindex="0" role="group" aria-label="Photos ${n}">${P.map((u,k)=>`<img ${photo(u)} width="800" height="600" alt="${n}, photo ${k+1}">`).join('')}</div>
<div class="cmd"${P.length<2?' hidden':''}><span>1 / ${P.length}</span><button type="button" class="av" aria-label="Photo précédente">${FD}</button><button type="button" class="ap" aria-label="Photo suivante">${FD}</button></div></section>
${c.equip.length||dl.length?`<section class="det">${c.equip.length?`<div><h2>Équipements</h2><ul>${c.equip.map(t=>`<li>${esc(t)}</li>`).join('')}</ul></div>`:''}${dl.length?`<div><h2>Fiche technique</h2><dl class="tb">${dl.map(x=>`<div><dt>${x[0]}</dt><dd>${esc(x[1])}</dd></div>`).join('')}</dl></div>`:''}</section>`:''}
<section class="decou"><h2>À voir aussi</h2><div class="trois">${dispo.filter(x=>x.id!==c.id).sort((x,y)=>Math.abs(x.prix-c.prix)-Math.abs(y.prix-c.prix)).slice(0,3).map(petite).join('')}</div></section>
<div class="barre">${lc('Voir sur La Centrale')}<a class="btn n" href="tel:+33613876499">Appeler</a></div>`}
 // Petites cartes : prix à jour, et un véhicule vendu laisse sa place à un autre
 const pris=new Set,cle=a=>a.getAttribute('href').replace(b,''),par=new Map(S.tous().map(x=>[S.fiche(x),x]));
 const pcs=$$('.pc');pcs.forEach(a=>pris.add(cle(a)));
 pcs.forEach(a=>{let x=par.get(cle(a));if(!x||!x.vendu&&!modifs[x.id])return;
  if(x.vendu){x=dispo.find(y=>!pris.has(S.fiche(y))&&y.id!==id);if(!x)return a.remove();pris.add(S.fiche(x))}a.outerHTML=petite(x)});
 S.images()})();

// Démo de l'espace perso. Les essais sont gardés dans ce navigateur seulement :
// la vraie version remplacera ce fichier par un serveur avec connexion protégée.
window.Stock=(()=>{
 const CLE='darmigny-demo',SI=window.STOCK_INITIAL||[];
 const lire=()=>{try{const d=JSON.parse(localStorage.getItem(CLE));if(d&&d.modifs&&Array.isArray(d.ajouts))return d}catch{}return{modifs:{},ajouts:[]}};
 const ecrire=d=>localStorage.setItem(CLE,JSON.stringify(d));
 const tous=()=>{const d=lire();return[...d.ajouts,...SI.map(c=>({...c,...d.modifs[c.id]}))]};
 const enLigne=()=>tous().filter(c=>!c.vendu);
 const trouver=id=>tous().find(c=>c.id===id);
 const garder=c=>{const d=lire(),i=d.ajouts.findIndex(x=>x.id===c.id);if(SI.some(x=>x.id===c.id))d.modifs[c.id]=c;else if(i>=0)d.ajouts[i]=c;else d.ajouts.unshift(c);ecrire(d)};
 const vendre=(id,oui)=>{const c=trouver(id);if(c)garder({...c,vendu:oui})};
 const oter=id=>{const d=lire();d.ajouts=d.ajouts.filter(c=>c.id!==id);ecrire(d)};
 // Photos prises au téléphone : trop lourdes pour localStorage, donc IndexedDB
 let base;const db=()=>base||(base=new Promise((ok,non)=>{const r=indexedDB.open(CLE,1);r.onupgradeneeded=()=>r.result.createObjectStore('photos');r.onsuccess=()=>ok(r.result);r.onerror=()=>non(r.error)}));
 const op=async(mode,f)=>{const b=await db();return new Promise((ok,non)=>{const t=b.transaction('photos',mode),r=f(t.objectStore('photos'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>non(t.error)})};
 const urls={};
 const poser=async blob=>{const k='idb:'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);await op('readwrite',s=>s.put(blob,k));return k};
 const url=async p=>{if(!p.startsWith('idb:'))return p;if(!urls[p]){const b=await op('readonly',s=>s.get(p));if(!b)return'';urls[p]=URL.createObjectURL(b)}return urls[p]};
 const jeter=l=>{const k=l.filter(p=>p.startsWith('idb:'));return k.length?op('readwrite',s=>{k.forEach(x=>s.delete(x))}):Promise.resolve()};
 const zero=async()=>{localStorage.removeItem(CLE);await op('readwrite',s=>s.clear())};
 // Pose la bonne adresse sur chaque <img data-p="...">
 const images=(r=document)=>r.querySelectorAll('img[data-p]').forEach(async i=>{const p=i.dataset.p;i.removeAttribute('data-p');try{const u=await url(p);if(u)i.src=u}catch{}});
 const esc=s=>String(s??'').replace(/'/g,'’').replace(/[&<>"]/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[x]));
 const nb=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u202f'),eur=n=>nb(n)+'\u00a0€',nom=c=>c.marque+' '+c.modele;
 const grand=u=>u.replace('/large-','/').replace('.webp','.jpg');
 const photo=(p,plein)=>p.startsWith('idb:')?`data-p="${esc(p)}"`:`src="${esc(plein?grand(p):p)}"`;
 // N'accepte que de vraies adresses La Centrale
 const lienLC=u=>{try{const x=new URL(u);return x.protocol==='https:'&&/(^|\.)lacentrale\.fr$/.test(x.hostname)?x.href:''}catch{return''}};
 const phrase=c=>c.court||`${nom(c)} de ${c.an}, ${nb(c.km)} km, ${c.energie.toLowerCase()}, boîte ${c.boite.toLowerCase()}.`;
 const change=()=>{const d=lire();return d.ajouts.length+Object.keys(d.modifs).length>0};
 const fiche=c=>c.ajout?`fiche.html?v=${encodeURIComponent(c.id)}`:`vehicules/${c.slug}.html`;
 return{lire,tous,enLigne,trouver,garder,vendre,oter,poser,url,jeter,zero,images,esc,nb,eur,nom,photo,lienLC,phrase,change,fiche}})();

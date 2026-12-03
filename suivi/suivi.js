(() => {
'use strict';
const $=id=>document.getElementById(id);
const texts={
fr:{title:'Votre ressenti après la séance',intro:'Vos réponses facultatives sont réservées au cabinet. Ce formulaire ne remplace pas une consultation médicale. En cas de symptôme inquiétant, contactez un professionnel de santé.',feeling:'Comment vous sentez-vous depuis votre massage ?',pain:'Douleur actuelle (0 à 10)',tension:'Tension musculaire (0 à 10)',improvements:'Améliorations constatées',discomfort:'Inconfort éventuel',comments:'Remarques ou suggestions',consent:'J’accepte que mes réponses soient conservées dans mon dossier de suivi au cabinet.',send:'Envoyer mes réponses',checking:'Vérification du lien…',invalid:'Ce lien est indisponible, expiré ou déjà utilisé.',error:'Impossible de transmettre vos réponses. Veuillez réessayer.',empty:'Veuillez renseigner au moins une réponse.',sent:'Merci pour votre retour. Vos réponses ont été transmises au cabinet.'},
en:{title:'How you feel after your session',intro:'Your optional answers are confidential to the practice. This form is not medical advice. If you have concerning symptoms, contact a healthcare professional.',feeling:'How have you felt since your massage?',pain:'Current pain (0 to 10)',tension:'Muscle tension (0 to 10)',improvements:'Improvements noticed',discomfort:'Any discomfort',comments:'Comments or suggestions',consent:'I agree to my answers being kept in my follow-up record at the practice.',send:'Submit my answers',checking:'Checking your link…',invalid:'This link is unavailable, expired or already used.',error:'Unable to submit your answers. Please try again.',empty:'Please provide at least one answer.',sent:'Thank you for your feedback. Your answers have been sent to the practice.'}
};
let lang='fr',state='checking',chosen=false,ready=false;
const token=location.hash.slice(1);
if(history.replaceState)history.replaceState(null,'',location.pathname);
const base='https://europe-west6-serenity-relax-gestion.cloudfunctions.net/';
const render=()=>{document.documentElement.lang=lang;document.querySelectorAll('[data-t]').forEach(el=>el.textContent=texts[lang][el.dataset.t]);document.querySelectorAll('[data-lang]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.lang===lang)));$('state').textContent=state?texts[lang][state]:'';};
document.querySelectorAll('[data-lang]').forEach(el=>el.addEventListener('click',()=>{chosen=true;lang=el.dataset.lang==='en'?'en':'fr';render();}));
document.querySelectorAll('textarea').forEach(el=>el.addEventListener('input',()=>{el.style.height='auto';el.style.height=el.scrollHeight+'px';}));
const post=(endpoint,data)=>fetch(base+endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({token,...data}),cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
render();
if(!/^[A-Za-z0-9_-]{43}$/.test(token)){state='invalid';render();return;}
post('getNativeFollowup',{}).then(async r=>{if(!r.ok){state=r.status>=500?'error':'invalid';render();return;}const j=await r.json();if(!chosen)lang=j.language==='en'?'en':'fr';ready=true;state='';$('followup').hidden=false;render();}).catch(()=>{state='error';render();});
$('followup').addEventListener('submit',async e=>{
 e.preventDefault();if(!ready||$('send').disabled)return;
 const data={consent:$('consent').checked};for(const k of ['feeling','improvements','discomfort','comments'])data[k]=$(k).value.trim();for(const k of ['pain','tension'])data[k]=$(k).value===''?null:Number($(k).value);
 if(!Object.keys(data).some(k=>k!=='consent'&&data[k]!==null&&data[k]!=='')){state='empty';render();return;}
 $('send').disabled=true;try{const r=await post('submitNativeFollowup',{data});if(r.ok){ready=false;$('followup').reset();$('followup').hidden=true;state='sent';}else if(r.status===410){ready=false;$('followup').reset();$('followup').hidden=true;state='invalid';}else state='error';}catch{state='error';}finally{$('send').disabled=false;render();}
});
})();
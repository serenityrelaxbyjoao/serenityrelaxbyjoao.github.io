const fs=require('fs');
const files=['index.html','massages.html','quel-massage.html','qui-suis-je.html','contact.html','avis.html','faq.html','conditions.html','conditions-bons-cadeaux.html','confidentialite-bons-cadeaux.html','offres/index.html','offres/black-friday-2026.html','bons-cadeaux/index.html','bons-cadeaux/confirmation/index.html','reservation/index.html'];
let n=0;
for(const f of files){
 if(!fs.existsSync(f))continue;
 let h=fs.readFileSync(f,'utf8');const o=h;
 h=h.replace(/<nav\b[^>]*>[\s\S]*?<\/nav>/g,nav=>nav
   .replace(/[ \t]*<a [^>]*data-home-link[^>]*>[^<]*<\/a>\r?\n?/g,'')
   .replace(/[ \t]*<a [^>]*href="[^"]*avis\.html"[^>]*>Avis<\/a>\r?\n?/g,'')
   .replace(/[ \t]*<a [^>]*href="[^"]*faq\.html"[^>]*>FAQ<\/a>\r?\n?/g,''));
 // pied de page : Avis · FAQ avant le lien « Conditions générales »
 h=h.replace(/<a href="([^"]*)conditions\.html">Conditions générales et confidentialité<\/a>/,(m,p)=>/avis\.html/.test(h.split('<footer')[1]||'')?m:`<a href="${p}avis.html">Avis</a> · <a href="${p}faq.html">FAQ</a> · ${m}`);
 if(h!==o){fs.writeFileSync(f,h);n++;console.log('menu:',f)}
}
console.log(n,'pages');

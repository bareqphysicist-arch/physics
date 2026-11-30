{
const ss=window.speechSynthesis;let cur=null;
function say(b){const a=b.dataset.a,t=document.getElementById(b.dataset.t);
  if(cur){cur.pause();cur=null}try{ss&&ss.cancel()}catch(e){}
  const tts=()=>{if(!ss||!t){b.textContent='الصوت غير متاح';return}const u=new SpeechSynthesisUtterance(t.textContent);u.lang='ar-SA';u.rate=.95;ss.speak(u)};
  if(!a){tts();return}
  const au=new Audio('audio/'+a+'.mp3');cur=au;
  au.play().catch(tts);au.onerror=()=>{if(cur===au){cur=null;tts()}}}
document.addEventListener('click',e=>{const b=e.target.closest('.say');if(b)say(b)});
}

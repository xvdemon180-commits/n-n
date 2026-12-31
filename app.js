
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const screens=$$('.screen'), order=['home','clues','universe','memories','timeline','letters','stars','surprise','movie','games','future','ending'];
const labels={home:'THE INVITATION',clues:'THE HIDDEN CLUES',universe:'OUR LITTLE UNIVERSE',memories:'OUR MEMORIES',timeline:'OUR TIMELINE',letters:'OPEN WHEN',stars:'OUR CONSTELLATION',surprise:'THE SURPRISE',movie:'OUR MOVIE',games:'LITTLE ADVENTURES',future:'BEYOND TODAY',ending:'TO BE CONTINUED'};
const storageKey='nn-260326-progress-v2';
let state={unlocked:false,clues:[],visited:['home'],language:'en'};
try{state={...state,...JSON.parse(localStorage.getItem(storageKey)||'{}')}}catch{}
let current='home';
function save(){localStorage.setItem(storageKey,JSON.stringify(state))}
function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2300)}
function show(id,force=false){
 if(!order.includes(id))return;
 if(['universe','memories','timeline','letters','stars','surprise','movie','games','future','ending'].includes(id)&&!state.unlocked&&!force){toast('Find all three clues to open this chapter. ✦');return}
 current=id;
 screens.forEach(s=>s.classList.toggle('active',s.id===id));
 state.visited=[...new Set([...state.visited,id])];save();
 $('#chapterLabel').textContent=labels[id]||id.toUpperCase();
 $('#home').scrollIntoView({behavior:'smooth',block:'start'});
 $('#clueCount').textContent=`${state.clues.length} / 3 stars found`;
 $('#clueProgress').style.width=(state.clues.length/3*100)+'%';
 $('#unlockBtn').classList.toggle('hidden',state.clues.length<3);
 $('#unlockBtn').textContent='Open the gate ↗';
}
$$('[data-go]').forEach(b=>b.addEventListener('click',()=>show(b.dataset.go)));
$$('[data-back]').forEach(b=>b.addEventListener('click',()=>{let i=order.indexOf(current);show(order[Math.max(0,i-1)],true)}));
$$('[data-next]').forEach(b=>b.addEventListener('click',()=>{let i=order.indexOf(current);if(current==='clues'&&state.clues.length<3){toast('The gate is still waiting for its three stars.');return}show(order[Math.min(order.length-1,i+1)],true)}));
$$('[data-clue]').forEach(b=>{if(state.clues.includes(+b.dataset.clue))b.classList.add('found');b.addEventListener('click',()=>{let n=+b.dataset.clue;if(!state.clues.includes(n)){state.clues.push(n);b.classList.add('found');save();$('#clueCount').textContent=`${state.clues.length} / 3 stars found`;$('#clueProgress').style.width=(state.clues.length/3*100)+'%';toast(['A little beginning.','A little promise.','A little forever.'][n]);if(state.clues.length===3){state.unlocked=true;save();$('#unlockBtn').classList.remove('hidden');$('#clueMessage').textContent='You found them all. The gate remembers you.'}}})});
$('#unlockBtn').addEventListener('click',()=>show('universe',true));
const notes={miss:'If you miss me, look at the sky for a second. Somewhere beneath the same stars, I am wishing you a beautiful day. Distance is only a space between places, not between hearts.',sad:'You do not have to be okay every second. Take your time, breathe, and remember that you deserve gentleness. I am always cheering for you.',smile:'Here is your reminder: your smile makes ordinary moments feel special. So this note has one tiny mission — make you smile, even a little.',future:'To whatever version of us is reading this: I hope we kept choosing kindness, patience, laughter, and each other.'};
$$('[data-letter]').forEach(b=>b.addEventListener('click',()=>{$('#letterReveal').textContent=notes[b.dataset.letter];$('#letterReveal').classList.remove('hidden')}));
$$('[data-star]').forEach(b=>b.addEventListener('click',()=>{$('#starMessage').textContent=b.dataset.star}));
$('#giftBtn').addEventListener('click',()=>{$('#giftReveal').classList.remove('hidden');$('#giftBtn').textContent='Surprise unlocked ♡';});
let deck=['✦','✦','♡','♡','☾','☾'],first=null,lock=false,matches=0;
function buildGame(){deck=[...deck].sort(()=>Math.random()-.5);first=null;lock=false;matches=0;$('#gameStatus').textContent='Find all three pairs.';$('#memoryGame').innerHTML='';deck.forEach((v,i)=>{let b=document.createElement('button');b.textContent='?';b.setAttribute('aria-label','Hidden memory card');b.addEventListener('click',()=>{if(lock||b.classList.contains('open'))return;b.classList.add('open');b.textContent=v;if(first===null){first={b,v};return}if(first.v===v){matches++;first=null;if(matches===3)$('#gameStatus').textContent='All pairs found. A perfect little match. ♡'}else{lock=true;let old=first.b;first=null;setTimeout(()=>{old.classList.remove('open');old.textContent='?';b.classList.remove('open');b.textContent='?';lock=false},700)}});$('#memoryGame').appendChild(b)})}
$('#resetGame').addEventListener('click',buildGame);buildGame();
let caught=0;
function moveStar(){let b=$('#catchStar');b.style.left=(Math.random()*78+5)+'%';b.style.top=(Math.random()*65+5)+'%'}
$('#catchStar').addEventListener('click',()=>{caught++;$('#catchStatus').textContent=`Stars caught: ${caught} / 5`;moveStar();if(caught>=5){toast('Make a wish. ✨');caught=0;$('#catchStatus').textContent='Your wish is yours to keep.'}});
moveStar();
function countdown(){let target=new Date('2027-03-26T00:00:00+04:00'),diff=Math.max(0,target-Date.now()),days=Math.floor(diff/86400000),hrs=Math.floor(diff%86400000/3600000),mins=Math.floor(diff%3600000/60000);$('#countdown').textContent=`${days}d ${hrs}h ${mins}m`}
countdown();setInterval(countdown,60000);
const audio=$('#ambientAudio');
$('#soundBtn').addEventListener('click',()=>{if(!audio.src){toast('Add an audio file and set its path in app.js to enable music.');return}if(audio.paused){audio.play().then(()=>$('#soundBtn').innerHTML='♫ <span>Pause</span>').catch(()=>toast('Tap again to allow music.'))}else{audio.pause();$('#soundBtn').innerHTML='♫ <span>Music</span>'}});
$('#langBtn').addEventListener('click',()=>{let ar=document.documentElement.lang!=='ar';document.documentElement.lang=ar?'ar':'en';document.documentElement.dir=ar?'rtl':'ltr';$('#langBtn').textContent=ar?'English':'العربية';toast(ar?'تم تغيير اتجاه العرض.':'Language direction changed.')});
if(state.clues.length){$$('[data-clue]').forEach(b=>{if(state.clues.includes(+b.dataset.clue))b.classList.add('found')});$('#clueCount').textContent=`${state.clues.length} / 3 stars found`;$('#clueProgress').style.width=(state.clues.length/3*100)+'%';if(state.clues.length===3){state.unlocked=true;$('#unlockBtn').classList.remove('hidden')}}
if(state.unlocked)$('#clueMessage').textContent='The gate remembers you. You can continue your story.';
show('home',true);

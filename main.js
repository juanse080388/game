const board = document.getElementById('game-board');
const movesEl = document.getElementById('moves');
const timeEl = document.getElementById('time');
const pairsEl = document.getElementById('pairs');
const restartBtn = document.getElementById('restartBtn');

const victoryModal = document.getElementById('victory');
const finalMoves = document.getElementById('finalMoves');
const finalTime = document.getElementById('finalTime');
const playAgainBtn = document.getElementById('playAgain');
const petalArea = document.getElementById('petal-area');

const sfxFlip = document.getElementById('sfx-flip');
const sfxMatch = document.getElementById('sfx-match');
const sfxFail = document.getElementById('sfx-fail');
const sfxWin = document.getElementById('sfx-win');

function playSound(el){
  if(!el) return;
  try { el.currentTime = 0; el.play().catch(()=>{}); } catch(e){}
}

// detener sonido (especialmente sfxWin)
function stopSound(el){
  if(!el) return;
  try { el.pause(); el.currentTime = 0; } catch(e){}
}

const IMG_COUNT = 12;
const images = [];
for(let i=1;i<=IMG_COUNT;i++) images.push(`img/${i}.jpg`);
const cardBack = 'img/back.jpg';

let cards=[], first=null, second=null, lock=false, moves=0, matches=0, timer=null, seconds=0;

function formatTime(s){
  return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;
}

function startTimer(){
  if(timer) return;
  timer = setInterval(()=>{ seconds++; timeEl.textContent=formatTime(seconds); },1000);
}

function stopTimer(){
  clearInterval(timer);
  timer = null;
}

function shuffle(arr){
  for(let i=arr.length-1;i>0;i--){
    const j = Math.floor(Math.random()*(i+1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function buildCards(){
  board.innerHTML='';
  cards=[...images,...images];
  shuffle(cards);
  pairsEl.textContent = images.length;

  cards.forEach((src, idx)=>{
    const card = document.createElement('button');
    card.className='card';
    card.dataset.src=src;
    card.innerHTML=`
      <div class="card-face front">
        <div class="back-logo"><img src="${cardBack}" alt="dorso"></div>
      </div>
      <div class="card-face back">
        <img src="${src}" alt="imagen ${idx+1}">
      </div>
    `;
    card.addEventListener('click', ()=>onCardClick(card));
    board.appendChild(card);
  });

  moves=0; seconds=0; matches=0; first=null; second=null; lock=false;
  movesEl.textContent = moves;
  timeEl.textContent = formatTime(seconds);

  stopTimer();
  stopSound(sfxWin); // Detener música de victoria si estaba sonando
}

function onCardClick(card){
  if(lock || card.classList.contains('matched') || card===first) return;

  playSound(sfxFlip);
  card.classList.add('flipped');

  if(!first){
    first=card;
    startTimer();
    return;
  }

  second=card;
  moves++; movesEl.textContent = moves;

  if(first.dataset.src === second.dataset.src){
    playSound(sfxMatch);
    first.classList.add('matched');
    second.classList.add('matched');
    first=null; second=null; matches++;
    if(matches===images.length){
      stopTimer();
      setTimeout(showVictory, 450);
    }
    return;
  }

  playSound(sfxFail);
  lock=true;
  first.classList.add('shake');
  second.classList.add('shake');

  setTimeout(()=>{
    first.classList.remove('flipped','shake');
    second.classList.remove('flipped','shake');
    first=null; second=null; lock=false;
  }, 800);
}

function showVictory(){
  playSound(sfxWin);
  finalMoves.textContent = moves;
  finalTime.textContent = formatTime(seconds);
  victoryModal.classList.remove('hidden');
  victoryModal.classList.add('show');
  victoryModal.setAttribute('aria-hidden','false');
  spawnPetals(36,9000);
}

function spawnPetals(count=20, lifetime=7000){
  petalArea.innerHTML='';
  for(let i=0;i<count;i++){
    const p = document.createElement('div');
    p.className='petal';
    const left = Math.random()*100; p.style.left=`${left}vw`;
    const size = 12+Math.random()*26; p.style.width=`${size}px`; p.style.height=`${size}px`;
    const delay = Math.random()*1.5; const dur=(lifetime/1000)*(0.6+Math.random()*1.2);
    p.style.animationDuration=`${dur}s`;
    p.style.animationDelay=`${delay}s`;
    p.style.top='-10vh';
    petalArea.appendChild(p);
    setTimeout(()=>{ try{ petalArea.removeChild(p); }catch(e){} }, (delay+dur)*1000+500);
  }
}

// Reset / reinicio
function resetGame(){
  stopTimer();
  stopSound(sfxWin); // Detener música si estaba sonando
  victoryModal.classList.remove('show');
  victoryModal.classList.add('hidden');
  victoryModal.setAttribute('aria-hidden','true');
  petalArea.innerHTML='';
  seconds=0; moves=0; matches=0; first=null; second=null; lock=false;
  buildCards();
}

// Botones
restartBtn.addEventListener('click', resetGame);
if(playAgainBtn) playAgainBtn.addEventListener('click', resetGame);

buildCards();
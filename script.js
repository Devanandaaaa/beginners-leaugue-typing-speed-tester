const TEXTS = [
  "Practice makes progress. Keep your eyes on the text and fingers on the home row.",
  "Typing quickly is a skill built by focused short bursts. Accuracy first, then speed.",
  "Small daily practice sessions compound into big improvements over weeks and months.",
  "Learning to type well improves productivity and confidence when coding or writing.",
  "Build a relaxed posture, take deep breaths, and keep a steady rhythm while typing."
];
const promptEl = document.getElementById('prompt');
const typingArea = document.getElementById('typingArea');
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const timerEl = document.getElementById('timer');
const wpmEl = document.getElementById('wpm');
const charsEl = document.getElementById('chars');
const correctCharsEl = document.getElementById('correctChars');
const accuracyEl = document.getElementById('accuracy');
const errorsEl = document.getElementById('errors');
const bestEl = document.getElementById('best');
const lastEl = document.getElementById('last');
const changeTextBtn = document.getElementById('changeText');
const saveBtn = document.getElementById('saveBtn');
let current = '';
let timer = null;
let timeLeft = 30;
let running = false;
let best = 0;
function pickText(){
  current = TEXTS[Math.floor(Math.random()*TEXTS.length)];
  promptEl.innerHTML = current.split('').map(c=>`<span>${c}</span>`).join('');
}
function resetAll(){
  clearInterval(timer);
  running = false;
  timeLeft = 30;
  timerEl.textContent = timeLeft + 's';
  typingArea.value = '';
  typingArea.disabled = true;
  startBtn.disabled = false;
  updateStats(0,0,0,0);
}
function startTest(){
  pickText();
  typingArea.disabled = false;
  typingArea.value = '';
  typingArea.focus();
  running = true;
  startBtn.disabled = true;
  timeLeft = 30;
  timerEl.textContent = timeLeft + 's';
  timer = setInterval(()=>{
    timeLeft -= 1;
    timerEl.textContent = timeLeft + 's';
    if(timeLeft <= 0){
      finishTest();
    }
  },1000);
}
function finishTest(){
  clearInterval(timer);
  running = false;
  typingArea.disabled = true;
  startBtn.disabled = false;
  const typed = typingArea.value;
  const stats = computeStats(typed, current);
  const wpm_min = Math.round((stats.correctChars/5) * 2);
  updateStats(stats.chars, stats.correctChars, stats.accuracy, stats.errors);
  wpmEl.textContent = wpm_min;
  lastEl.textContent = wpm_min + ' WPM';
  if(wpm_min > best){ best = wpm_min; bestEl.textContent = best; }
}
function computeStats(typed, target){
  const chars = typed.length;
  let correct = 0;
  let errs = 0;
  for(let i=0;i<chars;i++){
    if(typed[i] === target[i]) correct++;
    else errs++;
  }
  const accuracy = chars === 0 ? 0 : Math.round((correct/chars)*100);
  return {chars, correctChars: correct, accuracy, errors: errs};
}
function updateStats(chars, correct, accuracy, errors){
  charsEl.textContent = chars;
  correctCharsEl.textContent = correct;
  accuracyEl.textContent = accuracy + '%';
  errorsEl.textContent = errors;
}
typingArea.addEventListener('input', ()=>{
  if(!running) return;
  const typed = typingArea.value;
  const stats = computeStats(typed, current);
  const wpm_min = Math.round((stats.correctChars/5) * 2);
  wpmEl.textContent = wpm_min;
  updateStats(stats.chars, stats.correctChars, stats.accuracy, stats.errors);
  const spans = promptEl.querySelectorAll('span');
  for(let i=0;i<spans.length;i++){
    if(typed[i] && typed[i] !== spans[i].textContent){
      spans[i].style.background = 'rgba(255,107,107,0.14)';
    } else {
      spans[i].style.background = 'transparent';
    }
  }
});
startBtn.addEventListener('click', startTest);
resetBtn.addEventListener('click', ()=>{ pickText(); resetAll(); });
changeTextBtn.addEventListener('click', ()=>{ pickText(); typingArea.value=''; updateStats(0,0,0,0); wpmEl.textContent='0'; });
saveBtn.addEventListener('click', ()=>{
  const text = `Typing test — WPM: ${wpmEl.textContent}, Accuracy: ${accuracyEl.textContent}, Errors: ${errorsEl.textContent}`;
  navigator.clipboard.writeText(text).then(()=>{
    alert('Result copied to clipboard. Paste it into your README or a file before committing.');
  }).catch(()=>{
    alert('Could not copy to clipboard. Manually copy the result: ' + text);
  });
});
pickText();
resetAll();
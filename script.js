const total = 25;
const sources = [
 'COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 2',
 'COMEDK 2026|9 May · Shift 1','COMEDK 2026|9 May · Shift 1','COMEDK 2026|9 May · Shift 1','COMEDK 2025|25 May · Shift',
 'COMEDK 2025|25 May · Shift','COMEDK 2025|25 May · Shift','COMEDK 2025|25 May · Shift','COMEDK 2025|10 May · Shift 3',
 'COMEDK 2025|10 May · Shift 3','COMEDK 2025|10 May · Shift 3','COMEDK 2025|10 May · Shift 3','COMEDK 2025|10 May · Shift 3',
 'JEE Main 2026|28 January · Shift 1','JEE Main 2026|24 January · Shift 2','JEE Main 2026|24 January · Shift 2','JEE Main 2026|21 January · Shift 2',
 'JEE Main 2026|21 January · Shift 2','COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 1','COMEDK 2026|9 May · Shift 1','COMEDK 2025|25 May · Shift'
];
// PDF pages 17, 18 and 21 are numerical-answer questions; the rest are MCQs.
const numericalPages = new Set([17,18,21]);
const state = Array.from({length:total},()=>({answer:null,locked:false,visited:false}));
let current=0, submitted=false, seconds=0;
const $=id=>document.getElementById(id);
const img=$('questionImage'), mcq=$('mcqOptions'), numeric=$('numericWrap');
const options=[...document.querySelectorAll('.option')];
function render(){
 const q=state[current], page=current+1, [exam,date]=sources[current].split('|');
 $('questionNumber').textContent=page; $('examTag').textContent=exam; $('dateMeta').textContent=date; $('pageMeta').textContent=`PDF page ${page}`;
 img.src=`assets/q-${String(page).padStart(2,'0')}.jpg`; img.alt=`Question ${page} from uploaded PDF`;
 const isNum=numericalPages.has(page); mcq.classList.toggle('hidden',isNum); numeric.classList.toggle('hidden',!isNum);
 $('numericAnswer').value=isNum&&q.answer!==null?q.answer:'';
 options.forEach(btn=>{btn.classList.toggle('selected',q.answer===btn.dataset.value);btn.disabled=q.locked||submitted;});
 $('numericAnswer').disabled=q.locked||submitted;
 $('lockBtn').disabled=q.locked||submitted||q.answer===null||q.answer==='';
 $('lockBtn').textContent=q.locked?'✓ Answer Locked':'🔒 Lock Answer';
 $('lockState').textContent=q.locked?'Answer locked':q.answer!==null?'Selected · Not locked':'Not answered';
 $('lockState').classList.toggle('locked',q.locked);
 $('prevBtn').disabled=current===0; $('nextBtn').textContent=current===total-1?(submitted?'Review summary':'Finish →'):'Next →';
 $('statusText').textContent=submitted?'TEST SUBMITTED · REVIEW MODE':'TEST IN PROGRESS';
 document.body.classList.toggle('review-mode',submitted);
 $('reviewNote').classList.toggle('hidden',!submitted);
 if(submitted){$('reviewNote').textContent=q.answer===null?'No answer was marked for this question.':`Your marked answer: ${q.answer}. This response was ${q.locked?'locked before submission':'saved at submission'}.`;}
 q.visited=true; updatePalette();
}
function updatePalette(){
 const locked=state.filter(x=>x.locked||submitted&&x.answer!==null).length;
 $('answeredCount').textContent=locked;
 const attempted=state.filter(x=>x.answer!==null&&x.answer!=='').length;
 const pct=Math.round(attempted/total*100); $('progressText').textContent=`${pct}%`; $('progressBar').style.width=pct+'%';
 $('paletteGrid').innerHTML='';
 state.forEach((q,i)=>{const b=document.createElement('button');b.className='palette-item'+(i===current?' current':'')+(q.locked||submitted&&q.answer!==null?' answered':'');b.textContent=i+1;b.title=`Question ${i+1}${q.answer!==null?` · Answer ${q.answer}`:''}`;b.onclick=()=>go(i);$('paletteGrid').appendChild(b)});
 $('mobilePalette').textContent=`${locked} answers locked · ${total-attempted} unanswered`;
}
function go(i){current=Math.max(0,Math.min(total-1,i));render();window.scrollTo({top:0,behavior:'smooth'});}
options.forEach(btn=>btn.addEventListener('click',()=>{if(submitted||state[current].locked)return;state[current].answer=btn.dataset.value;render()}));
$('numericAnswer').addEventListener('input',e=>{if(!submitted&&!state[current].locked){state[current].answer=e.target.value.trim()||null;$('lockBtn').disabled=!state[current].answer; $('lockState').textContent=state[current].answer?'Selected · Not locked':'Not answered';}});
$('lockBtn').onclick=()=>{if(state[current].answer===null||state[current].answer==='')return;state[current].locked=true;render()};
$('prevBtn').onclick=()=>go(current-1);$('nextBtn').onclick=()=>{if(current<total-1)go(current+1);else if(submitted)showSummary();else openSubmit()};
function openSubmit(){const n=state.filter(q=>q.answer!==null&&q.answer!=='').length;$('submitSummary').textContent=`You have marked ${n} of ${total} questions. ${total-n} questions are unanswered. After submission, your responses will be read-only.`;$('submitModal').classList.remove('hidden')}
$('submitBtn').onclick=openSubmit;$('cancelSubmit').onclick=()=>$('submitModal').classList.add('hidden');
$('confirmSubmit').onclick=()=>{$('submitModal').classList.add('hidden');submitted=true;state.forEach(q=>{if(q.answer!==null)q.locked=true});render();$('submitBtn').textContent='Submitted';$('submitBtn').disabled=true;showSummary()};
function showSummary(){const marked=state.filter(q=>q.answer!==null&&q.answer!=='').length;const locked=state.filter(q=>q.locked).length;alert(`Test submitted!\n\nQuestions: ${total}\nMarked: ${marked}\nUnanswered: ${total-marked}\nLocked: ${locked}\n\nUse the question palette to review the answers you marked.`)}
$('paletteToggle').onclick=()=>$('sidebar').classList.toggle('open');$('closePalette').onclick=()=>$('sidebar').classList.remove('open');
setInterval(()=>{if(!submitted){seconds++;const m=String(Math.floor(seconds/60)).padStart(2,'0'),s=String(seconds%60).padStart(2,'0');$('timer').textContent=`${m}:${s}`}},1000);
render();

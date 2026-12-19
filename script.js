const total = 25;
const sources = [
 'COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 2',
 'COMEDK 2026|9 May · Shift 1','COMEDK 2026|9 May · Shift 1','COMEDK 2026|9 May · Shift 1','COMEDK 2025|25 May · Shift',
 'COMEDK 2025|25 May · Shift','COMEDK 2025|25 May · Shift','COMEDK 2025|25 May · Shift','COMEDK 2025|10 May · Shift 3',
 'COMEDK 2025|10 May · Shift 3','COMEDK 2025|10 May · Shift 3','COMEDK 2025|10 May · Shift 3','COMEDK 2025|10 May · Shift 3',
 'JEE Main 2026|28 January · Shift 1','JEE Main 2026|24 January · Shift 2','JEE Main 2026|24 January · Shift 2','JEE Main 2026|21 January · Shift 2',
 'JEE Main 2026|21 January · Shift 2','COMEDK 2026|9 May · Shift 2','COMEDK 2026|9 May · Shift 1','COMEDK 2026|9 May · Shift 1','COMEDK 2025|25 May · Shift'
];
// PDF pages 16, 17 and 20 are numerical-answer questions; the rest are MCQs.
const numericalPages = new Set([16,17,20]);
// Add the correct option/number for each question here when you have a verified answer key.
// Example: const answerKey = {1:'B', 2:'A', 17:'42'};
const answerKey = {1:'B', 2:'C', 3:'D', 4:'B', 5:'D', 6:'A', 7:'D', 8:'C', 9:'D', 10:'C', 11:'A', 12:'A', 13:'A', 14:'B',15:'A', 16:'24',17:'2', 18:'D', 19:'D', 20:'200', 21:'B',22:'B',23:'D', 24:'A',25:'B'};
// JEE-style marking scheme
const MARKS_CORRECT = 4;
const MARKS_INCORRECT = -1;
const MARKS_UNATTEMPTED = 0;
const state = Array.from({length:total},()=>({answer:null,locked:false,visited:false}));
let current=0, submitted=false, seconds=0, submittedAt=null;
const $=id=>document.getElementById(id);
const img=$('questionImage'), mcq=$('mcqOptions'), numeric=$('numericWrap');
const options=[...document.querySelectorAll('.option')];
const hasAnswer = q => q.answer !== null && String(q.answer).trim() !== '';
const formatTime = value => `${String(Math.floor(value/60)).padStart(2,'0')}:${String(value%60).padStart(2,'0')}`;

function render(){
 const q=state[current], page=current+1, [exam,date]=sources[current].split('|');
 $('questionNumber').textContent=page; $('examTag').textContent=exam; $('dateMeta').textContent=date; $('pageMeta').textContent=`PDF page ${page}`;
 img.src=`q-${String(page).padStart(2,'0')}.jpg`; img.alt=`Question ${page} from uploaded PDF`;
 const isNum=numericalPages.has(page); mcq.classList.toggle('hidden',isNum); numeric.classList.toggle('hidden',!isNum);
 $('numericAnswer').value=isNum&&q.answer!==null?q.answer:'';
 options.forEach(btn=>{btn.classList.toggle('selected',q.answer===btn.dataset.value);btn.disabled=q.locked||submitted;});
 $('numericAnswer').disabled=q.locked||submitted;
 $('lockBtn').disabled=q.locked||submitted||!hasAnswer(q);
 $('lockBtn').textContent=q.locked?'✓ Answer Locked':'🔒 Lock Answer';
 $('lockState').textContent=q.locked?'Answer locked':hasAnswer(q)?'Selected · Not locked':'Not answered';
 $('lockState').classList.toggle('locked',q.locked);
 $('answerHelp').textContent=submitted?'Your submitted response is shown below. Answers cannot be changed.':'Select an option, then lock it to save your response.';
 $('prevBtn').disabled=current===0; $('nextBtn').textContent=current===total-1?'Finish →':'Next →';
 $('statusText').textContent=submitted?'TEST SUBMITTED · REVIEW MODE':'TEST IN PROGRESS';
 $('reviewNote').classList.toggle('hidden',!submitted);
 if(submitted){$('reviewNote').textContent=hasAnswer(q)?`Your marked answer: ${q.answer}. This response is read-only.`:'No answer was marked for this question.';}
 q.visited=true; updatePalette();
}
function updatePalette(){
 const attempted=state.filter(hasAnswer).length;
 $('answeredCount').textContent=attempted;
 $('progressText').textContent=`${Math.round(attempted/total*100)}%`;
 $('progressBar').style.width=`${attempted/total*100}%`;
 $('paletteGrid').innerHTML='';
 state.forEach((q,i)=>{
  const b=document.createElement('button');
  b.className='palette-item'+(i===current?' current':'')+(hasAnswer(q)?' answered':'');
  b.textContent=i+1; b.title=`Question ${i+1}${hasAnswer(q)?` · Answer ${q.answer}`:' · Unanswered'}`;
  b.onclick=()=>go(i); $('paletteGrid').appendChild(b);
 });
 $('mobilePalette').textContent=`${attempted} answered · ${total-attempted} unanswered`;
}
function go(i){current=Math.max(0,Math.min(total-1,i));render();window.scrollTo({top:0,behavior:'smooth'});}
options.forEach(btn=>btn.addEventListener('click',()=>{if(submitted||state[current].locked)return;state[current].answer=btn.dataset.value;render();}));
$('numericAnswer').addEventListener('input',e=>{if(!submitted&&!state[current].locked){state[current].answer=e.target.value.trim()||null;$('lockBtn').disabled=!hasAnswer(state[current]);$('lockState').textContent=hasAnswer(state[current])?'Selected · Not locked':'Not answered';}});
$('lockBtn').onclick=()=>{if(!hasAnswer(state[current]))return;state[current].locked=true;render();};
$('prevBtn').onclick=()=>go(current-1);
$('nextBtn').onclick=()=>{if(current<total-1)go(current+1);else if(!submitted)openSubmit();};
function openSubmit(){const n=state.filter(hasAnswer).length;$('submitSummary').textContent=`You have answered ${n} of ${total} questions. ${total-n} questions are unanswered. After submission, your responses will become read-only and your result summary will appear.`;$('submitModal').classList.remove('hidden');}
$('submitBtn').onclick=()=>{if(!submitted)openSubmit();};
$('cancelSubmit').onclick=()=>$('submitModal').classList.add('hidden');
$('confirmSubmit').onclick=()=>{
 $('submitModal').classList.add('hidden'); submitted=true; submittedAt=new Date();
 state.forEach(q=>{if(hasAnswer(q))q.locked=true;});
 $('submitBtn').textContent='Submitted';$('submitBtn').disabled=true;
 render(); showResults();
};
function showResults(){
 const attempted=state.filter(hasAnswer).length, unanswered=total-attempted;
 const keyed=state.reduce((n,q,i)=>n+(Object.prototype.hasOwnProperty.call(answerKey,i+1)?1:0),0);
 $('statTotal').textContent=total; $('statAttempted').textContent=attempted; $('statUnanswered').textContent=unanswered; $('statTime').textContent=formatTime(seconds);
 $('resultDate').textContent=`Submitted on ${submittedAt.toLocaleString(undefined,{dateStyle:'medium',timeStyle:'short'})} · Time taken ${formatTime(seconds)}`;
 if(keyed===total){
  let correct=0;let unattempted=0;let incorrect=0; state.forEach((q,i)=>{
        if (!hasAnswer(q)) {
            unattempted++;
        }
        else if (
            String(q.answer).trim().toUpperCase() ===
            String(answerKey[i + 1]).trim().toUpperCase()
        ) {
            correct++;
        }
        else {
            incorrect++;
        }
    });
  const score =
        (correct * MARKS_CORRECT) +
        (incorrect * MARKS_INCORRECT);

    const maximumMarks = total * MARKS_CORRECT;
  $('scoreNotice').innerHTML=`<strong>Score: ${score} / ${maximumMarks}</strong>
  <span>
            Correct: ${correct} |
            Incorrect: ${incorrect} |
            Unattempted: ${unattempted}
        </span>`;
 } else {
  $('scoreNotice').innerHTML='<strong>Score not available yet</strong><span>The uploaded PDF contains questions and options, but no answer key. Your attempt statistics and marked responses are shown below. Add a verified answer key in script.js to enable scoring.</span>';
 }
 const list=$('resultList'); list.innerHTML='';
 state.forEach((q,i)=>{
  const page=i+1, [exam,date]=sources[i].split('|');
  const row=document.createElement('article'); row.className='result-row';
  const left=document.createElement('div'); left.className='result-qnum'; left.textContent=`Q${page}`;
  const info=document.createElement('div'); info.className='result-info';
  const title=document.createElement('strong'); title.textContent=`${exam} · ${date}`;
  const answer=document.createElement('p'); answer.textContent=hasAnswer(q)?`Your answer: ${q.answer}`:'Your answer: Not attempted';
  const status=document.createElement('span'); status.className='answer-status '+(hasAnswer(q)?'done':'blank'); status.textContent=hasAnswer(q)?(q.locked?'Locked':'Saved'):'Unanswered';
  info.append(title,answer,status);
  const review=document.createElement('button'); review.className='btn btn-light'; review.textContent='View question'; review.onclick=()=>{ $('resultsPage').classList.add('hidden');$('testLayout').classList.remove('hidden');go(i); };
  row.append(left,info,review); list.appendChild(row);
 });
 $('testLayout').classList.add('hidden'); $('resultsPage').classList.remove('hidden'); window.scrollTo({top:0,behavior:'smooth'});
}
function backToReview(){$('resultsPage').classList.add('hidden');$('testLayout').classList.remove('hidden');go(current);}
$('backToTest').onclick=backToReview; $('backToTestBottom').onclick=backToReview;
$('paletteToggle').onclick=()=>$('sidebar').classList.toggle('open');$('closePalette').onclick=()=>$('sidebar').classList.remove('open');
setInterval(()=>{if(!submitted){seconds++;$('timer').textContent=formatTime(seconds);}},1000);
render();

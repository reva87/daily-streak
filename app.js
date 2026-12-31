const $=id=>document.getElementById(id);
const KEY='daily-streak-v1';
const quotes=[
["“Great things are done by a series of small things brought together.”","Vincent van Gogh","consistency"],
["“It always seems impossible until it’s done.”","Nelson Mandela","mindset"],
["“We are what we repeatedly do. Excellence, then, is not an act, but a habit.”","Often attributed to Aristotle; wording comes from Will Durant","discipline"],
["“The secret of getting ahead is getting started.”","Mark Twain (attribution disputed)","action"],
["“The future depends on what you do today.”","Mahatma Gandhi (commonly attributed)","action"],
["“Success is the sum of small efforts, repeated day in and day out.”","Robert Collier","consistency"],
["“Learning never exhausts the mind.”","Leonardo da Vinci","learning"],
["“Believe you can and you’re halfway there.”","Theodore Roosevelt","mindset"],
["“Discipline is choosing between what you want now and what you want most.”","Abraham Lincoln attribution is disputed; anonymous wording","discipline"],
["“The beautiful thing about learning is that nobody can take it away from you.”","B.B. King","learning"],
["“You do not rise to the level of your goals. You fall to the level of your systems.”","James Clear","habits"],
["“Small daily improvements are the key to staggering long-term results.”","James Clear","consistency"]
];
const milestones=[1,3,7,14,30,50,100,365];
let state=load(), monthCursor=new Date();monthCursor.setDate(1);let editingId=null, deferredInstall=null, quoteIndex=0;
function today(){return dateKey(new Date())}
function dateKey(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`}
function parseDate(s){let [y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)}
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{tasks:[],days:{},best:0,celebrated:[],theme:'light'}}catch{return {tasks:[],days:{},best:0,celebrated:[],theme:'light'}}}
function save(){localStorage.setItem(KEY,JSON.stringify(state));render()}
function activeTasks(){return state.tasks.filter(t=>!t.archived)}
function completed(taskId,day=today()){return !!state.days[day]?.tasks?.[taskId]}
function allDone(day){let ts=activeTasks();return ts.length>0&&ts.every(t=>completed(t.id,day))}
function currentStreak(){let n=0,d=new Date();if(!allDone(dateKey(d)))d.setDate(d.getDate()-1);while(allDone(dateKey(d))){n++;d.setDate(d.getDate()-1)}return n}
function bestStreak(){let best=0,run=0,keys=Object.keys(state.days).sort();for(let k of keys){if(allDone(k)){run++;best=Math.max(best,run)}else run=0}return Math.max(best,state.best||0)}
function taskStreak(id){let task=state.tasks.find(t=>t.id===id);if(!task)return 0;let n=0,d=new Date();if(!completed(id,dateKey(d)))d.setDate(d.getDate()-1);while(dateKey(d)>=task.created&&completed(id,dateKey(d))){n++;d.setDate(d.getDate()-1)}return n}
function pickQuote(){quoteIndex=Math.floor(Math.random()*quotes.length);return quotes[quoteIndex]}
function displayQuote(q){$('quoteText').textContent=q[0];$('quoteAuthor').textContent='— '+q[1];$('quoteText2').textContent=q[0];$('quoteAuthor2').textContent='— '+q[1]}
function render(){let now=new Date(),ts=activeTasks(),done=ts.filter(t=>completed(t.id)).length,pct=ts.length?Math.round(done/ts.length*100):0,streak=currentStreak();
 $('todayLabel').textContent=now.toLocaleDateString(undefined,{weekday:'long',month:'long',day:'numeric',year:'numeric'});
 $('overallStreak').textContent=`🔥 ${streak} ${streak===1?'day':'days'}`;$('heroMessage').textContent=allDone(today())?'Every task completed today. Keep your rhythm!':ts.length?'One task at a time. You’ve got this.':'Add a task to begin your streak.';
 $('progressLabel').textContent=`Today's progress · ${done}/${ts.length}`;$('progressPct').textContent=pct+'%';$('progressBar').style.width=pct+'%';
 $('taskList').innerHTML='';if(!ts.length){$('taskList').innerHTML='<div class="empty">No tasks yet. Add your first task to begin. 🌱</div>'}
 ts.forEach(t=>{let el=document.createElement('div');el.className='task';el.innerHTML=`<div class="task-icon">${esc(t.emoji||'🎯')}</div><div class="task-main"><div class="task-name">${esc(t.name)}</div><div class="task-meta">Current streak: ${taskStreak(t.id)} day(s)</div></div><span class="streak">🔥 ${taskStreak(t.id)}</span><button class="check ${completed(t.id)?'done':''}" aria-label="Mark ${esc(t.name)} ${completed(t.id)?'not done':'done'}">${completed(t.id)?'✓':''}</button><button class="secondary" aria-label="Edit task">⋯</button>`;
 el.querySelector('.check').onclick=()=>toggleTask(t.id);el.querySelectorAll('button')[1].onclick=()=>openTask(t);$('taskList').append(el)});
 $('dailyWin').classList.toggle('hidden',!allDone(today()));$('currentStreak').textContent=streak+' 🔥';$('bestStreak').textContent=bestStreak()+' 🏆';$('completedCount').textContent=done;$('activeCount').textContent=ts.length;
 $('taskStreaks').innerHTML=ts.length?ts.map(t=>`<div class="task"><div class="task-icon">${esc(t.emoji||'🎯')}</div><div class="task-main"><b>${esc(t.name)}</b><div class="task-meta">Individual attendance streak</div></div><b>🔥 ${taskStreak(t.id)}</b></div>`).join(''):'<div class="empty">Your task streaks will appear here.</div>';
 $('milestones').innerHTML=milestones.map(m=>`<div class="task"><div class="task-icon">${m>=100?'👑':m>=30?'💎':m>=7?'🏆':'🌱'}</div><div class="task-main"><b>${m}-day streak</b><div class="task-meta">${streak>=m?'Unlocked':'Keep completing every task'}</div></div><span>${streak>=m?'✅':'🔒'}</span></div>`).join('');
 updateCalendarOptions();renderCalendar();$('themeSelect').value=state.theme||'light';applyTheme();
}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function toggleTask(id){let day=today();state.days[day]??={tasks:{}};let was=allDone(day);state.days[day].tasks[id]=!state.days[day].tasks[id];let now=allDone(day);state.best=Math.max(state.best||0,bestStreak());save();if(!was&&now)celebrate()}
function celebrate(){let s=currentStreak(),milestone=milestones.includes(s);let q=pickQuote();$('celebrateTitle').textContent=milestone?`${s}-day milestone unlocked!`:'All tasks completed!';$('celebrateText').textContent=milestone?`You reached a ${s}-day overall streak. Your consistency is adding up.`:`You completed every active task today. Your overall streak is now ${s} day(s).`;$('celebrateQuote').textContent=q[0];$('celebrateAuthor').textContent='— '+q[1];$('celebrateModal').classList.add('show')}
function openTask(t=null){editingId=t?.id||null;$('modalTitle').textContent=t?'Edit task':'Add a task';$('deleteTask').classList.toggle('hidden',!t);$('taskName').value=t?.name||'';$('taskEmoji').value=t?.emoji||'📚';$('taskModal').classList.add('show');$('taskName').focus()}
function updateCalendarOptions(){let sel=$('calendarTask'),old=sel.value;sel.innerHTML='<option value="__all">All tasks (daily goal)</option>'+activeTasks().map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('');if([...sel.options].some(o=>o.value===old))sel.value=old}
function renderCalendar(){let y=monthCursor.getFullYear(),m=monthCursor.getMonth();$('monthLabel').textContent=monthCursor.toLocaleDateString(undefined,{month:'long',year:'numeric'});let first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate(),html=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(x=>`<div class="dayname">${x}</div>`).join('');for(let i=0;i<first;i++)html+='<div></div>';let id=$('calendarTask').value||'__all';for(let d=1;d<=days;d++){let key=dateKey(new Date(y,m,d)),cls='',mark=d;if(id==='__all'){if(allDone(key))cls='done';else if(key<today()&&activeTasks().length)cls='missed'}else{let task=state.tasks.find(t=>t.id===id);if(completed(id,key))cls='done';else if(key<today()&&task&&key>=task.created)cls='missed'}if(key===today())cls+=' today';html+=`<button class="day ${cls}" title="${key}">${mark}</button>`}$('calendarGrid').innerHTML=html}
function applyTheme(){let dark=state.theme==='dark';document.documentElement.style.setProperty('--bg',dark?'#171625':'#f7f6fb');document.documentElement.style.setProperty('--card',dark?'#242236':'#fff');document.documentElement.style.setProperty('--ink',dark?'#f5f2ff':'#242238');document.documentElement.style.setProperty('--muted',dark?'#b5b0c8':'#77758a');document.documentElement.style.setProperty('--line',dark?'#39354f':'#ebe9f2');document.querySelector('.nav').style.background=dark?'#242236ee':'#ffffffed'}
function showView(id){document.querySelectorAll('.view').forEach(v=>v.classList.toggle('active',v.id===id));document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.view===id));if(id==='attendance')renderCalendar()}
$('addTaskBtn').onclick=()=>openTask();$('cancelTask').onclick=()=>$('taskModal').classList.remove('show');
$('deleteTask').onclick=()=>{if(!editingId)return;let t=state.tasks.find(x=>x.id===editingId);if(t&&confirm(`Delete "${t.name}" and its attendance history?`)){state.tasks=state.tasks.filter(x=>x.id!==editingId);for(let day of Object.values(state.days))if(day.tasks)delete day.tasks[editingId];$('taskModal').classList.remove('show');save()}};
$('saveTask').onclick=()=>{let name=$('taskName').value.trim();if(!name){$('taskName').focus();return}if(editingId){let t=state.tasks.find(x=>x.id===editingId);if(t){t.name=name;t.emoji=$('taskEmoji').value}}else{state.tasks.push({id:'t'+Date.now()+Math.random().toString(16).slice(2,6),name,emoji:$('taskEmoji').value,created:today()})}$('taskModal').classList.remove('show');save()};
$('closeCelebrate').onclick=()=>$('celebrateModal').classList.remove('show');
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>showView(b.dataset.view));
$('calendarTask').onchange=renderCalendar;$('prevMonth').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()-1);renderCalendar()};$('nextMonth').onclick=()=>{monthCursor.setMonth(monthCursor.getMonth()+1);renderCalendar()};
$('newQuoteBtn').onclick=()=>displayQuote(pickQuote());
$('themeSelect').onchange=e=>{state.theme=e.target.value;save()};
$('exportBtn').onclick=()=>{let blob=new Blob([JSON.stringify(state,null,2)],{type:'application/json'}),a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='daily-streak-backup.json';a.click();URL.revokeObjectURL(a.href)};
$('importFile').onchange=async e=>{let f=e.target.files[0];if(!f)return;try{let data=JSON.parse(await f.text());if(!Array.isArray(data.tasks)||typeof data.days!=='object')throw Error();state=data;save();alert('Backup imported.')}catch{alert('This backup file is not valid.')}e.target.value=''};
$('resetBtn').onclick=()=>{if(confirm('Delete all tasks and attendance from this device? Export a backup first if you need it.')){state={tasks:[],days:{},best:0,celebrated:[],theme:'light'};save()}};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;$('installBtn').hidden=false});$('installBtn').onclick=async()=>{if(deferredInstall){deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$('installBtn').hidden=true}};
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(()=>{}));
displayQuote(quotes[0]);render();

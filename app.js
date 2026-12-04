(function(){var KEY='amer-karim-study-planner',$=function(i){return document.getElementById(i)};
var WD=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
var st=JSON.parse(localStorage.getItem(KEY)||'null')||{subs:[{name:'Maths',exam:'',difficulty:4,confidence:3},{name:'Physics',exam:'',difficulty:4,confidence:3}]};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function render(){$('subs').innerHTML=st.subs.map(function(s,i){return '<div class="srow"><input data-i="'+i+'" data-k="name" value="'+esc(s.name)+'" aria-label="Subject name"><input type="date" data-i="'+i+'" data-k="exam" value="'+esc(s.exam)+'" aria-label="Exam date">'
+'<label>Difficulty <input type="number" min="1" max="5" data-i="'+i+'" data-k="difficulty" value="'+s.difficulty+'"></label><label>Confidence <input type="number" min="1" max="5" data-i="'+i+'" data-k="confidence" value="'+s.confidence+'"></label><button data-del="'+i+'">Remove</button></div>'}).join('');
$('start').value=st.start||new Date().toISOString().slice(0,10);$('hrs').value=st.hrs||5;$('rest').value=st.rest===undefined?-1:st.rest}
function save(){localStorage.setItem(KEY,JSON.stringify(st))}
$('subs').addEventListener('input',function(e){var i=e.target.dataset.i,k=e.target.dataset.k;if(i===undefined)return;st.subs[i][k]=(k==='difficulty'||k==='confidence')?+e.target.value:e.target.value;save()});
$('subs').addEventListener('click',function(e){if(e.target.dataset.del!==undefined){st.subs.splice(+e.target.dataset.del,1);save();render()}});
$('add').onclick=function(){st.subs.push({name:'Subject',exam:'',difficulty:3,confidence:3});save();render()};
$('go').onclick=function(){$('err').textContent='';st.start=$('start').value;st.hrs=+$('hrs').value;st.rest=+$('rest').value;save();
try{if(st.subs.some(function(s){return !s.exam}))throw new Error('Set an exam date for every subject');
var r=Planner.plan(st.subs,st.start,st.hrs,{restWeekday:st.rest});
var mx=Math.max.apply(null,Object.values(r.totals))||1;
$('totals').innerHTML='<h3>Total hours</h3>'+Object.keys(r.totals).map(function(n){return '<div class="tot"><span>'+esc(n)+'</span><div class="bar" style="width:'+(r.totals[n]/mx*60)+'%"></div><span>'+r.totals[n]+' h</span></div>'}).join('');
$('out').innerHTML=r.days.map(function(d){return '<div class="day'+(d.rest?' rest':'')+'"><b>'+WD[d.weekday]+' '+d.date+'</b>'+(d.rest?'Rest day':d.rows.map(function(x){return '<span>'+esc(x.subject)+' '+x.hours+'h '+(x.revision?'<span class="tag">revision</span>':'')+'</span>'}).join(' | '))+'</div>'}).join('')
}catch(e){$('err').textContent=e.message}};
render()})();

/*
const CATS={Courrier:'--c1',Réunions:'--c2',Appels:'--c3',Autre:'--c5'};
const FILTERS=[['all','Toutes'],['today','Aujourd’hui'],['late','En retard'],['done','Terminées']];
let tasks=[],filter='all';
try{tasks=JSON.parse(localStorage.getItem('tasks')||'[]')}catch(e){tasks=[]}
const save=()=>{try{localStorage.setItem('tasks',JSON.stringify(tasks))}catch(e){}};
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const $=id=>document.getElementById(id);
$('today').textContent=new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function render(){
  const t0=iso(new Date());
  const open=tasks.filter(t=>!t.done);
  $('sTodo').textContent=open.length;
  $('sToday').textContent=open.filter(t=>t.due===t0).length;
  $('sLate').textContent=open.filter(t=>t.due&&t.due<t0).length;
  $('filters').innerHTML=FILTERS.map(([k,l])=>`<button data-f="${k}" aria-pressed="${k===filter}">${l}</button>`).join('');
  const rank={haute:0,normale:1,basse:2};
  let v=tasks.filter(t=>filter==='done'?t.done:filter==='all'||(!t.done&&((filter==='today'&&t.due===t0)||(filter==='late'&&t.due&&t.due<t0))));
  v.sort((a,b)=>(a.done-b.done)||((a.due||'9')<(b.due||'9')?-1:(a.due||'9')>(b.due||'9')?1:a.id-b.id));
  $('list').innerHTML=v.length?v.map(t=>{
    const late=!t.done&&t.due&&t.due<t0;
    const d=t.due?new Date(t.due+'T00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}):'';
    return `<li class="${t.done?'done':''}" style="--cc:var(--c1)" data-id="${t.id}">
<input type="checkbox" ${t.done?'checked':''} aria-label="Terminer">
<div class="body"><div class="title">${esc(t.title)}</div>
<div class="meta">${d?(late?'<span class="late">en retard – '+d+'</span>':'Pour le '+d):'Sans date'}</div></div>
<button class="del" aria-label="Supprimer">×</button></li>`}).join(''):`<li class="empty" style="border:0;background:none;display:block">${filter==='done'?'Aucune tâche terminée.':'Rien ici. Ajoutez une tâche ci-dessus.'}</li>`;
}
$('f').onsubmit=e=>{e.preventDefault();
  tasks.push({id:Date.now(),title:$('title').value.trim(),due:$('due').value,done:false});
  save();$('title').value='';render();$('title').focus()};
$('filters').onclick=e=>{const b=e.target.closest('[data-f]');if(b){filter=b.dataset.f;render()}};
$('list').onclick=e=>{const li=e.target.closest('li[data-id]');if(!li)return;const t=tasks.find(x=>x.id==li.dataset.id);
  if(e.target.matches('.del')){tasks=tasks.filter(x=>x!==t)}else if(e.target.matches('input')){t.done=e.target.checked}else return;
  save();render()};

render();*/



const $ = id => document.getElementById(id);

const FILTERS = [
  ['all', 'All'],
  ['today', 'Today'],
  ['late', 'Overdue'],
  ['done', 'Completed']
];

const ORDER = ['Overdue', 'Today', 'Upcoming', 'No date', 'Completed'];

const COLOR = {
  'Overdue': '--late',
  'Today': '--accent',
  'Upcoming': '--lilac',
  'No date': '--mute',
  'Completed': '--line'
};

let tasks = [], filter = 'all', q = '', editId = null, undo = null, tt, newId = null;

try {
  tasks = JSON.parse(localStorage.getItem('tasks') || '[]');
} catch (e) {
  tasks = [];
}

const save = () => {
  try {
    localStorage.setItem('tasks', JSON.stringify(tasks));
  } catch (e) {}
};

const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

const esc = s => String(s).replace(/[&<>"]/g, c => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'
}[c]));

const inDays = n => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return iso(d);
};

const nextMonday = () => inDays(((8 - new Date().getDay()) % 7) || 7);

$('today').textContent = new Date().toLocaleDateString('en-US', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  year: 'numeric'
});

function render() {
  const t0 = iso(new Date());

  const grp = t =>
    t.done ? 'Completed' :
    !t.due ? 'No date' :
    t.due < t0 ? 'Overdue' :
    t.due === t0 ? 'Today' : 'Upcoming';

  const open = tasks.filter(t => !t.done);
  const done = tasks.length - open.length;

  const late = open.filter(t => t.due && t.due < t0).length;
  const tod = open.filter(t => t.due === t0).length;

  $('pt').textContent = !tasks.length
    ? 'No tasks yet.'
    : done === tasks.length
      ? 'Everything is done, well done! 🎉'
      : done + ' of ' + tasks.length + ' completed';

  $('pb').style.width = (tasks.length ? done / tasks.length * 100 : 0) + '%';

  $('sTodo').textContent = open.length + ' To Do';
  $('sToday').textContent = tod + ' Due Today';
  $('sLate').textContent = late ? late + ' Overdue' : '';

  $('filters').innerHTML = FILTERS.map(([k, l]) =>
    `<button data-f="${k}" aria-pressed="${k === filter}">${l}</button>`
  ).join('');

  let v = tasks.filter(t => {
    const g = grp(t);
    const ok = filter === 'all' ||
      (filter === 'done' && t.done) ||
      (filter === 'today' && g === 'Today') ||
      (filter === 'late' && g === 'Overdue');

    return ok && t.title.toLowerCase().includes(q.toLowerCase());
  });

  v.sort((a, b) =>
    ORDER.indexOf(grp(a)) - ORDER.indexOf(grp(b)) ||
    (a.due || '9').localeCompare(b.due || '9') ||
    a.id - b.id
  );

  let html = '', last = '';

  for (const t of v) {
    const g = grp(t);

    if (filter === 'all' && g !== last) {
      html += `<li class="grp">${g}</li>`;
      last = g;
    }

    if (t.id === editId) {
      html += `<li class="t edit" style="--cc:var(--accent)" data-id="${t.id}">
        <input class="et" value="${esc(t.title)}" aria-label="Title">
        <input type="date" class="ed" value="${t.due || ''}" aria-label="Due date">
        <button class="ok" data-act="save">Save</button>
        <button class="ghost" data-act="cancel">Cancel</button>
      </li>`;
      continue;
    }

    const d = t.due
      ? new Date(t.due + 'T00:00').toLocaleDateString('en-US', {
          weekday: 'short', day: 'numeric', month: 'short'
        })
      : '';

    const meta = !d ? 'No date' :
      g === 'Overdue'
        ? `<span class="late">Overdue – ${d}</span>`
        : 'Due ' + d;

    html += `<li class="t ${t.done ? 'done' : ''} ${t.id === newId ? 'new' : ''}"
      style="--cc:var(${COLOR[g]})" data-id="${t.id}">
      <input type="checkbox" ${t.done ? 'checked' : ''} aria-label="Complete task">
      <div class="body">
        <div class="title">${esc(t.title)}</div>
        <div class="meta">${meta}</div>
      </div>
      <button class="ib" data-act="edit" aria-label="Edit">✏️</button>
      <button class="ib" data-act="del" aria-label="Delete">×</button>
    </li>`;
  }

  $('list').innerHTML = html || `<li class="empty">${
    q ? 'No results found.' :
    filter === 'done' ? 'No completed tasks.' :
    'Nothing here. Add a task above.'
  }</li>`;

  const el = document.querySelector('.et');
  if (el && editId) el.focus();

  newId = null;
}

const calm = () => matchMedia('(prefers-reduced-motion:reduce)').matches;

function burst(x, y) {
  if (calm()) return;

  const em = ['💖', '✨', '🌸', '💗'];

  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span');
    s.className = 'fx';
    s.textContent = em[i % 4];

    const a = Math.random() * 6.28;
    const r = 40 + Math.random() * 50;

    s.style.cssText += `left:${x}px;top:${y}px;--dx:${Math.cos(a) * r}px;--dy:${Math.sin(a) * r - 30}px;--r:${Math.random() * 80 - 40}deg`;

    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

function rain() {
  if (calm()) return;

  for (let i = 0; i < 28; i++) {
    const p = document.createElement('span');
    p.className = 'petal';
    p.textContent = ['🌸', '💖', '✨'][i % 3];

    const d = 2.5 + Math.random() * 2;

    p.style.cssText += `left:${Math.random() * 100}vw;--d:${d}s;animation-delay:${Math.random() * .8}s;font-size:${16 + Math.random() * 14}px`;

    document.body.appendChild(p);
    setTimeout(() => p.remove(), (d + 1.2) * 1000);
  }
}

function toast() {
  const t = $('toast');
  t.classList.add('on');
  clearTimeout(tt);

  tt = setTimeout(() => {
    t.classList.remove('on');
    undo = null;
  }, 6000);
}

$('f').onsubmit = e => {
  e.preventDefault();

  const nt = {
    id: Date.now(),
    title: $('title').value.trim(),
    due: $('due').value,
    done: false
  };

  tasks.push(nt);
  newId = nt.id;

  save();
  $('title').value = '';
  $('due').value = '';
  render();
  $('title').focus();
};

document.querySelector('.chips').onclick = e => {
  const b = e.target.closest('[data-d]');
  if (!b) return;

  $('due').value = b.dataset.d === 'w'
    ? nextMonday()
    : inDays(+b.dataset.d);
};

$('q').oninput = e => {
  q = e.target.value;
  render();
};

$('filters').onclick = e => {
  const b = e.target.closest('[data-f]');
  if (b) {
    filter = b.dataset.f;
    render();
  }
};

$('list').onclick = e => {
  const li = e.target.closest('li[data-id]');
  if (!li) return;

  const t = tasks.find(x => x.id == li.dataset.id);
  if (!t) return;

  const a = (e.target.closest('[data-act]') || { dataset: {} }).dataset.act;

  if (e.target.matches('input[type=checkbox]')) {
    t.done = e.target.checked;

    if (t.done) {
      const r = e.target.getBoundingClientRect();
      burst(r.left + 11, r.top + 11);

      if (tasks.every(x => x.done)) rain();
    }
  } else if (a === 'del') {
    undo = { t, i: tasks.indexOf(t) };
    tasks = tasks.filter(x => x !== t);
    toast();
  } else if (a === 'edit') {
    editId = t.id;
  } else if (a === 'cancel') {
    editId = null;
  } else if (a === 'save') {
    const v = li.querySelector('.et').value.trim();
    if (v) t.title = v;

    t.due = li.querySelector('.ed').value;
    editId = null;
  } else return;

  save();
  render();
};

$('list').onkeydown = e => {
  if (!e.target.matches('.et,.ed')) return;

  if (e.key === 'Enter') {
    e.preventDefault();
    e.target.closest('li').querySelector('[data-act=save]').click();
  }

  if (e.key === 'Escape') {
    editId = null;
    render();
  }
};

$('undo').onclick = () => {
  if (!undo) return;

  tasks.splice(undo.i, 0, undo.t);
  undo = null;

  save();
  render();
  $('toast').classList.remove('on');
};

render();

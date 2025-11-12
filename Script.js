(() => {
  const $ = s => document.querySelector(s);
  const qs = s => Array.from(document.querySelectorAll(s));
  const STORAGE_KEY = 'event_reminder_items_v1';
  let events = [];

  function load(){ const raw=localStorage.getItem(STORAGE_KEY); events = raw?JSON.parse(raw):[]; }
  function save(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(events)); }
  function uid(){return Math.random().toString(36).slice(2,9);}
  function formatCountdown(ms){
    const now=Date.now(); let d=Math.max(0,ms-now); if(d===0)return'now';
    const h=Math.floor(d/3600000); d%=3600000;
    const m=Math.floor(d/60000); const s=Math.floor((d%60000)/1000);
    return `${h}h ${m}m ${s}s`;
  }

  const listEl=$('#list'), emptyEl=$('#empty');
  function render(){
    listEl.innerHTML='';
    if(!events.length) emptyEl.style.display='block'; else emptyEl.style.display='none';
    for(const e of events){
      const div=document.createElement('div');div.className='event';
      div.innerHTML=`
        <div class="left">
          <div class="title">${escapeHtml(e.title)}${e.done?'<span style="font-size:12px;color:#666;margin-left:8px;">(Done)</span>':''}</div>
          <div class="meta">${new Date(e.time).toLocaleString()}</div>
        </div>
        <div class="countdown" data-id="${e.id}">${formatCountdown(e.time)}</div>
        <div class="controls">
          <button class="btn-small btn-done">Done</button>
          <button class="btn-small btn-delete">Delete</button>
        </div>
      `;
      div.querySelector('.btn-delete').onclick=()=>{events=events.filter(x=>x.id!==e.id);save();render();};
      div.querySelector('.btn-done').onclick=()=>{e.done=true;save();render();};
      listEl.appendChild(div);
    }
  }

  function tick(){
    qs('.countdown').forEach(c=>{
      const id=c.dataset.id;
      const ev=events.find(x=>x.id===id);
      if(ev)c.textContent=formatCountdown(ev.time);
    });
  }

  $('#addBtn').onclick=()=>{
    const t=$('#title').value.trim(); const dt=$('#datetime').value;
    if(!t||!dt) return alert('Enter title and date');
    events.push({id:uid(),title:t,time:new Date(dt).getTime(),done:false});
    save();render();
    $('#title').value='';$('#datetime').value='';
  };

  $('#clearAll').onclick=()=>{if(confirm('Clear all?')){events=[];save();render();}};
  // simple XSS-safe escape for titles
  function escapeHtml(str){
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  load();render();setInterval(tick,1000);
})();

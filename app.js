(() => {
  'use strict';
  const questions = Array.isArray(window.QUESTIONS) ? window.QUESTIONS : [];
  const app = document.getElementById('app');
  const CRITERIA = [
    { id:1, name:'Communication Skills' },
    { id:2, name:'Clinical Knowledge & Problem Solving' },
    { id:3, name:'Multidisciplinary Team' },
    { id:4, name:'Safety, Infection Control & Quality Improvement' },
    { id:5, name:'Professional, Ethical & Legal' },
    { id:6, name:'Professional Development' }
  ];
  const LEVELS = [
    { value:1, label:'不会' },
    { value:2, label:'有思路' },
    { value:3, label:'基本会' },
    { value:4, label:'熟练' }
  ];
  const KEYS = { notes:'ng_notes_v1', confidence:'ng_confidence_v1', last:'ng_last_v1' };
  const read = (key) => { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch { return {}; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const notes = read(KEYS.notes);
  const confidence = read(KEYS.confidence);
  const escapeHTML = (s='') => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  const qById = id => questions.find(q => q.id === id);
  const randomOf = arr => arr[Math.floor(Math.random()*arr.length)];
  const setHash = path => { location.hash = path; };
  const parseHash = () => (location.hash.replace(/^#/, '') || '/');
  const completion = list => list.length ? Math.round(list.filter(q => confidence[q.id]).length / list.length * 100) : 0;
  const statusDot = q => `<i class="status-dot ${confidence[q.id] ? 's'+confidence[q.id] : ''}"></i>`;

  function shell(title, subtitle, content, back=true, bottom='') {
    app.innerHTML = `<main class="shell">
      <header class="topbar">
        ${back ? '<button class="back" data-back aria-label="返回">←</button>' : ''}
        <div class="brand"><h1>${escapeHTML(title)}</h1>${subtitle ? `<p>${escapeHTML(subtitle)}</p>` : ''}</div>
      </header>
      <div class="page">${content}</div>
    </main>${bottom}`;
    bindCommon();
  }

  function bindCommon() {
    document.querySelectorAll('[data-back]').forEach(b => b.onclick = () => history.length > 1 ? history.back() : setHash('/'));
    document.querySelectorAll('[data-go]').forEach(b => b.onclick = () => setHash(b.dataset.go));
  }

  function home() {
    const rated = Object.keys(confidence).filter(id => qById(id)).length;
    const cards = CRITERIA.map(c => {
      const list=questions.filter(q=>q.criteria===c.id), pct=completion(list);
      return `<button class="card criteria-card" data-go="/criteria/${c.id}">
        <div class="criteria-top"><span class="criteria-number">${c.id}</span><h4>${escapeHTML(c.name)}</h4><span class="chev">›</span></div>
        <div class="progress-row"><span class="progress"><i style="width:${pct}%"></i></span><small>${ratedFor(list)}/${list.length} 已标记</small></div>
      </button>`;
    }).join('');
    shell('New Grad Interview', '100 Questions', `
      <section class="hero"><span class="eyebrow">RN Interview Prep</span><h2>简单地看题，<br>慢慢变熟练。</h2><p>六个 Criteria、全部 100 题。你的笔记和掌握程度只保存在当前浏览器中。</p>
      <div class="stats"><span class="pill">100 questions</span><span class="pill">${rated} 已标记</span><span class="pill">${Object.keys(notes).filter(id=>notes[id]?.trim()).length} 条笔记</span></div></section>
      <div class="search"><input id="homeSearch" placeholder="搜索题号或关键词，例如 Q2.12 / chest pain" /></div>
      <section class="quick-grid">
        <button class="quick primary" id="randomAll"><span class="icon">↝</span><strong>Random from all 100</strong><small>从全部题目随机抽一道</small></button>
        <button class="quick" data-go="/preview/all"><span class="icon">☷</span><strong>全部预览</strong><small>按顺序浏览 100 题</small></button>
        <button class="quick" data-go="/review/all"><span class="icon">◎</span><strong>按掌握程度复习</strong><small>只看需要复习的题</small></button>
      </section>
      <div class="section-head"><h3>六个 Criteria</h3><span>点击进入</span></div>
      <section class="criteria-grid">${cards}</section>
      <p class="footer-note">同一个网站可以直接分享给好友；每个人的笔记与进度分别保存在自己的设备上。</p>
    `, false);
    document.getElementById('randomAll').onclick=()=>openQuestion(randomOf(questions), {mode:'random-all'});
    const input=document.getElementById('homeSearch');
    input.addEventListener('keydown', e=>{ if(e.key==='Enter' && input.value.trim()) setHash('/search/'+encodeURIComponent(input.value.trim())); });
  }

  function ratedFor(list){ return list.filter(q=>confidence[q.id]).length; }

  function criteriaPage(id) {
    const c=CRITERIA.find(x=>x.id===id); if(!c) return notFound();
    const list=questions.filter(q=>q.criteria===id);
    const subcats = id===2 ? `
      <div class="section-head"><h3>分类</h3><span>Criteria 2</span></div>
      <section class="subcategory-grid">
        ${categoryCard(id,'Prioritisation','Prioritisation',list.filter(q=>q.category==='Prioritisation').length)}
        ${categoryCard(id,'Clinical Scenarios','What would you do?',list.filter(q=>q.category==='Clinical Scenarios').length)}
      </section>` : '';
    shell(c.name, `${list.length} Questions`, `
      <div class="question-meta"><span>已标记 ${ratedFor(list)} / ${list.length}</span><span>${completion(list)}%</span></div>
      <div class="action-row">
        <button class="action" data-go="/preview/criteria/${id}"><span>☷</span>Preview</button>
        <button class="action" id="studyOrder"><span>→</span>顺序看</button>
        <button class="action" id="randomCriteria"><span>↝</span>随机看</button>
      </div>
      ${subcats}
      <div class="section-head"><h3>题目预览</h3><span>${list.length} 题</span></div>
      <section class="list">${list.slice(0,8).map(questionRow).join('')}</section>
      ${list.length>8 ? `<button class="chip" style="margin-top:12px" data-go="/preview/criteria/${id}">查看全部 ${list.length} 题</button>`:''}
    `);
    document.getElementById('studyOrder').onclick=()=>openQuestion(list[0], {mode:'criteria', criteria:id});
    document.getElementById('randomCriteria').onclick=()=>openQuestion(randomOf(list), {mode:'random-criteria', criteria:id});
    bindRows({mode:'criteria', criteria:id});
  }

  function categoryCard(criteria, category, label, count){
    return `<button class="card subcategory" data-go="/category/${criteria}/${encodeURIComponent(category)}"><span><strong>${escapeHTML(label)}</strong><small>${count} Questions</small></span><span class="chev">›</span></button>`;
  }

  function categoryPage(criteria, category) {
    const list=questions.filter(q=>q.criteria===criteria && q.category===category);
    const label=category==='Clinical Scenarios'?'What would you do?':category;
    shell(label, `${list.length} Questions`, `
      <div class="action-row">
        <button class="action" data-go="/preview/category/${criteria}/${encodeURIComponent(category)}"><span>☷</span>Preview</button>
        <button class="action" id="order"><span>→</span>顺序看</button>
        <button class="action" id="random"><span>↝</span>随机看</button>
      </div>
      <section class="list">${list.map(questionRow).join('')}</section>
    `);
    document.getElementById('order').onclick=()=>openQuestion(list[0], {mode:'category', criteria, category});
    document.getElementById('random').onclick=()=>openQuestion(randomOf(list), {mode:'random-category', criteria, category});
    bindRows({mode:'category', criteria, category});
  }

  function questionRow(q){
    return `<button class="card question-row" data-question="${q.id}"><span class="qid">${q.id}</span><span class="qtext">${escapeHTML(q.question)}</span>${statusDot(q)}</button>`;
  }
  function bindRows(ctx={mode:'single'}){ document.querySelectorAll('[data-question]').forEach(b=>b.onclick=()=>openQuestion(qById(b.dataset.question), ctx)); }

  function preview(type, a, b) {
    let list=questions, title='全部题目', subtitle='100 Questions';
    if(type==='criteria'){ list=questions.filter(q=>q.criteria===Number(a)); title=CRITERIA.find(c=>c.id===Number(a))?.name||title; subtitle=`${list.length} Questions`; }
    if(type==='category'){ list=questions.filter(q=>q.criteria===Number(a)&&q.category===b); title=b==='Clinical Scenarios'?'What would you do?':b; subtitle=`${list.length} Questions`; }
    shell(title, subtitle, `<div class="filter-scroll"><button class="chip active">全部 ${list.length}</button><button class="chip" id="onlyUnrated">未标记 ${list.filter(q=>!confidence[q.id]).length}</button></div><section class="list" id="previewList">${list.map(questionRow).join('')}</section>`);
    const previewCtx = type==='criteria' ? {mode:'criteria', criteria:Number(a)} : type==='category' ? {mode:'category', criteria:Number(a), category:b} : {mode:'all'};
    bindRows(previewCtx);
    const btn=document.getElementById('onlyUnrated');
    btn.onclick=()=>{
      document.querySelectorAll('.chip').forEach(x=>x.classList.remove('active')); btn.classList.add('active');
      document.getElementById('previewList').innerHTML=list.filter(q=>!confidence[q.id]).map(questionRow).join('')||'<div class="card empty">这里没有未标记的题目。</div>'; bindRows(previewCtx);
    };
  }

  function getSequence(ctx,q){
    if(ctx.mode?.includes('category')) return questions.filter(x=>x.criteria===Number(ctx.criteria)&&x.category===ctx.category);
    if(ctx.mode?.includes('criteria')) return questions.filter(x=>x.criteria===Number(ctx.criteria));
    if(ctx.mode==='review') return String(ctx.level)==='all' ? questions.filter(x=>confidence[x.id]) : questions.filter(x=>String(confidence[x.id]||0)===String(ctx.level));
    return questions;
  }

  function openQuestion(q, ctx={mode:'single'}) {
    if(!q) return;
    sessionStorage.setItem('ng_question_context', JSON.stringify(ctx));
    sessionStorage.setItem('ng_question_id', q.id);
    localStorage.setItem(KEYS.last, q.id);
    setHash('/question/'+encodeURIComponent(q.id));
  }

  function questionPage(id) {
    const q=qById(id); if(!q) return notFound();
    let ctx={mode:'single'}; try{ctx=JSON.parse(sessionStorage.getItem('ng_question_context')||'{"mode":"single"}')}catch{}
    const seq=getSequence(ctx,q), index=Math.max(0,seq.findIndex(x=>x.id===q.id));
    const answerItems=(q.responses||[]).map(x=>`<li>${escapeHTML(x)}</li>`).join('')||'<li>No suggested response was extracted.</li>';
    const selected=Number(confidence[q.id]||0);
    const bottom=`<nav class="bottom-nav">
      <button id="prev" ${index<=0?'disabled':''}>← 上一题</button>
      <button class="primary" id="rand">↝ 随机</button>
      <button id="next" ${index>=seq.length-1?'disabled':''}>下一题 →</button>
    </nav>`;
    shell(q.criteriaName, `${q.id} · ${index+1}/${seq.length}`, `
      <section class="question-page">
        <div class="question-meta"><span>${q.category?escapeHTML(q.category):'Criteria '+q.criteria}</span><span>${confidence[q.id]?LEVELS.find(x=>x.value===Number(confidence[q.id]))?.label:'未标记'}</span></div>
        <article class="card question-card"><span class="big-id">${q.id}</span><h2>${escapeHTML(q.question)}</h2></article>
        <section class="card disclosure" id="answerDisclosure"><button><span>显示答案</span><span class="arrow">⌄</span></button><div class="disclosure-content"><ul class="answers">${answerItems}</ul></div></section>
        <section class="card disclosure" id="notesDisclosure"><button><span>我的笔记</span><span class="arrow">⌄</span></button><div class="disclosure-content"><textarea class="note-box" id="note" placeholder="写下你的答题思路、例子或口语答案……">${escapeHTML(notes[q.id]||'')}</textarea><div class="save-hint">自动保存在当前浏览器</div></div></section>
        <section class="card confidence-card"><h3>这道题我现在：</h3><div class="confidence-grid">${LEVELS.map(l=>`<button class="confidence ${selected===l.value?'selected':''}" data-level="${l.value}">${l.label}</button>`).join('')}</div></section>
      </section>
    `, true, bottom);
    document.querySelectorAll('.disclosure > button').forEach(btn=>btn.onclick=()=>btn.parentElement.classList.toggle('open'));
    const note=document.getElementById('note');
    note.addEventListener('input',()=>{ notes[q.id]=note.value; write(KEYS.notes, notes); });
    document.querySelectorAll('[data-level]').forEach(btn=>btn.onclick=()=>{
      const value=Number(btn.dataset.level); confidence[q.id]=value; write(KEYS.confidence,confidence);
      document.querySelectorAll('[data-level]').forEach(x=>x.classList.toggle('selected',x===btn)); toast('已标记为「'+LEVELS.find(x=>x.value===value).label+'」');
    });
    document.getElementById('prev').onclick=()=> index>0 && openQuestion(seq[index-1],ctx);
    document.getElementById('next').onclick=()=> index<seq.length-1 && openQuestion(seq[index+1],ctx);
    document.getElementById('rand').onclick=()=>openQuestion(randomOf(seq.length>1?seq.filter(x=>x.id!==q.id):seq),ctx);
  }

  function review(level='all') {
    const chosen=level==='all'?null:Number(level);
    let list=chosen?questions.filter(q=>Number(confidence[q.id]||0)===chosen):questions.filter(q=>confidence[q.id]);
    shell('按掌握程度复习', `${list.length} Questions`, `
      <div class="filter-scroll">${[['all','全部已标记'],...LEVELS.map(l=>[l.value,l.label])].map(([v,l])=>`<button class="chip ${String(v)===String(level)?'active':''}" data-review="${v}">${l} ${v==='all'?questions.filter(q=>confidence[q.id]).length:questions.filter(q=>Number(confidence[q.id]||0)===Number(v)).length}</button>`).join('')}</div>
      ${list.length?`<button class="quick primary" id="randomReview" style="width:100%;margin-bottom:14px"><span class="icon">↝</span><strong>从这里随机抽一道</strong><small>${list.length} 道题</small></button><section class="list">${list.map(questionRow).join('')}</section>`:'<div class="card empty">还没有这个掌握程度的题目。</div>'}
    `);
    document.querySelectorAll('[data-review]').forEach(b=>b.onclick=()=>setHash('/review/'+b.dataset.review));
    bindRows({mode:'review',level:chosen||'all'});
    const rr=document.getElementById('randomReview'); if(rr) rr.onclick=()=>openQuestion(randomOf(list),{mode:'review',level:chosen||'all'});
  }

  function searchPage(term) {
    const t=decodeURIComponent(term||'').trim().toLowerCase();
    const list=questions.filter(q=>q.id.toLowerCase().includes(t)||q.question.toLowerCase().includes(t)||(q.responses||[]).some(r=>r.toLowerCase().includes(t)));
    shell('搜索结果', `${list.length} Questions`, `<div class="search"><input id="searchAgain" value="${escapeHTML(decodeURIComponent(term||''))}" /></div>${list.length?`<section class="list">${list.map(questionRow).join('')}</section>`:'<div class="card empty">没有找到相关题目。</div>'}`);
    bindRows();
    const input=document.getElementById('searchAgain'); input.addEventListener('keydown',e=>{if(e.key==='Enter'&&input.value.trim())setHash('/search/'+encodeURIComponent(input.value.trim()))});
  }

  function toast(text){ const el=document.createElement('div'); el.className='toast'; el.textContent=text; document.body.appendChild(el); setTimeout(()=>el.remove(),1800); }
  function notFound(){ shell('找不到页面','',`<div class="card empty">这个页面不存在。<br><br><button class="chip" data-go="/">返回首页</button></div>`); }

  function route(){
    const path=parseHash(); const p=path.split('/').filter(Boolean).map(decodeURIComponent);
    window.scrollTo(0,0);
    if(!p.length) return home();
    if(p[0]==='criteria') return criteriaPage(Number(p[1]));
    if(p[0]==='category') return categoryPage(Number(p[1]),p.slice(2).join('/'));
    if(p[0]==='preview') {
      if(p[1]==='all') return preview('all');
      if(p[1]==='criteria') return preview('criteria',p[2]);
      if(p[1]==='category') return preview('category',p[2],p.slice(3).join('/'));
    }
    if(p[0]==='question') return questionPage(p.slice(1).join('/'));
    if(p[0]==='review') return review(p[1]||'all');
    if(p[0]==='search') return searchPage(p.slice(1).join('/'));
    return notFound();
  }
  window.addEventListener('hashchange',route);
  route();
})();

const {articles,sources,categories,grades,ratings} = JSON.parse(document.getElementById('content-data').textContent);
const byId = new Map(articles.map(a=>[a.id,a]));
const $ = selector=>document.querySelector(selector);
const $$ = selector=>Array.from(document.querySelectorAll(selector));
const escapeText = text=>String(text).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rich = text=>escapeText(text).replace(/`([^`\n]+)`/g,'<code>$1</code>');
const paragraphs = text=>text.split('\n\n').map(p=>`<p>${rich(p)}</p>`).join('');
const link = ([label,url])=>`<a href="${escapeText(url)}" target="_blank" rel="noopener noreferrer">${escapeText(label)}${icon('out')}</a>`;
const storageKey='swl-guide-v1';
let persistent=true, stored={};
try {
  const json=JSON.parse(localStorage.getItem(storageKey)||'{}');
  if(json && typeof json==='object') stored=json;
} catch { persistent=false; }
const knownChoice=n=>Number.isInteger(n)&&n>=0&&n<3;
const saved=new Set((Array.isArray(stored.saved)?stored.saved:[]).filter(id=>byId.has(id)));
const attempts=new Map(), plans=new Map();
for (const {id} of articles){
  const ans=stored.attempts?.[id], plan=stored.plans?.[id];
  if (knownChoice(ans)) attempts.set(id,ans);
  if (Array.isArray(plan)&&plan.length===3&&plan.every(knownChoice)&&saved.has(id)) plans.set(id,plan);
}
const filters={band:'',time:'',grade:'',type:'',category:'',level:'',query:'',marked:false};
let visible=articles, quiz=null, current=null, lastRandom='', page='', opener=null;
const dialog=$('#overlay');
const body=$('#dialog-body');
let messageTimer;
function toast(text){
  clearTimeout(messageTimer);
  const note=$('#toast');
  (dialog.open?dialog:document.body).append(note);
  note.textContent=text;
  note.classList.add('show');
  messageTimer=setTimeout(()=>note.classList.remove('show'),2400);
}
function persist(){
  try {
    localStorage.setItem(storageKey,JSON.stringify({ranking:rankingState(),saved:[...saved],attempts:Object.fromEntries(attempts),plans:Object.fromEntries(plans)}));
    persistent=true;
  } catch {
    persistent=false;
  }
}
function markControl(btn,id) {
  const state=saved.has(id);
  btn.dataset.id=id;
  btn.innerHTML=icon('bookmark',state);
  btn.setAttribute('aria-label',(state?'取消收藏':'收藏')+' · '+byId.get(id).title);
  btn.setAttribute('aria-pressed',String(state));
  btn.title=state?'取消收藏':'加入收藏';
}
function badge(level){
  return `<span class="badge depth-${level}"><span class="ticks" aria-hidden="true"><b></b><b></b><b></b></span>${guide.levels[level]}</span>`;
}
function drawCategories(){
  $('#categories').innerHTML=['',...categories].map(name=>
    `<button type="button" data-action="category" data-name="${escapeText(name)}" aria-pressed="${filters.category===name}">${escapeText(name||'全部')}</button>`
  ).join('');
}
function toggleSaved(id){
  if (!byId.has(id)) return;
  if(saved.has(id)) {saved.delete(id);plans.delete(id);}
  else saved.add(id);
  persist();
  drawList();
  if(dialog.open && current?.id===id){
    markControl($('#dialog-mark'),id);
    const banner=$('#personal');
    if(banner&&!plans.has(id))banner.remove();
  }
  toast(!persistent?'当前仅临时保存，请导出学习单':saved.has(id)?'已加入我的收藏':'已取消收藏');
}
function resetFilters(marked=filters.marked) {
  Object.assign(filters,{band:'',time:'',grade:'',type:'',category:'',level:'',query:'',marked});
  $('#query').value='';
  drawList();
}
function library(marked){setView('skills',marked);}
function jumpToTop(){setView('skills',false,false,false);replaceHash('');window.scrollTo({top:0});}
function setMenu(open){
  const btn=$('.mobile-menu');
  btn.setAttribute('aria-expanded',String(open));
  btn.setAttribute('aria-label',open?'收起导航':'展开导航');
  btn.innerHTML=icon(open?'x':'menu');
  $('#nav').classList.toggle('expanded',open);
}
function closeDialog(){
  if(!dialog.open) return;
  if(page==='poster'){
    posterSession=null;
    if(location.hash==='#poster')replaceHash('');
    body.replaceChildren();
  }
  const note=$('#toast');
  note.classList.remove('show');
  document.body.append(note);
  dialog.close();
  document.documentElement.classList.remove('reading');
  if(location.hash.startsWith('#skill/')) rememberFragment('');
  page='';current=null;quiz=null;calcReturn=null;
  const active=opener;
  opener=null;
  if(active?.isConnected) active.focus({preventScroll:true});
  else if(active?.dataset?.id) $('#cards .article-open[data-id="'+active.dataset.id+'"]')?.focus({preventScroll:true});
}
function panel(kind,html,back='返回指南',item=null){
  $('#toast').classList.remove('show');
  if(page==='poster')posterSession=null;
  if(!dialog.open) opener=document.activeElement;
  current=item;page=kind;
  dialog.dataset.page=kind;
  body.innerHTML=html;
  $('#back-action span').textContent=back;
  $('#dialog-mark').hidden=!item;
  if(item) markControl($('#dialog-mark'),item.id);
  if(!dialog.open){
    document.documentElement.classList.add('reading');
    dialog.showModal();
  }
  const title=$('#dialog-title');
  title.setAttribute('tabindex','-1');
  title.focus({preventScroll:true});
  dialog.scrollTop=0;
}
function showAnswer(a,choice){
  const result=$('#check-result');
  if(!knownChoice(choice)||!result) return;
  const ok=choice===a.correct;
  for(const btn of $$('.choice')){
    const num=Number(btn.dataset.num);
    btn.classList.toggle('right-choice',num===a.correct);
    btn.classList.toggle('wrong-choice',!ok&&num===choice);
    btn.setAttribute('aria-pressed',String(num===choice));
    btn.querySelector('.status-icon').innerHTML=num===a.correct?icon('check'):num===choice?icon('x'):'';
  }
  result.innerHTML=`<p><strong>${ok?'答对了':'再看一眼'} · 答案 ${'ABC'[a.correct]}</strong></p><p>${rich(a.explanation)}</p><button class="text-link" data-action="retry">${icon('restart')}再答一次</button>`;
  result.hidden=false;
}
function startQuiz(a){
  quiz={from:a?.id||'',item:a||null,name:a?.title||'',answers:[],step:a?0:-1};
  quizPage();
}
function quizPage(){
  const q=quiz;
  if(q.step<0){
    const choices=articles.map(a=>`<button class="pick" data-action="pick" data-id="${a.id}">${art(a.id)}${escapeText(a.title)}</button>`).join('');
    panel('quiz',`<div class="overline blue">三问自测</div>
      <h2 id="dialog-title">你想学什么？</h2>
      <p class="intro">选一项技能，想好一件你要用它完成的事。</p>
      <div class="picks">${choices}</div>
      <div class="own-skill"><label for="custom">没找到？也可以自己填</label>
        <div><input id="custom" type="text" maxlength="28" autocomplete="off" placeholder="例如，摄影"><button class="btn primary" data-action="custom" disabled>开始${icon('right')}</button></div>
      </div>`);
    return;
  }
  const firstBack=q.from?'返回文章':'重选技能';
  if(q.step<3){
    const test=guide.questions[q.step];
    panel('quiz',`<div class="overline blue">${escapeText(q.name)}　·　第 ${q.step+1} / 3 题</div>
      <div class="meter" aria-hidden="true">${[0,1,2].map(i=>`<b class="${i<=q.step?'filled':''}"></b>`).join('')}</div>
      <h2 id="dialog-title">${test.prompt}</h2>
      <div class="options">${test.options.map(([t,h],i)=>`<button class="option" data-action="option" data-num="${i}" aria-pressed="${q.answers[q.step]===i}">
        <span class="letter">${'ABC'[i]}</span><span><strong>${t}</strong><small>${h}</small></span>${icon('next')}</button>`).join('')}</div>
      <p class="footnote">按你的任务作答。只在本地判断，无需连接 AI。</p>`,q.step===0?firstBack:'上一题');
    return;
  }
  const {level,reasons}=guide.decide(q.answers);
  const a=q.item;
  const target=a?a.targets[level]:guide.meanings[level];
  const generic=[
    '准备一个你知道答案的小样本，给 AI 做一遍。指出一处必须回到原始材料核对的地方。',
    '拿一份现有成果，自己改掉一个关键条件。列出哪些部分应该变、哪些不该变，再逐项检查。',
    '选一个范围小的任务，不用 AI 独立完成基础版。换一个条件再做一次，记录需要补练的步骤。'
  ];
  panel('result',`<div class="result-head">${art(a?.id||'notes')}<div><div class="overline blue">${escapeText(q.name)} · 我的目标</div>
    <h2 id="dialog-title">建议练到「${guide.levels[level]}」</h2></div></div>
    <div class="result-target">${rich(target)}</div>
    <h3>为什么是这一步？</h3>${paragraphs(reasons.join(''))}
    ${a&&a.level!==level?`<p class="footnote">指南中“${guide.levels[a.level]}”对应文中的例子，这里按你的选择调整。</p>`:''}
    <h3>试一试</h3><p id="plan-practice">${rich(a&&a.level===level?a.practice:generic[level])}</p>
    <div class="result-actions">
      ${a?`<button data-action="save-plan" class="btn primary">${icon('bookmark')}收藏这个目标</button><button data-action="article" data-id="${a.id}" class="btn secondary">读这篇指南${icon('right')}</button>`:`<button data-action="export-plan" class="btn primary">${icon('download')}导出我的目标</button>`}
    </div>
    <div class="result-foot"><button data-action="quiz" class="text-link">${icon('restart')}重选技能</button>
    <details><summary>查看判断规则</summary>${rules()}</details></div>`,'上一题');
}
function rules(){
  return `<ol class="rules">
    <li>偶尔使用、容易补救，也能等工具恢复，先练到<strong>会检查</strong>。</li>
    <li>需要重复使用，或容易漏错，或要接手修改，至少练到<strong>能修改</strong>。</li>
    <li>出错代价高，或需要从头完成，或掌握本领就是目的，建议练到<strong>独立做</strong>。重要交付仍要找合适的人复核。</li>
  </ol><p>同时符合几条时，采用要求最高的一条。三个目标逐层累积。兴趣也可以是你继续学下去的理由。</p>`;
}
function showMethod(){
  panel('method',`<div class="overline">判断方法</div>
    <h2 id="dialog-title">这些投入和回报，能信多少？</h2>
    <p class="intro">每条建议有三件可以分别质疑的事。它要花你多久，学完能做什么，原文究竟支持到哪里。</p>
    <h3>先选练什么，再判断练多深</h3>
    <p>排行榜用一个月的预计使用次数、单次影响、人工判断和起步成本决定先练哪项。三问自测帮助判断选中一项以后，该练到哪一步。两者都不会改变原文能支持什么。</p>
    <button class="text-link" data-action="criteria">看看性价比怎么算${icon('right')}</button>
    <h3>投入是估算，收益要能核对</h3>
    <p>分钟数指已有基本工具、材料可用时第一次尝试的时间，不等于学会整项技能的总投入。等回复、买软件、订阅、准备数据、以后维护要另算。每条建议都写了怎么花这段时间，也给出一个能当场核验的结果。</p>
    <p>以 Excel 周报为例，做模板花 40 分钟，每月交 4 次，每次从 12 分钟降到 4 分钟，每月另花 8 分钟维护。每月省 24 分钟，第二个月才收回投入。换成每月只做 1 次，节省恰好抵消维护。</p>
    <button class="btn secondary" data-action="calc">${icon('calc')}把这笔账改成我的</button>
    <h3>等级只给一条具体判断</h3>
    <ul class="method-list">
      <li>${gradeTag('A')}<p>直接研究了对应结果，或可以由文档、标准、算式直接核验。例如 Python 会把 0 判断为假。它不担保练习时长和长期收益。</p></li>
      <li>${gradeTag('B')}<p>有相近依据，但使用者、场景或做法有变化。例如课堂口语反馈的研究，只能间接支持个人商务陪练。</p></li>
      <li>${gradeTag('C')}<p>具体做法来自经验或推演。所引来源只解释背景，例如为什么要管理自动化流程，不能证明 40 分钟模板适合所有人。</p></li>
    </ul>
    <p>字母表示引文离这句判断有多近。它不衡量整篇论文的质量，也不给技能排名。请同时看来源类型、样本、结果和限制。</p>
    <h3>这些资料怎么选？</h3>
    <p>课程效果优先查综合研究或具体实验，软件行为优先查对应产品的技术文档，工作流程参考公开实践指南。部分论文依据公开摘要，研究预印本单独标明。这里是针对具体问题的选读，没有做穷尽性系统综述。</p>
    <button data-action="sources" class="text-link">查阅 ${Object.keys(sources).length} 份来源${icon('right')}</button>
    <h3>三问如何决定学习深度？</h3>${rules()}
    <p class="footnote">以上分级、情境、估时和三问都是编辑设计。自测没有经过量表验证，可以用亲自交付一次的结果修正它。</p>
    <button class="btn primary" data-action="quiz">测测该学多深${icon('right')}</button>`);
}
function about(){
  panel('about',`<div class="overline">STILL WORTH LEARNING · v${editionVersion}</div>
    <h2 id="dialog-title">AI 时代，什么还值得学？</h2>
    <p class="intro">给打算把下一个晚上花在学习上的人。能选一条值得试的建议，也应该能看出哪一条今天可以不学。</p>
    <p>${articles.length} 项技能，每项拆成三个独立选择。练习和示例为讲解而写。查引文时可以点开来源，分清实测结果、适用范围和编辑判断。</p>
    <button class="text-link" data-action="method">看判断方法${icon('right')}</button>
    <h3>哪条建议在你这里失效了？</h3>
    <p>${link(['在 GitHub 上查看项目和提交反例',$('#project-link').href])}，也可以点仓库右上角的 Star 收藏整份指南。</p>
    <p>如果愿意提供反例，记下原做法和新做法各用多久，额外复核了什么，最终结果怎样。可以在项目仓库按模板发起讨论。提交前请去除个人和单位的敏感信息。</p>
    <button class="text-link" data-action="template">${icon('download')}下载反例模板</button>
    <h3>收藏与本地数据</h3>
    <p>点榜单下的「生成分享海报」，可以在本机预览、保存图片或复制文案。二维码和文案里的网址通往公开首页，其他人看不到你的使用频率。图片只在你选择分享后才交给系统。</p>
    <p>无需登录，不上传练习和计算结果。选择的场景、已应用的频率、收藏、选择题答案和主动保存的目标留在当前浏览器。移动离线文件或清理数据可能丢失记录，请用“我的收藏”导出 Markdown 学习单。</p>
    <p class="footnote">${persistent?'当前浏览器可使用本地记录。':'当前浏览器限制了本地存储，请在离开前导出学习单。'}</p>
    <details><summary>项目灵感与早期插画</summary>
      <p>选题与编排参考了 ${link(['高性价比人生指南','https://github.com/cdyforever/how-to-live-better'])}、${link(['Internet Theories','https://github.com/TA123123/internet-theories'])} 和 ${link(['Sleep on It','https://github.com/Niko1010/sleep-on-it'])}。指南的案例、估时与分级由本项目另行编写。</p>${$('#artwork').innerHTML}</details>`);
}
function download(text,filename){
  const url=URL.createObjectURL(new Blob([text],{type:'text/markdown;charset=utf-8'}));
  const trigger=document.createElement('a');
  trigger.href=url; trigger.download=filename; document.body.append(trigger);trigger.click();trigger.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function planText(a){
  const answers=plans.get(a.id);
  const result=answers?guide.decide(answers):null;
  const level=result?.level??a.level;
  const r=rated.get(a.id);
  return ['## '+a.title,
    '**'+boardName()+' · '+ranking.place(r)+'**　性价比'+r.band+'，'+r.points+' 分。'+ranking.usage[r.freq]+'，三项练习共约 '+r.minutes+' 分钟。',r.reason,
    '**排序依据**　'+(r.freq?ranking.equation(r)+'。':'')+ranking.explain(r,board),
    '**换个频率**　'+ranking.whatIf(r,board),'**何时调整**　'+r.when,
    (result?'我的目标':'本例建议')+' · '+guide.levels[level],a.targets[level],
    ...(result?[result.reasons.join('')]:[]),a.summary,a.why,
    ...a.tips.flatMap((t,i)=>['### '+(i+1)+'　'+t.title,'- [ ] 估计首轮投入 '+t.time+' 分钟 · '+t.cost,
      '**收益**　'+t.gain,'**何时停手**　'+t.limit,'**'+t.grade+' '+grades[t.grade]+'**　'+t.reason,
      t.refs.map(id=>'['+id+' · '+sources[id].label+']('+sources[id].url+')').join(' · ')]),
    '### '+a.example.title,a.example.text,'### 工作样例 · '+a.kit.title,a.kit.intro,
    '```'+a.kit.language+'\n'+a.kit.body+'\n```','**怎么核对**　'+a.kit.check,'### 练习情境',a.story,'### 可以交给 AI',a.ai,'### 可以先跳过',a.skip,
    '### 你来验收',a.question,a.choices.map((s,i)=>'- '+'ABC'[i]+'. '+s).join('\n'),
    '<details>\n<summary>参考答案</summary>','**'+'ABC'[a.correct]+'**　'+a.explanation,'</details>',
    '### 动手练习 · 约 '+a.minutes+' 分钟','- [ ] '+a.practice,'### 来源与限制',
    ...a.refs.map(id=>`- [${id} · ${sources[id].title}](${sources[id].url})　${sources[id].who}。${sources[id].locator}。${sources[id].limit}`)].join('\n\n');
}
function exportList(){
  const selected=board.filter(a=>saved.has(a.id)).map(r=>planText(byId.get(r.id)));
  if(selected.length) download('# 我的学习单 · 还值得学吗？\n\n性价比依据当前场景和频率估计。分钟数是首轮估算。A 有直接依据，B 需跨场景推断，C 属于经验判断。\n\n'+ranking.formula+'。'+ranking.disclaimer+'\n\n'+selected.join('\n\n---\n\n')+'\n','我的学习单.md');
}


function chooseSkill(item,name){
  quiz.item=item;quiz.name=name;quiz.step=0;quiz.answers=[];quizPage();
}
function back(){
  if(page==='calc'&&calcReturn){
    const from=calcReturn;
    calcReturn=null;
    article(from.id,true,from.part);
    dialog.scrollTop=from.top;
    return;
  }
  if(page==='quiz'||page==='result'){
    if(quiz.step===0&&quiz.from) return article(quiz.from);
    if(quiz.step>=0) {quiz.step--;quizPage();return;}
  }
  closeDialog();
}
const actions={
  home:jumpToTop,
  poster:openPoster,'poster-save':savePoster,'poster-send':sendPoster,
  'poster-copy':copyPoster,'poster-image':copyPosterImage,'poster-theme':changeTheme,
  profile:btn=>setBoard(btn.dataset.profile),
  'resume-rank':()=>{if(personalBoard)setBoard(personalBoard.profile,personalBoard.tweaks);},
  criteria:showRankingMethod,breakdown:toggleBreakdown,
  'custom-rank':btn=>openRankingEditor(btn.dataset.id),
  defaults:resetDraft,'apply-rank':applyBoard,
  view:btn=>setView(btn.dataset.view,filters.marked,true,true),
  tips:()=>setView('tips'),
  sources:()=>setView('sources'),
  next:()=>drawFeature(1),prev:()=>drawFeature(-1),
  calc:calculator,'reset-cost':resetCost,
  'copy-kit':async btn=>{
    try{
      await navigator.clipboard.writeText(current.kit.body);
      if(btn.isConnected){
        btn.innerHTML=icon('check')+'复制成功';
        setTimeout(()=>{btn.innerHTML=icon('copy')+'复制样例'},2000);
      }
    }catch{
      const text=$('#part-kit pre');
      if(!text)return;
      text.focus({preventScroll:true});
      const range=document.createRange();range.selectNodeContents(text);
      const selection=window.getSelection();selection.removeAllRanges();selection.addRange(range);
      toast('已选中样例，可以手动复制');
    }
  },
  jump:btn=>{const toc=$('.mobile-outline');if(toc)toc.open=false;goToPart(btn.dataset.part);},
  'part-link':btn=>{
    const part=btn.dataset.part;
    goToPart(part);
    const msg='已定位，可从地址栏复制链接';
    if(!navigator.clipboard?.writeText) return toast(msg);
    navigator.clipboard.writeText(location.href).then(()=>toast(location.protocol==='file:'?'已复制本机链接，分享给他人需同时发送网页文件':'已复制此条建议的链接'),()=>toast(msg));
  },
  library:()=>library(false),
  saved:()=>library(!filters.marked),
  method:showMethod, about,
  category:btn=>{filters.category=btn.dataset.name;drawList();},
  menu:btn=>setMenu(btn.getAttribute('aria-expanded')!=='true'),
  clear:()=>{filters.query='';$('#query').value='';drawList();$('#query').focus();},
  reset:()=>resetFilters(),
  mark:btn=>toggleSaved(btn.dataset.id),
  article:btn=>article(btn.dataset.id,true,btn.dataset.part),
  random:()=>{
    const pool=articles.filter(a=>a.id!==lastRandom);
    lastRandom=pool[Math.floor(Math.random()*pool.length)].id;
    article(lastRandom);
  },
  choice:btn=>{
    const n=Number(btn.dataset.num);
    attempts.set(current.id,n);persist();showAnswer(current,n);drawList();
    if($('#check-result').getBoundingClientRect().top>dialog.getBoundingClientRect().bottom-75) {
      $('#check-result').scrollIntoView({block:'nearest'});
    }
  },
  retry:()=>{
    attempts.delete(current.id);persist();
    $('#check-result').hidden=true;
    $$('.choice').forEach(el=>{
      el.setAttribute('aria-pressed','false');el.classList.remove('right-choice','wrong-choice');
      el.querySelector('.status-icon').innerHTML='';
    });
    $('.choice').focus({preventScroll:true});
    $('.check-card').scrollIntoView({block:'nearest'});
    drawList();
  },
  quiz:()=>startQuiz(null),
  'quiz-here':()=>startQuiz(current),
  pick:btn=>{const a=byId.get(btn.dataset.id);chooseSkill(a,a.title);},
  custom:()=>{
    const name=$('#custom').value.trim();
    if(name) {
      const a=articles.find(it=>it.title.toLowerCase()===name.toLowerCase()||it.id===name.toLowerCase());
      chooseSkill(a||null,a?.title||name);
    }
  },
  option:btn=>{
    quiz.answers[quiz.step]=Number(btn.dataset.num);
    quiz.step++;quizPage();
  },
  'save-plan':btn=>{
    const id=quiz.item.id;
    saved.add(id);plans.set(id,[...quiz.answers]);
    persist();drawList();
    btn.innerHTML=icon('check')+(persistent?'已存入我的收藏':'已临时保存');
    btn.disabled=true;
    btn.insertAdjacentHTML('afterend','<button class="text-link" data-action="show-saved">查看收藏'+icon('right')+'</button>');
  },
  'show-saved':()=>library(true),
  'export-plan':()=>{
    const result=guide.decide(quiz.answers);
    const safe=quiz.name.replace(/[^\p{L}\p{N}\p{Zs}.+-]/gu,c=>'\\'+c);
    download(['# 我的目标 · '+safe,guide.levels[result.level],guide.meanings[result.level],...result.reasons,
      $('#plan-practice').textContent].join('\n\n'),'我的学习目标.md');
  },
  export:exportList,
  template:()=>download('# 一个让建议需要修改的场景\n\n## 我在做什么\n\n## 原先建议学到哪一步\n\n## AI 交付了什么\n\n## 哪个条件让建议不再合适\n\n## 原来和现在各花多久，包含哪些核对与维护\n\n## 这条建议的依据能否迁移，是否有更合适的原文\n\n## 我亲自做了哪一步，怎么验证\n\n提交前请删去个人或单位的敏感信息。\n','反例模板.md'),
  back,close:closeDialog
};
document.addEventListener('click',event=>{
  const button=event.target.closest('[data-action]');
  if(!event.target.closest('.mobile-menu'))setMenu(false);
  if(!button||button.disabled||event.defaultPrevented) return;
  if(button.matches('a')&&(event.ctrlKey||event.shiftKey||event.altKey||event.metaKey)) return;
  const name=button.dataset.action;
  if(Object.hasOwn(actions,name)) {event.preventDefault();actions[name](button);}
});
dialog.addEventListener('click',e=>{
  if(e.target!==dialog)return;
  const r=dialog.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeDialog();
});
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog();});
document.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&!dialog.open)setMenu(false);
  if(e.key==='Enter'&&e.target.id==='custom'){e.preventDefault();actions.custom();}
  if(e.key==='/'&&!dialog.open&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,select,textarea')){
    e.preventDefault();$('#query').focus();$('#query').select();
  }
});
body.addEventListener('input',e=>{
  if(page==='calc')updateCost();
  if(e.target.id==='custom') $('[data-action=custom]').disabled=!e.target.value.trim();
});
document.addEventListener('change',e=>{
  if(e.target.matches('select[data-compare]'))return compareSkills(e.target);
  if(page!=='personalize'||!e.target.matches('select[data-rate]'))return;
  const id=e.target.dataset.rate;
  if(byId.has(id)){draft.usage[id]=Number(e.target.value);previewRanking();}
});
$('#query').addEventListener('input',e=>{filters.query=e.target.value;drawList();});
for(const key of filterKeys)$('#filter-'+key).addEventListener('change',e=>{filters[key]=e.target.value;drawList();});
dialog.addEventListener('scroll',updateReadingNav,{passive:true});
function openHash(){
  if(location.hash==='#poster'){
    if(page!=='poster')openPoster();
    return;
  }
  const match=location.hash.match(/^#skill\/([a-z0-9-]+)(?:\/(case|kit|practice|sources|depth|[123]))?$/);
  if(match&&byId.has(match[1])){
    if(page==='article'&&current.id===match[1])goToPart(match[2],false);
    else article(match[1],false,match[2]);
    return;
  }
  if(dialog.open)closeDialog();
  const tab=Object.keys(viewUrls).find(key=>viewUrls[key]===location.hash);
  if(tab||location.hash==='#saved')setView(tab||'skills',location.hash==='#saved',false,true,false);
  else if(location.hash==='#top') jumpToTop();
}
window.addEventListener('hashchange',openHash);
for(const el of $$('i[data-icon]')) el.outerHTML=icon(el.dataset.icon);
guide.levels.forEach((label,i)=>$('#filter-level').add(new Option(label,i)));
for(const label of new Set(Object.values(sources).map(s=>s.type))) $('#filter-type').add(new Option(label,label));
ranking.bands.forEach(b=>$('#filter-band').add(new Option(b.name,b.name)));
restoreBoard();drawFeature();drawCategories();drawList();openHash();

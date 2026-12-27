let activePart='',returnHash='';
const validPart=x=>/^(?:[123]|case|kit|practice|sources|depth)$/.test(x);
function replaceHash(hash){
  try { history.replaceState(null,'',location.href.split('#')[0]+hash); } catch {}
}
function rememberFragment(id,part=''){
  if(!location.hash.startsWith('#skill/')) returnHash=location.hash;
  replaceHash(id?'#skill/'+id+(part?'/'+part:''):returnHash);
}
function goToPart(part,write=true){
  if(page!=='article')return;
  activePart=validPart(part)?part:'';
  const node=activePart?$('#part-'+activePart):$('#dialog-title');
  if(write)rememberFragment(current.id,activePart);
  if(!activePart)dialog.scrollTop=0;
  else if(node) {
    const distance=node.getBoundingClientRect().top-$('.dialog-head').getBoundingClientRect().bottom-18;
    dialog.scrollTop+=distance;
  }
  if(node&&write){node.tabIndex=-1;node.focus({preventScroll:true});}
  updateReadingNav();
}
function updateReadingNav(){
  if(page!=='article')return;
  const top=$('.dialog-head').getBoundingClientRect().bottom+72;
  let part='';
  for(const s of $$('.reading-content [id^=part-]')) if(s.getBoundingClientRect().top<=top)part=s.id.slice(5);
  if(dialog.scrollHeight-dialog.scrollTop<=dialog.clientHeight+2)part='sources';
  for(const elem of $$('.reading-nav [data-part]')){
    if(elem.dataset.part===part)elem.setAttribute('aria-current','location');
    else elem.removeAttribute('aria-current');
  }
}
function rulesSummary(){
  return '<div class="grade-key">'+Object.keys(grades).map(gradeTag).join('')+'</div>';
}
function tipSection(t,i){
  const {title,time,cost,gain,limit,grade,reason,refs}=t;
  return `<section class="tip-block" id="part-${i+1}">
    <div class="tip-title"><h3><span>0${i+1}</span>${rich(title)}</h3>${gradeTag(grade)}</div>
    <dl>
      <div><dt>成本</dt><dd><strong>约 ${time} 分钟</strong>　${rich(cost)}</dd></div>
      <div><dt>收益</dt><dd>${rich(gain)}</dd></div>
      <div><dt>何时停手</dt><dd>${rich(limit)}</dd></div>
      <div><dt>判断依据</dt><dd>${rich(reason)}</dd></div>
    </dl>
    <div class="inline-refs">${refs.map(id=>sourceEntry(id)).join('')}</div>
    <div class="mini-actions">
      <button data-action="calc" data-min="${time}" data-label="${escapeText(title)}">${icon('calc')}用 ${time} 分钟试算</button>
      <button data-action="part-link" data-part="${i+1}">复制本条链接${icon('out')}</button>
    </div>
  </section>`;
}
function article(id,hash=true,part=''){
  const a=byId.get(id);
  if(!a)return;
  if(!validPart(part))part='';
  if(hash) rememberFragment(id,part);
  const personal=plans.has(id)?guide.decide(plans.get(id)).level:null;
  const pool=visible.length>1&&visible.includes(a)?visible:articles;
  const next=pool[(pool.indexOf(a)+1)%pool.length];
  const plan=personal===null?'':`<p id="personal">我的目标　${badge(personal)} <button data-action="quiz-here" class="text-link">重新测</button></p>`;
  const nav=[['','为什么值得学'],...a.tips.map((t,i)=>[String(i+1),t.title]),['case','案例与推算'],['kit','工作样例'],['depth','学到哪一步'],['practice','换个情境试试'],['sources','原始来源 · '+a.refs.length]];
  const jumps=nav.map(([key,label])=>`<a href="#skill/${id}${key?'/'+key:''}" data-action="jump" data-part="${key}"><span>${/^\d$/.test(key)?'0'+key:'·'}</span>${escapeText(label)}</a>`).join('');
  panel('article',`<div class="reading-grid">
    <aside class="reading-nav">
      <div class="overline">本文目录</div><nav aria-label="阅读目录">${jumps}</nav>
      <div class="rail-info"><strong>如何判断依据</strong>${rulesSummary()}
        <p>分级只评价每条建议中写明的依据。首轮耗时由编辑估算，实际用时因人而异。</p></div>
      <button data-action="quiz-here" class="btn secondary">测测该学多深${icon('right')}</button>
    </aside>
    <article class="reading-content">
      <div class="overline">${escapeText(a.category)} <span> / </span> 3 条建议 <span> / </span> ${a.refs.length} 份来源</div>
      <h2 id="dialog-title">${escapeText(a.title)}</h2>
      <p class="lead">${rich(a.summary)}</p>
      <details class="mobile-outline"><summary>跳到某一节</summary><nav aria-label="移动阅读目录">${jumps}</nav></details>
      ${ratingInArticle(a)}
      <div class="story">${paragraphs(a.why)}</div>
      <div class="tips-overview">
        <span>首次练习预算 · 编辑估算</span>
        ${a.tips.map((t,i)=>`<button data-action="jump" data-part="${i+1}"><span>0${i+1}　${escapeText(t.title)}</span><b>${t.time} 分钟 ${icon('down')}</b></button>`).join('')}
      </div>
      <button class="kit-direct text-link" data-action="jump" data-part="kit">${icon('copy')}工作样例 · ${escapeText(a.kit.title)}${icon('down')}</button>
      <div class="mobile-key">${rulesSummary()}<p>分级针对具体判断，点开来源可查原文和局限。</p></div>
      ${a.tips.map(tipSection).join('')}
      <section id="part-case" class="case-block">
        <div class="overline">案例与推算</div><h3>${rich(a.example.title)}</h3>${paragraphs(a.example.text)}
        <div class="source-links">${refLinks(a.example.refs)}</div>
        ${a.id==='excel'?`<button class="btn primary" data-action="calc">${icon('calc')}换成我的时间算算</button>`:''}
      </section>
      <section id="part-kit">
        <div class="overline">工作样例</div>
        <h3>${rich(a.kit.title)}</h3>${paragraphs(a.kit.intro)}
        <div class="kit-box">
          <div><span>${a.kit.language==='sql'?'SQLite':a.kit.language==='python'?'Python 3':a.kit.body.includes('\t')?'制表符分列':'可编辑文本'}</span>
            <button class="text-link" data-action="copy-kit">${icon('copy')}复制样例</button>
          </div>
          <pre tabindex="0" aria-label="工作样例正文" class="${a.kit.language==='text'&&!a.kit.body.includes('\t')?'wrap-lines':''}"><code>${escapeText(a.kit.body)}</code></pre>
        </div>
        <p class="kit-result"><strong>怎么核对</strong>　${rich(a.kit.check)}</p>
      </section>
      <section id="part-depth">
        <h3>学到哪一步就够了？</h3>${plan}
        <div class="targets">${a.targets.map((text,i)=>`<div class="target ${i===a.level?'recommended':''}">
          <div>${badge(i)}${i===a.level?'<small>本例建议</small>':''}</div><p>${rich(text)}</p></div>`).join('')}</div>
        <button class="text-link assessment" data-action="quiz-here">换成我的情况，该学多深？${icon('right')}</button>
        <h4>可以交给 AI</h4>${paragraphs(a.ai)}
        <h4>可以先跳过</h4>${paragraphs(a.skip)}
      </section>
      <section id="part-practice"><h3>换个情境试试</h3>${paragraphs(a.story)}
        <section class="check-card">
          <div class="check-top"><h4>你来验收</h4><span>单选</span></div><p>${rich(a.question)}</p>
          <div class="choices">${a.choices.map((c,i)=>`<button class="choice" data-action="choice" data-num="${i}" aria-pressed="false"><strong>${'ABC'[i]}</strong><span>${rich(c)}</span><span class="status-icon"></span></button>`).join('')}</div>
          <div id="check-result" hidden role="status" aria-live="polite"></div>
        </section>
        <h4>动手练习 <small>约 ${a.minutes} 分钟</small></h4>${paragraphs(a.practice)}
      </section>
      <section id="part-sources">
        <h3>原始来源与局限</h3>
        <p class="footnote">条目中的案例为说明性情境。下列资料支持各自标明的具体判断。打开外链需要联网，部分论文只公开了摘要。</p>
        ${a.refs.map(id=>sourceEntry(id)).join('')}
      </section>
      <div class="article-end"><button data-action="close" class="text-link">${icon('left')}回到列表</button><button data-action="article" data-id="${next.id}" class="text-link">下一篇 · ${escapeText(next.title)}${icon('right')}</button></div>
    </article>
  </div>`,filters.marked?'返回收藏':'返回'+viewNames[view],a);
  showAnswer(a,attempts.get(id));
  goToPart(part,false);
}

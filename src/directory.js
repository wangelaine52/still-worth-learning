const viewNames={skills:'排行榜', tips:'逐条建议', sources:'来源索引'};
const viewUrls={skills:'#library',tips:'#tips',sources:'#sources'};
const filterKeys=['level','band','time','grade','type'];
let view='skills';
function levelOf(a){
  return filters.marked&&plans.has(a.id)?guide.decide(plans.get(a.id)).level:a.level;
}
function gradeTag(grade){return `<span class="grade grade-${grade}"><b>${grade}</b>${grades[grade]}</span>`;}
function refLinks(ids){
  return ids.map(id=>link([id+' · '+sources[id].label,sources[id].url])).join('');
}
function citedBy(id){
  return articles.filter(a=>a.refs.includes(id));
}
function sourceEntry(id,standalone=false){
  const s=sources[id];
  const more=s.doi?link(['DOI '+s.doi,'https://doi.org/'+s.doi]):'';
  const related=standalone?`<div class="related">引用于 ${citedBy(id).map(a=>`<a href="#skill/${a.id}" data-id="${a.id}" data-action="article">${escapeText(a.title)}${icon('right')}</a>`).join('')}</div>`:'';
  return `<details class="source-entry" data-code="${id}">
    <summary><span class="ref-no">${id}</span><span><b>${escapeText(s.label)}</b><small>${escapeText(s.who)}</small></span><span class="ref-type">${escapeText(s.type)}</span>${icon('down')}</summary>
    <div class="source-details"><p class="paper-name">${link([s.title,s.url])}</p>
      <p><b>原文位置</b>${escapeText(s.locator)}</p>
      <p><b>能支持什么</b>${escapeText(s.finding)}</p>
      <p><b>不能推出什么</b>${escapeText(s.limit)}</p>
      <div class="source-links">${link(['打开原始来源',s.url])}${more}${s.companion?link(['作者的实验说明',s.companion]):''}</div>${related}
    </div></details>`;
}
function card(item){
  const r=rated.get(item.id);
  const progress=attempts.has(item.id)?(attempts.get(item.id)===item.correct?'已答对':'待复习'):'';
  const own=plans.has(item.id)&&filters.marked;
  const unneeded=!r.freq;
  return `<article class="card ranked-skill" data-position="${r.rank||0}">
      <div class="row-main">
        <a class="article-open" data-action="article" data-id="${item.id}" href="#skill/${item.id}">
          <div class="skill-name"><span class="row-num" aria-label="${ranking.place(r)}">${unneeded?'—':String(r.rank).padStart(2,'0')}</span><div>
            <h3>${escapeText(item.title)}${r.shared?'<small class="mobile-tie">并列</small>':''}</h3><span class="category-name">${r.shared?'并列 · ':''}${escapeText(item.category)}${progress?' · '+progress:''}</span>
          </div></div>
          <div class="tier-set">${tierLabel(r)}<span>${r.points} 分</span></div>
          <p class="card-reason">${escapeText(unneeded?'暂时用不到，建议先放一放。'+r.when:r.reason)}</p>
          <div class="cost-cell"><span class="card-time"><strong>${r.minutes}</strong> 分钟</span><small>${ranking.usage[r.freq]}</small></div>
          <div class="card-depth">${own?'我的目标 · ':''}${guide.levels[levelOf(item)]}${icon('next')}</div>
        </a>
        <button class="score-open" data-action="breakdown" data-id="${item.id}" aria-label="${escapeText(item.title)}的评分明细" aria-controls="break-${item.id}" aria-expanded="false"><span>看分项</span>${icon('down')}</button>
        <button class="square mark" data-action="mark" data-id="${item.id}"></button>
      </div>
      <div class="expanded-score" id="break-${item.id}" hidden></div>
    </article>`;
}
function recommendation({item,tip,index}){
  return `<article class="idea">
      <div class="idea-top"><a data-action="article" class="text-link" data-id="${item.id}" href="#skill/${item.id}">${escapeText(item.title)}</a>${gradeTag(tip.grade)}
        <button class="square mark" data-action="mark" data-id="${item.id}"></button></div>
      <h3><a class="article-open" data-action="article" data-id="${item.id}" data-part="${index+1}" href="#skill/${item.id}/${index+1}">${escapeText(tip.title)}${icon('right')}</a></h3>
      <p><b>成本</b><strong>${tip.time} 分钟</strong> · ${rich(tip.cost)}</p>
      <p><b>收益</b>${rich(tip.gain)}</p>
      <details><summary>何时停手与判断依据</summary>
        <p>${rich(tip.limit)}</p><p>${rich(tip.reason)}</p>
        <div class="source-links">${refLinks(tip.refs)}</div>
      </details>
    </article>`;
}
function matchedSources(){
  const words=filters.query.trim().normalize('NFKC').toLowerCase().split(/\s+/);
  return Object.entries(sources).filter(([code,s])=>{
    const related=citedBy(code).filter(a=>(!filters.category||filters.category===a.category)&&(!filters.marked||saved.has(a.id)));
    if(!related.length||filters.type&&filters.type!==s.type)return false;
    const str=[code,...Object.values(s),...related.map(a=>a.title)].join(' ').normalize('NFKC').toLowerCase();
    return words.every(w=>str.includes(w));
  }).map(([code])=>code);
}
function drawList(){
  const focus=$$('#cards .mark').indexOf(document.activeElement);
  const ordered=board.map(r=>{
    const a=byId.get(r.id);
    if(view!=='skills')return a;
    return {...a,keywords:[a.keywords,r.reason,r.when,r.lead,r.impactWhy,r.judgmentWhy,r.barrierWhy].join(' ')};
  });
  const base=filters.marked?ordered.map(a=>({...a,level:levelOf(a)})):ordered;
  const holder=$('#cards'),marked=filters.marked;
  let count=0,desc='';
  holder.dataset.view=view;
  if(view==='skills'){
    visible=guide.filtered(base,filters,saved).filter(a=>!filters.band||rated.get(a.id).band===filters.band).map(a=>byId.get(a.id));
    count=visible.length;
    desc=count+' 项技能 · '+(count===articles.length?(personalized()?'已按你的频率调整':'按场景估算性价比')+'，用时为三项练习合计':'筛选后保留总榜名次');
    holder.innerHTML=(count?'<div class="columns" aria-hidden="true"><span>名次　 技能</span><span>性价比</span><span>为什么这样排</span><span>练习用时 / 频率</span><span>建议深度</span><span>评分明细</span></div>':'')+visible.map(card).join('');
  }else if(view==='tips'){
    const tips=guide.selectTips(base,filters,saved);
    count=tips.length;
    desc=count+' 条建议 · 分钟数为首轮练习估算，展开可看适用边界与出处';
    visible=[...new Set(tips.map(x=>byId.get(x.item.id)))];
    holder.innerHTML=tips.map(recommendation).join('');
  }else{
    const ids=matchedSources();
    count=ids.length;
    desc=count+' 份来源 · 展开查看原文位置、发现与局限';
    visible=articles.filter(a=>ids.some(id=>a.refs.includes(id)));
    holder.innerHTML=ids.map(id=>sourceEntry(id,true)).join('');
  }
  $('.board-context').hidden=view!=='skills';
  $('#criteria-link').hidden=view!=='skills';
  $('#method-link').hidden=view==='skills';
  const marks=$$('#cards .mark');
  marks.forEach(el=>markControl(el,el.dataset.id));
  if(focus!==-1)(marks[focus]||marks.at(-1)||$('#bookmarks')).focus({preventScroll:true});
  $('#count').textContent=(marked?'我的收藏 · ':'')+desc;
  for(const el of $$('.switcher button'))el.setAttribute('aria-pressed',String(view===el.dataset.view));
  for(const a of $$('#nav a')) {
    if(!marked&&a.getAttribute('href')===viewUrls[view])a.setAttribute('aria-current','page');
    else a.removeAttribute('aria-current');
  }
  $('#query').placeholder={skills:'搜索技能、场景或关键词',tips:'搜索建议、技能或来源编号',sources:'搜索作者、主题、编号或 DOI'}[view];
  for(const key of filterKeys){
    $('#by-'+key).hidden=({level:'skills',band:'skills',grade:'tips',time:'tips',type:'sources'})[key]!==view;
    $('#filter-'+key).value=filters[key];
  }
  $('#bookmarks').setAttribute('aria-pressed',String(marked));
  $('#saved-panel').hidden=!marked||saved.size===0;
  $('#saved-n').hidden=saved.size===0;
  $('#saved-n').textContent=String(saved.size);
  $('#storage-note').textContent=persistent?'收藏保存在本机浏览器。已保存目标的技能按你的目标筛选。':'当前无法保存，请在离开页面前导出学习单。';
  $('#no-results').hidden=count!==0;
  $('#no-results').innerHTML=marked&&!saved.size?
    '<h3>还没有收藏</h3><p>用书签按钮收藏一篇指南，在这里导出学习单。</p><button class="btn secondary" data-action="library">浏览技能指南</button>':
    '<h3>没有匹配的内容</h3><p>试试更短的关键词，或清除筛选条件。</p><button class="btn secondary" data-action="reset">清除筛选</button>';
  for(const el of $$('#categories button')) el.setAttribute('aria-pressed',String(filters.category===el.dataset.name));
  $('.find kbd').hidden=!!filters.query;
  $('.find [data-action=clear]').hidden=!filters.query;
}
function setView(v,marked=false,keep=false,scroll=true,updateHash=true){
  if(!Object.hasOwn(viewNames,v))return;
  closeDialog();
  view=v;
  if(keep) {
    Object.assign(filters,{time:'',grade:'',level:'',type:'',band:'',marked});
    drawList();
  }else resetFilters(marked);
  if(updateHash)replaceHash(marked?'#saved':viewUrls[v]);
  if(scroll)$('#library').scrollIntoView({block:'start'});
}

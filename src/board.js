// The directory, article pages and exported plans all read from the active board.
let chosenProfile='office',personalBoard=null,tweaks={},board=[],rated=new Map(),officeRatings=new Map(),draft=null;
const selectedProfile=()=>ratings.profiles.find(p=>p.id===chosenProfile);
const personalized=()=>Object.keys(tweaks).length>0;
const boardName=()=>personalized()?'我的榜单':selectedProfile().label+'榜';
const priorityPicks=rows=>rows.filter(row=>row.rank&&row.rank<=3);
const rankingState=()=>({profile:chosenProfile,tweaks,mine:personalBoard});
function normalizeChanges(profile,raw){
  const at=ratings.profiles.findIndex(p=>p.id===profile);
  return Object.fromEntries(articles.flatMap(({id})=>{
    const n=raw?.[id];
    return ranking.isUsage(n)&&n!==ratings.skills[id].usage[at]?[[id,n]]:[];
  }));
}
function restoreBoard(){
  const prefs=stored.ranking;
  if(ratings.profiles.some(p=>p.id===prefs?.profile))chosenProfile=prefs.profile;
  tweaks=normalizeChanges(chosenProfile,prefs?.tweaks);
  const mine=personalized()?{profile:chosenProfile,tweaks}:prefs?.mine;
  if(ratings.profiles.some(p=>p.id===mine?.profile)){
    const storedTweaks=normalizeChanges(mine.profile,mine.tweaks);
    if(Object.keys(storedTweaks).length)personalBoard={profile:mine.profile,tweaks:storedTweaks};
  }
  officeRatings=new Map(ranking.make(articles,ratings).map(r=>[r.id,r]));
  $('#presets').innerHTML=ratings.profiles.map(p=>`<button data-action="profile" data-profile="${p.id}" title="${escapeText(p.summary)}">${escapeText(p.label)}</button>`).join('')+
    '<button data-action="resume-rank" id="mine" aria-label="我的榜单" hidden>我的</button>';
  refreshBoard();
}
function refreshBoard(){
  board=ranking.make(articles,ratings,chosenProfile,tweaks);
  rated=new Map(board.map(r=>[r.id,r]));
  $('#mine').hidden=!personalBoard;
  $('#presets').classList.toggle('has-mine',!!personalBoard);
  $('#mine').setAttribute('aria-pressed',String(personalized()));
  for(const b of $$('#presets [data-profile]'))b.setAttribute('aria-pressed',String(b.dataset.profile===chosenProfile&&!personalized()));
  const first=priorityPicks(board);
  const minutes=first.reduce((sum,r)=>sum+r.entry.time,0);
  $('#board-context').textContent=boardName();
  const label=personalized()?'根据'+selectedProfile().label+'调整了 '+Object.keys(tweaks).length+' 项频率。切换场景后，点“我的”可返回。':selectedProfile().summary;
  const context=personalized()?(first.length?ranking.whatIf(first[0],board):''):selectedProfile().takeaway;
  const quick=first.map(r=>`<a href="#skill/${r.id}/${r.pick}" data-action="article" data-id="${r.id}" data-part="${r.pick}" class="top-pick" title="查看练法、收益和依据">
    <span class="pick-rank">${String(r.rank).padStart(2,'0')}</span>
    <span><span class="top-name">${escapeText(r.title)} <span data-band="${r.band}">${r.band}</span></span><span class="start-action">${escapeText(r.lead)}</span></span>
    <span class="pick-time">${r.entry.time} 分钟</span>${icon('right')}
  </a>`).join('');
  $('.poster-open').hidden=!first.length;
  $('#board-picks').innerHTML=`<div class="top-kicker"><h2>${escapeText(boardName())}<span>·</span>${first.length?(first.length<=3?'先练这'+['','一','两','三'][first.length]+'项':'优先练习'):'近期计划'}</h2>
      ${first.length?`<span class="sum-time">${icon('clock')}共约 ${minutes} 分钟</span>`:''}</div>
    <p class="audience">${escapeText(label)}</p>
    <div class="quick-set">${first.length?quick:`<div class="no-task"><strong>暂时没有要用的技能</strong><p>可以保留这段时间，等下一件具体任务出现。</p><button class="btn secondary" data-action="custom-rank">修改使用频率</button></div>`}</div>
    ${first.length?'<p class="quick-note"><b>'+(personalized()?'换个频率':'排序理由')+'</b>　'+escapeText(context)+'</p>':''}`;
}
function setBoard(profile,changed=null){
  $('#toast').classList.remove('show');
  if(!ratings.profiles.some(p=>p.id===profile))return;
  const wasPersonal=personalized();
  chosenProfile=profile;
  tweaks=normalizeChanges(profile,changed);
  if(personalized())personalBoard={profile,tweaks};
  else if(changed&&wasPersonal)personalBoard=null;
  refreshBoard();persist();
  const marked=filters.marked;
  if(view!=='skills'||marked){view='skills';replaceHash('');resetFilters(false);}
  else drawList();
}
function tierLabel(r){
  return `<span class="rating-chip" data-band="${r.band}">${r.band}</span>`;
}
function compareControl(r){
  const other=ranking.partner(r,board);
  if(!other)return '';
  const options=board.filter(x=>x.freq&&x.id!==r.id).map(x=>
    `<option value="${x.id}"${other.id===x.id?' selected':''}>${escapeText(x.title)} · ${x.points} 分</option>`
  ).join('');
  return `<label class="compare-select"><span>对比技能</span>
      <select data-compare="${r.id}" aria-label="选择与${escapeText(r.title)}比较的技能">${options}</select></label>`;
}
function compareText(r,other){
  const example=ratings.comparisons.find(c=>c.pair.includes(r.id)&&c.pair.includes(other.id));
  return `<b>${escapeText(other.title)}</b>　${ranking.usage[other.freq]}，三项练习约 ${other.minutes} 分钟。${escapeText(example?.lesson||other.reason)}`;
}
function compareSkills(el){
  const box=el.closest('.why-box'),r=rated.get(el.dataset.compare),other=rated.get(el.value);
  if(!box||!r||!other)return;
  const text=box.querySelector('.comparison-note');
  box.querySelector('.why-diff').textContent=ranking.explain(r,board,other.id);
  text.innerHTML=compareText(r,other);
  text.hidden=false;
}
function breakdown(r){
  const baseline=officeRatings.get(r.id);
  const all=byId.get(r.id);
  const scope=chosenProfile!=='office'||personalized()?`<p class="benchmark">通用办公榜中，这项技能为${ranking.place(baseline)}，${baseline.points} 分。两份榜单只调整使用频率。</p>`:'';
  const math=r.freq?`<div class="break-parts">${ranking.factors(r).map(([factor,score,why])=>`<div><b>${factor}</b><span>${score}</span><p>${escapeText(why)}</p></div>`).join('')}</div>
    <div class="break-formula">${escapeText(ranking.equation(r))}<small>三项练习　${all.tips.map(t=>t.time).join(' + ')} = ${r.minutes} 分钟</small></div>`:'';
  return `<div class="why-box">
    <div class="compare-intro">${compareControl(r)}
      <div aria-live="polite"><p class="why-diff">${escapeText(ranking.explain(r,board))}</p>
        <p class="comparison-note" hidden></p></div>
    </div>
    ${math}${scope}
    <p class="what-if"><b>换个频率</b>　${escapeText(ranking.whatIf(r,board))}</p>
    <p class="when"><b>何时调整</b>　${escapeText(r.when)}</p>
    <p class="caveat">性价比按任务估算。A/B/C 只指具体建议的证据等级，不计入分数。</p>
  </div>`;
}
function ratingInArticle(a){
  const r=rated.get(a.id);
  return `<div class="article-rating">
      <div class="article-rank-head">${tierLabel(r)}<strong>${escapeText(boardName())} · ${ranking.place(r)}</strong><span>${r.points} / 18 分</span></div>
      <p>${escapeText(r.reason)}</p>
      <details class="reader-detail"><summary>为什么排在这里？查看分项，和其他技能比较</summary>${breakdown(r)}</details>
    </div>`;
}
function openRankingEditor(focusId){
  draft={focusId:byId.has(focusId)?focusId:null,profile:chosenProfile,usage:Object.fromEntries(board.map(r=>[r.id,r.freq]))};
  const controls=board.map(r=>`<label class="adjust-row" for="rate-${r.id}">
    <span>${escapeText(r.title)}<small>${escapeText(r.lead)}</small></span>
    <select id="rate-${r.id}" data-rate="${r.id}" aria-label="${escapeText(r.title)}的使用频率">
      ${ranking.usage.map((t,i)=>`<option value="${i}"${i===r.freq?' selected':''}>${t}</option>`).join('')}</select>
  </label>`).join('');
  panel('personalize',`<div class="overline">我的性价比榜</div><h2 id="dialog-title">未来一个月，你会用几次？</h2>
    <p class="intro">从“${escapeText(selectedProfile().label)}”开始，只改和你不同的几项。用 AI 后仍要核对也算一次，同一份材料只算一次。</p>
    <div class="adjust-top"><div><b>预览前三名</b><span id="changed-n"></span></div>
      <p id="preview-ranking" role="status" aria-live="polite"></p></div>
    <div class="adjust-list">${controls}</div>
    <p class="footnote">${persistent?'当前浏览器只保留最近一份个人榜单，切换场景时仍可返回“我的”。':'浏览器限制了保存，本次调整仅在当前页面有效。'}选择“暂时用不到”时，这项暂不占用名次。单次影响、人工判断和起步成本沿用同一套规则。</p>
    <div class="adjust-actions"><button class="text-link" data-action="defaults">${icon('restart')}恢复场景预设</button>
      <button class="btn primary" data-action="apply-rank">应用到排行榜${icon('right')}</button></div>`,'取消');
  previewRanking();
  const target=byId.has(focusId)?$('#rate-'+focusId):null;
  if(target){target.focus({preventScroll:true});target.scrollIntoView({block:'center'});}
}
function previewRanking(){
  const items=ranking.make(articles,ratings,draft.profile,draft.usage);
  const changes=normalizeChanges(draft.profile,draft.usage);
  $('#changed-n').textContent='已调整 '+Object.keys(changes).length+' 项';
  $('#preview-ranking').textContent=priorityPicks(items).map(r=>r.rank+'. '+r.title).join('　')||'没有使用场景，可以等下一个具体任务出现。';
  for(const el of $$('#dialog-body [data-rate]'))el.closest('label').classList.toggle('altered',Object.hasOwn(changes,el.dataset.rate));
}
function resetDraft(){
  const baseline=ratings.profiles.findIndex(p=>p.id===draft.profile);
  for(const el of $$('#dialog-body [data-rate]')){
    const id=el.dataset.rate;
    draft.usage[id]=ratings.skills[id].usage[baseline];
    el.value=String(draft.usage[id]);
  }
  previewRanking();
}
function applyBoard(){
  const {profile,usage,focusId}=draft;
  const original=rated.get(focusId);
  closeDialog();
  view='skills';Object.assign(filters,{time:'',grade:'',type:'',category:'',level:'',query:'',band:'',marked:false});
  $('#query').value='';
  replaceHash('');
  setBoard(profile,usage);
  let notice=personalized()?'已按你的频率重排':'已恢复'+boardName();
  if(original){
    const result=rated.get(focusId);
    const button=$('.score-open[data-id="'+focusId+'"]');
    toggleBreakdown(button);
    button.closest('.ranked-skill').scrollIntoView({block:'start'});
    button.focus({preventScroll:true});
    const from=ranking.place(original),to=ranking.place(result);
    notice=original.title+' · '+(from===to?'':from+' → ')+to;
  }else window.scrollTo({top:0});
  draft=null;
  toast(notice+(persistent?'':'，本次设置无法保存'));
}
function showRankingMethod(){
  const sampleBoard=board.some(r=>r.freq)?board:[...officeRatings.values()];
  const sampleName=sampleBoard===board?boardName():'通用办公榜';
  const using=sampleBoard[0];
  const feature=ratings.comparisons.find(c=>c.profile===chosenProfile&&c.pair.every(id=>rated.get(id)?.freq))||
    ratings.comparisons.find(c=>c.pair.every(id=>rated.get(id)?.freq));
  const scales=[ranking.usage,ranking.impact,ranking.judgment,[],ranking.barrier];
  const factorInfo=ranking.steps.map(([name,desc],i)=>{
    const scale=scales[i].map((v,j)=>v?`${j} · ${v}`:'').filter(Boolean).join('　');
    return `<div><h4>${name}</h4><p>${desc}</p>${scale?`<small>${scale}</small>`:''}</div>`;
  }).join('');
  panel('criteria',`<div class="overline">性价比排行榜</div>
    <h2 id="dialog-title">为什么这样排？</h2>
    <p>${ranking.rationale}</p>
    <p class="example-why"><b>${escapeText(sampleName)}第一名</b>　${escapeText(ranking.explain(using,sampleBoard))}</p>
    <div class="rule-box"><b>${ranking.formula}</b>
      <p>以${escapeText(sampleName)}的“${escapeText(using.title)}”为例</p>
      <strong>${ranking.equation(using)}</strong></div>
    <div class="band-guide">${ranking.bands.map(b=>`<span>${tierLabel({band:b.name})} <b>${b.range} 分</b>${b.hint}</span>`).join('')}</div>
    <p>${ranking.bandsWhy}</p>
    <p>${ranking.tieRule}有任务的技能，频率每跨一档相差 2 分。分差很小时，优先看哪项有实际任务。</p>
    ${feature?`<h3>${escapeText(feature.title)}</h3><p>${escapeText(feature.lesson)}</p>
      <p class="footnote">按${escapeText(boardName())}计算，${escapeText(ranking.explain(rated.get(feature.pair[0]),board,feature.pair[1]))}可在任意技能的“看分项”里更换对比对象。</p>`:''}
    <h3>每一项怎么给分？</h3>
    <div class="scale-guide">${factorInfo}</div>
    <h3>换个场景，变化在哪里？</h3>
    <p>四个场景只改变预计使用频率。其他因素保持一致，便于比较。预设是编辑举例，没有做职业使用调查。</p>
    <div class="scenarios">${ratings.profiles.map(p=>`<p><strong>${escapeText(p.label)}</strong>　${escapeText(p.summary)}</p>`).join('')}</div>
    <p>若本周就要答辩，就先练现场答问。已经熟练的动作可以跳过。工具费、长期学习时间和错误的实际损失需另算。</p>
    <p>${ranking.disclaimer}</p>
    <p class="footnote">三档名称及分开看性价比、证据的思路参考 ${link(['《高性价比人生指南》','https://eternity4719.github.io/HowToLiveBetter/'])}。具体维度与权重由本指南设定。</p>
    <button data-action="custom-rank" class="btn primary">用我的频率重排${icon('right')}</button>`);
}
function toggleBreakdown(btn){
  const id=btn.dataset.id,region=$('#break-'+id);
  if(!region)return;
  const open=region.hidden;
  if(open&&!region.firstElementChild){
    const r=rated.get(id);
    region.innerHTML=`${breakdown(r)}
      <div class="rank-tools">
        <button class="text-link" data-action="custom-rank" data-id="${id}">${icon('sliders')}改我的频率</button>
        <a class="text-link" href="#skill/${id}/${r.pick}" data-action="article" data-id="${id}" data-part="${r.pick}">先试 ${r.entry.time} 分钟${icon('right')}</a>
      </div>`;
  }
  region.hidden=!open;
  btn.setAttribute('aria-expanded',String(open));
  btn.querySelector('span').textContent=open?'收起':'看分项';
}

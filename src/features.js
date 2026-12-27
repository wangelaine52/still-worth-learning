// Figures use different measures. Never compare bar lengths across studies.
const highlights=[
  {id:'writing',ref:'S16',title:'用 AI 写稿，能快多少？',source:'Science · 2023',
    measure:'453 名专业人士参与的写作实验 · 用时指数',groups:[['对照组',100],['AI 辅助组',60]],unit:'',
    note:'以对照组用时为 100。指定任务平均用时缩短 40%，质量评分提高 18%。完整工作流程能省多少，还要另算。'},
  {id:'search',ref:'S28',title:'引文写得像真的，就能用吗？',source:'Scientific Reports · 2023',
    measure:'84 篇生成文本，636 条引文 · 组内虚构比例',groups:[['GPT-3.5',55],['GPT-4',18]],unit:'%',
    note:'这是两款旧模型在当时实验中的表现。即使书目真实存在，也要再查一次原文是否支持那句话。'},
  {id:'python',ref:'S03',title:'交出了代码，学会了多少？',source:'研究预印本 · 2026',
    measure:'52 名工程师学习陌生 Python 库 · 平均测验得分率',groups:[['手写组',67],['AI 辅助组',50]],unit:'%',
    note:'两组测验分数相差约 17 个百分点，任务耗时差异未达统计显著。实验只测了这次学习后的表现。'}
];
let featureIndex=0;
function drawFeature(delta=0){
  featureIndex=(featureIndex+delta+highlights.length)%highlights.length;
  const f=highlights[featureIndex];
  $('#feature-n').textContent=String(featureIndex+1).padStart(2,'0')+' / '+String(highlights.length).padStart(2,'0');
  $('#featured').innerHTML=`<h2>${f.title}</h2>
    <div class="measure">${f.measure}</div>
    <div class="plot">${f.groups.map(([name,n])=>`<div class="bar"><span>${name}</span>
      <div class="scale"><b style="width:${n}%"></b></div><strong>${n}${f.unit}</strong></div>`).join('')}</div>
    <p>${f.note}</p>
    <div class="feature-foot">${link([f.source,sources[f.ref].url])}
      <a href="#skill/${f.id}/case" data-action="article" data-id="${f.id}" data-part="case">读《${escapeText(byId.get(f.id).title)}》${icon('right')}</a>
    </div>`;
}
const calcDefaults={setup:40,before:12,after:4,runs:4,upkeep:8};
let calcReturn=null;
function calculator(btn){
  const used=btn?.dataset?.min;
  calcReturn=page==='article'?{id:current.id,top:dialog.scrollTop,part:activePart}:null;
  const label=used?btn.dataset.label:'Excel 周报模板';
  const fields=[
    ['setup','一次性投入','分钟'],['runs','每月使用','次'],
    ['before','原来每次','分钟'],['after','现在每次，含核对','分钟'],['upkeep','每月额外维护','分钟']
  ];
  panel('calc',`<div class="overline">时间成本计算器</div>
    <h2 id="dialog-title">这笔时间多久能收回？</h2>
    <p class="intro">${used?'一次性投入取自「'+escapeText(label)+'」的首轮估算。其他数字仍是示例，请改成自己的记录。':'用一份 Excel 周报试算。以下都是假设值，可以直接改成你自己的记录。'}</p>
    <div class="calc-grid">${fields.map(([id,title,unit])=>`<label for="v-${id}"><span>${title}</span>
      <span class="num-field"><input id="v-${id}" type="number" inputmode="${id==='runs'?'numeric':'decimal'}" min="${id==='runs'?1:0}" step="${id==='runs'?1:0.01}" max="1000000" value="${id==='setup'&&used?Number(used):calcDefaults[id]}" required><span>${unit}</span></span></label>`).join('')}
      <button class="text-link" data-action="reset-cost">${icon('restart')}恢复周报示例</button></div>
    <div class="calculation" id="cost-output" role="status" aria-live="polite"></div>
    <details><summary>算法与适用范围</summary><p>每月净省 = 每月次数 ×（过去每次用时 − 现在每次用时）− 每月维护。用一次性投入除以每月净省，向上取整，得到第几个完整月份能收回投入。</p><p>假设每月次数、耗时和维护成本稳定。首次学习若需要几轮，应把投入改成总工时。返工也要记入核对时间。工具费用、出错损失、质量和兴趣另记，这里只比较时间。</p></details>`,calcReturn?'返回文章':'返回指南');
  updateCost();
}
function updateCost(){
  const val=Object.fromEntries(Object.keys(calcDefaults).map(k=>[k,$('#v-'+k).valueAsNumber]));
  const result=guide.payoff(val);
  if(!result){
    $('#cost-output').textContent='请填完所有项目。次数应为正整数，分钟数不能为负，最多保留两位小数，每项不超过 100 万。';
    return;
  }
  const {monthly,months,year}=result;
  const fmt=v=>v.toLocaleString('zh-CN',{maximumFractionDigits:2});
  const horizon=months===null?(val.setup>0?'按当前用法无法回本':monthly<0?'每月用时增加':'每月用时持平'):
    months===0?'没有初始投入，当月即可省时':`第 ${fmt(months)} 个月回本`;
  const effect=v=>v<0?'多花 '+fmt(-v):v>0?'净省 '+fmt(v):'持平，0';
  $('#cost-output').innerHTML=`<strong>${horizon}</strong>
    <p>每月${effect(monthly)} 分钟，首年${effect(year)} 分钟。</p>
    <small>${val.runs} × (${val.before} − ${val.after}) − ${val.upkeep} = ${fmt(monthly)} 分钟 / 月</small>`;
}
function resetCost(){
  for(const [key,value] of Object.entries(calcDefaults)) $('#v-'+key).value=value;
  $('#dialog-body .intro').textContent='已恢复 Excel 周报的假设值。修改数字，看看使用频率和维护时间怎样影响结果。';
  updateCost();
}

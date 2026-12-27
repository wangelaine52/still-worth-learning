// One model for the offline page, GitHub tables, exports and tests.
const ranking=(()=>{
  const bands=[
    {name:'极高',min:15,range:'15–18',hint:'优先安排'},
    {name:'高',min:10,range:'10–14',hint:'有匹配任务就练'},
    {name:'一般',min:0,range:'0–9',hint:'先等到具体需要'}
  ];
  const usage=['暂时用不到','每月 1 次','每月 2–3 次','每月 4–11 次','每月 12 次以上'];
  const impact=['','改善细节','修正一处局部问题','避免整批返工或误解','影响决定、承诺或交付方向'];
  const judgment=['按明确标准直接检查','对照样本或原文核实','必须结合真实情境取舍'];
  const barrier=['现有材料即可','需要额外工具、知识或他人配合','需要基础和额外条件或持续训练'];
  const formula='综合分 = 使用频率 × 2 + 单次影响 × 2 + 人工判断 − 练习用时扣分 − 额外门槛';
  const tieRule='同分先看使用频率，再看单次影响，两项都相同就优先选三项合计用时短的。再相同就比推荐起步动作的用时，仍相同则并列。并列会占用相应名额，例如两项并列第 15 名，下一项排第 17 名。';
  const rationale='常做的事，学会一次能反复受益。一次做错就会改变决定的事，也值得尽早练。所以使用频率和单次影响各占最多 8 分。AI 写完初稿后，越需要人结合实际做判断，越值得自己练，最多加 2 分。练习耗时和额外门槛各扣 0 到 2 分。';
  const bandsWhy='为什么从 15 分起算“极高”？按这套权重，哪怕练习成本为零，每月只用 2–3 次，或单次只修正局部问题，最高也只有 14 分。10 分的参照是每月做 2–3 次、能避免整批返工、要对照样本、练一轮 45 分钟且无需额外条件。两个分界都是为了方便取舍的编辑约定。';
  const disclaimer='这是针对具体任务的编辑判断。各篇原始资料支持相应建议，未验证这套权重或名次。A/B/C 只标明建议和证据的关系，不参与排名。';
  const timing='三条建议各试一次，合计不超过 40 分钟扣 0 分，41–60 分钟扣 1 分，超过 60 分钟扣 2 分。它只衡量起步投入，另附的小练习不重复计入。';
  const steps=[
    ['使用频率','接下来一个月会做几次这项任务？用 AI 做也算。选择“暂时用不到”时记 0 分，排在有任务的技能之后。'],
    ['单次影响','让 AI 辅助后，自己学会这一步能避免多大范围的错误，或改变多重要的结果？'],
    ['人工判断','给定 AI 初稿后，还需要人核对什么，是否要结合现场情况做选择？'],
    ['练习用时',timing],
    ['额外门槛','材料之外还需要什么？只记额外前提，不把已计入的动手时间再扣一次。']
  ];
  const isUsage=n=>Number.isInteger(n)&&n>=0&&n<usage.length;
  const cost=minutes=>minutes<=40?0:minutes<=60?1:2;
  function score({freq,impact,judgment,minutes,barrier}){
    if(!isUsage(freq)||!Number.isInteger(impact)||impact<1||impact>4||
       ![judgment,barrier].every(n=>Number.isInteger(n)&&n>=0&&n<=2)||
       !Number.isSafeInteger(minutes)||minutes<1)throw Error('无效的评分输入');
    return freq===0?0:2*freq+2*impact+judgment-cost(minutes)-barrier;
  }
  function tier(points){
    if(!Number.isInteger(points)||points<0||points>18)throw Error('无效的综合分');
    return bands.find(b=>points>=b.min);
  }
  function validate(articles,model){
    const profiles=model.profiles;
    const keys=new Set(articles.map(a=>a.id));
    if(!profiles?.length||profiles[0].id!=='office'||new Set(profiles.map(x=>x.id)).size!==profiles.length)
      throw Error('场景配置不完整或重复');
    for(const p of profiles)if(!/^[a-z][a-z0-9-]*$/.test(p.id)||![p.label,p.summary,p.takeaway].every(v=>typeof v==='string'&&v.trim()))throw Error('无效的场景 '+p.id);
    const pairs=new Set();
    for(const example of model.comparisons){
      const {pair,title,lesson,profile}=example;
      if(!profiles.some(p=>p.id===profile)||!Array.isArray(pair)||pair.length!==2||pair[0]===pair[1]||!pair.every(id=>keys.has(id))||
         ![title,lesson].every(v=>typeof v==='string'&&v.trim()))throw Error('有误的技能对比');
      const key=[...pair].sort().join('/');
      if(pairs.has(key))throw Error('重复的技能对比 '+key);
      pairs.add(key);
    }
    for(const id of Object.keys(model.skills))if(!keys.has(id))throw Error('评分没有对应文章 '+id);
    for(const a of articles){
      const s=model.skills[a.id];
      const fail=msg=>{throw Error('src/ratings.json · '+a.id+' · '+msg)};
      if(!s||!Array.isArray(s.usage)||s.usage.length!==profiles.length||!Array.from(s.usage).every(isUsage))fail('缺少评分或使用频率不合法');
      for(const k of ['reason','lead','when','impactWhy','judgmentWhy','barrierWhy'])
        if(typeof s[k]!=='string'||!s[k].trim())fail('缺少 '+k);
      if(!Number.isInteger(s.pick)||!a.tips[s.pick-1])fail('首选建议编号无效');
      score({...s,freq:s.usage[0],minutes:a.tips.reduce((n,t)=>n+t.time,0)});
    }
  }
  function compare(a,b){
    if(!a.freq&&!b.freq)return 0;
    return b.points-a.points||b.freq-a.freq||b.impact-a.impact||a.minutes-b.minutes||a.entry.time-b.entry.time;
  }
  function make(articles,model,profile='office',changes={}){
    const index=model.profiles.findIndex(p=>p.id===profile);
    if(index<0)throw Error('不存在的场景 '+profile);
    const rows=articles.map(a=>{
      const s=model.skills[a.id],defaultFreq=s.usage[index];
      const freq=Object.hasOwn(changes,a.id)?changes[a.id]:defaultFreq;
      const minutes=a.tips.reduce((n,t)=>n+t.time,0);
      const points=score({...s,freq,minutes});
      return {...s,id:a.id,title:a.title,minutes,defaultFreq,freq,points,
        timeCost:cost(minutes),band:tier(points).name,entry:a.tips[s.pick-1]};
    }).sort(compare);
    for(let i=0;i<rows.length;i++){
      const row=rows[i];
      row.rank=row.freq?(i&&compare(row,rows[i-1])===0?rows[i-1].rank:i+1):null;
      row.shared=row.freq>0&&[rows[i-1],rows[i+1]].some(other=>other&&compare(row,other)===0);
    }
    return rows;
  }
  const place=r=>r.rank?(r.shared?'并列':'')+'第 '+r.rank+' 名':'暂缓练习';
  function equation(r){
    return r.freq?`${r.freq} × 2 + ${r.impact} × 2 + ${r.judgment} − ${r.timeCost} − ${r.barrier} = ${r.points} 分`:'暂时用不到，记 0 分，暂不占用名次。';
  }
  function factors(r){
    return [
      ['使用频率',r.freq+' × 2',usage[r.freq]+'，'+(r.defaultFreq===r.freq?'采用所选场景的估计。':'按你填写的频率。')],
      ['单次影响',r.impact+' × 2',r.impactWhy],
      ['人工判断',r.judgment?'+'+r.judgment:'0',r.judgmentWhy],
      ['练习用时',r.timeCost?'−'+r.timeCost:'0','三条建议各试一次，共约 '+r.minutes+' 分钟。'+(r.timeCost===0?'40 分钟以内不扣分。':r.timeCost===1?'41–60 分钟扣 1 分。':'超过 60 分钟扣 2 分。')],
      ['额外门槛',r.barrier?'−'+r.barrier:'0',r.barrierWhy]
    ];
  }
  function partner(row,all,against){
    if(!row.freq)return;
    const chosen=all.find(r=>r.id===against&&r.freq&&r.id!==row.id);
    if(chosen)return chosen;
    const at=all.findIndex(r=>r.id===row.id);
    const prev=all[at-1],next=all[at+1]?.freq?all[at+1]:null;
    const neighbors=[prev,next].filter(Boolean);
    return neighbors.find(r=>r.rank===row.rank)||neighbors.find(r=>r.points===row.points)||neighbors[0];
  }
  function explain(row,all,against){
    if(!row.freq)return '接下来一个月用不到，记 0 分，暂不占名次。下次需要时再练。';
    const other=partner(row,all,against);
    const at=all.findIndex(r=>r.id===row.id);
    if(!other)return '接下来一个月，只有这项技能有明确的使用机会。';
    const [high,low]=at<all.indexOf(other)?[row,other]:[other,row];
    const pair=`“${high.title}”和“${low.title}”`;
    if(high.points===low.points){
      const order=high.freq!==low.freq?`前者${usage[high.freq]}，后者${usage[low.freq]}，常用的排在前面`:
        high.impact!==low.impact?`使用频率相同，前者单次影响更大（${high.impact} 分对 ${low.impact} 分）`:
        high.minutes!==low.minutes?`使用频率和影响相同，三项练习用时更短的优先（${high.minutes} 分钟对 ${low.minutes} 分钟）`:
        high.entry.time!==low.entry.time?`三项练习总用时也相同，前者推荐的起步动作更快（${high.entry.time} 分钟对 ${low.entry.time} 分钟）`:
        '同分时比较的四个条件也一样，因此并列';
      return `${pair}同为 ${high.points} 分。${order}。`;
    }
    const lead=`“${high.title}”比“${low.title}”高 ${high.points-low.points} 分。`;
    const diff=[2*(high.freq-low.freq),2*(high.impact-low.impact),high.judgment-low.judgment,low.timeCost-high.timeCost,low.barrier-high.barrier];
    const only=diff.filter(Boolean).length===1;
    if(only&&diff[4])return lead+'差在起步门槛。前者'+high.barrierWhy+'后者'+low.barrierWhy;
    if(only&&diff[0])return lead+`差在使用频率。前者${usage[high.freq]}，后者${usage[low.freq]}。`;
    if(only&&diff[3])return lead+`前者练一轮约 ${high.minutes} 分钟，后者约 ${low.minutes} 分钟，落在不同的用时档。`;
    const labels=[
      ['用得更频繁','用得较少'],['单次影响更大','单次影响较小'],['需要更多人工判断','需要较少人工判断'],
      ['练习用时更短','练习用时较长'],['起步门槛更低','起步门槛更高']
    ];
    const parts=positive=>diff.flatMap((d,i)=>d&&(d>0)===positive?
      [labels[i][positive?0:1]+'（'+(positive?'多':'少')+' '+Math.abs(d)+' 分）']:[]).join('、');
    const trade=parts(false);
    return lead+'前者'+parts(true)+(trade?'，但'+trade:'')+'。';
  }
  // Only this skill changes. The counterfactual uses the very same tie rules.
  function alternative(row,all){
    const baseline=row.defaultFreq!==row.freq&&row.defaultFreq;
    const freq=baseline||(row.freq===4?3:row.freq+1);
    const points=score({...row,freq});
    const test={...row,freq,points};
    const rest=all.filter(r=>r.id!==row.id);
    const rank=1+rest.filter(r=>compare(r,test)<0).length;
    const shared=rest.some(r=>compare(r,test)===0);
    return {...test,rank,shared,band:tier(points).name};
  }
  function whatIf(row,all){
    const next=alternative(row,all);
    const to=next.rank===row.rank&&next.shared===row.shared?'仍排在':'排在';
    return `其他技能不变，只把“${row.title}”改为${usage[next.freq]}，它会得到 ${next.points} 分（${next.band}），${to}${place(next)}。`;
  }
  return {bands,usage,impact,judgment,barrier,steps,formula,rationale,timing,tieRule,bandsWhy,disclaimer,
    score,tier,validate,make,isUsage,equation,place,partner,explain,factors,alternative,whatIf};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ranking;

// Generated reading editions use exactly the same ranking function as the page.
import ranking from '../src/ranking.js';
import {read,stripRankBlock} from './content.mjs';
export const ratings=JSON.parse(read('src/ratings.json'));
const link=(row,prefix='../')=>`[${row.title}](${prefix}articles/${row.id}.md)`;
const n=r=>r.rank?(r.shared?'并列 ':'')+r.rank:'—';
const table=(heads,rows)=>'| '+heads.join(' | ')+' |\n| '+heads.map(()=>'---').join(' | ')+' |\n'+
  rows.map(row=>'| '+row.map(v=>String(v).replaceAll('|','\\|').replaceAll('\n',' ')).join(' | ')+' |').join('\n');
const inventory=rating=>`${rating.band} · ${rating.points} 分`;
const profileTitle=p=>p.label+'榜';
const tableRow=(r,prefix)=>[n(r),link(r,prefix),`[**${r.band}** · ${r.points} 分](${prefix}docs/ranking.md#rank-${r.id})`,ranking.usage[r.freq],r.minutes+' 分钟',r.reason];
const headings=['名次','技能','性价比','预计使用','三项练习','为什么值得学'];
export function makeEdition(articles){
  ranking.validate(articles,ratings);
  const lists=ratings.profiles.map(p=>ranking.make(articles,ratings,p.id));
  const first=lists[0],defaultName=profileTitle(ratings.profiles[0]);
  const top=first.filter(r=>r.rank&&r.rank<=3);
  const summary=top.map(r=>r.title).join('、');
  const home=table(headings,first.map(r=>tableRow(r,'')));
  const profiles=table(['场景','第一名','第二名','第三名'],ratings.profiles.map((p,i)=>
    [p.label,...[1,2,3].map(k=>lists[i].filter(r=>r.rank===k).map(r=>link(r,'')).join('、')||'—')]));
  const tierSummary=ranking.bands.map(b=>b.name+'为 '+b.range+' 分').join('，');
  const rule='**'+ranking.formula+'**。'+tierSummary+'。';
  const plan=top.map(r=>`- [${r.entry.time} 分钟 · ${r.title}](articles/${r.id}.md)　${r.lead}。`).join('\n');
  const blocks=new Map();
  for(const r of first){
    const path='articles/'+r.id+'.md';
    const original=stripRankBlock(read(path));
    if(!original.includes('\n## 值得花时间吗\n'))throw Error('没有找到正文位置 '+path);
    const content=[
      '<!-- rank:start -->',
      `> **性价比 · ${r.band}**　${defaultName}${ranking.place(r)}　·　${r.points} / 18 分　·　三项练习合计约 ${r.minutes} 分钟`,
      '>',
      `> **为什么这样排**　${r.reason}`,
      '>',
      `> **何时调整**　${r.when}`,
      '>',
      `> 通用办公榜假设${ranking.usage[r.freq]}。[查看这项技能的分数明细](../docs/ranking.md#rank-${r.id}) · [比较四个场景](../docs/ranking.md)`,
      '<!-- rank:end -->'
    ].join('\n');
    const updated=original.replace('\n## 值得花时间吗\n',()=>'\n'+content+'\n\n## 值得花时间吗\n');
    if(stripRankBlock(updated)!==original)throw Error('自动评级区域之外的正文发生了变化 '+r.id);
    blocks.set(path,updated);
  }
  const mapping=table(['因素','怎么判断','分值'],[
    ['使用频率',ranking.steps[0][1],ranking.usage.slice(1).map((v,i)=>v+'记 '+(i+1)).join('，')],
    ['单次影响',ranking.steps[1][1],ranking.impact.slice(1).map((v,i)=>(i+1)+' 分 '+v).join('，')],
    ['人工判断',ranking.steps[2][1],ranking.judgment.map((v,i)=>i+' 分 '+v).join('，')],
    ['练习用时','把该技能三个建议的首次成本相加。不会再加文末小练习的时间。','40 分钟内扣 0 分，41–60 分钟扣 1 分，超过 60 分钟扣 2 分'],
    ['额外门槛',ranking.steps[4][1],ranking.barrier.map((v,i)=>'扣 '+i+' 分 '+v).join('，')]
  ]);
  const matrix=table(['技能',...ratings.profiles.map(profileTitle)],first.map(r=>[`[${r.title}](#rank-${r.id})`,...lists.map(list=>{
    const item=list.find(v=>v.id===r.id);return `${n(item)} · ${item.band}（${item.points} 分）`;
  })]));
  const details=first.map(r=>{
    const record=articles.find(a=>a.id===r.id);
    const item=record.tips[r.pick-1];
    const ratingsByProfile=ratings.profiles.map((p,i)=>p.label+' '+ranking.usage[r.usage[i]]).join(' / ');
    const comparison=ranking.explain(r,first);
    return [`<a id="rank-${r.id}"></a>`,`### ${ranking.place(r)}　${link(r)}　·　${inventory(r)}`,
      r.reason,`**${defaultName}**　${ranking.equation(r)}。${comparison}`,
      `**频率假设**　${ratingsByProfile}`,
      `- **单次影响 ${r.impact} 分**　${r.impactWhy}\n- **人工判断 ${r.judgment} 分**　${r.judgmentWhy}\n- **用时扣 ${r.timeCost} 分**　${record.tips.map(t=>t.time).join(' + ')} = ${r.minutes} 分钟。\n- **门槛扣 ${r.barrier} 分**　${r.barrierWhy}`,
      `**换个频率**　${ranking.whatIf(r,first)}`,
      `**何时调整**　${r.when}`,
      `**建议先试第 ${r.pick} 条**　${item.title}，约 ${item.time} 分钟。该建议的依据为 ${item.grade}，详见${link(r)}。`
    ].join('\n\n');
  }).join('\n\n---\n\n');
  const example=first[0];
  const sample=articles.find(a=>a.id===example.id);
  const sql=first.find(r=>r.id==='sql');
  const queryOften=sql&&ranking.make(articles,ratings,'office',{sql:4}).find(r=>r.id==='sql');
  const decisions=ratings.comparisons.map(({pair:[a,b],title,lesson,profile})=>{
    const i=ratings.profiles.findIndex(p=>p.id===profile),list=lists[i];
    const left=list.find(x=>x.id===a),right=list.find(x=>x.id===b);
    return `### ${title}\n\n${lesson}\n\n**${profileTitle(ratings.profiles[i])}**　${link(left)} ${left.points} 分 · ${link(right)} ${right.points} 分。${ranking.explain(left,list,right.id)}`;
  }).join('\n\n');
  const markdown=`# 技能性价比排行榜

[返回首页](../README.md) · [查建议依据](sources.md) · [看学习深度](method.md) · [修改评分输入](../src/ratings.json)

## 先看你常做什么

按接下来一个月预计要做的任务排序。表中每格按名次、性价比、综合分排列。点技能名可查看同分取舍和建议先试的动作。

${ratings.profiles.map(p=>'- **'+p.label+'**　'+p.summary+p.takeaway).join('\n')}

${matrix}

## 为什么这样排

借鉴[高性价比人生指南的检索页](https://eternity4719.github.io/HowToLiveBetter/)将性价比和证据分开、按成本和收益分档的做法。分值、权重、使用频率、门槛和推荐顺序由本指南自行设定。频率是演示场景，未作职业使用调查。各场景只改变频率，其余条件保持相同，方便比较。

**${ranking.formula}**

${ranking.rationale}

${mapping}

${ranking.bands.map(b=>'**'+b.name+'**（'+b.range+' 分）'+b.hint).join('。')}。

${ranking.bandsWhy}

${ranking.tieRule}

### 用榜首算一遍

以“${example.title}”为例，通用办公假定${ranking.usage[example.freq]}，频率记 ${example.freq} 分。${example.impactWhy}因此单次影响记 ${example.impact} 分。${example.judgmentWhy}人工判断记 ${example.judgment} 分。三条建议合计 ${sample.tips.map(t=>t.time).join(' + ')} = ${example.minutes} 分钟，用时扣 ${example.timeCost} 分。${example.barrierWhy}门槛扣 ${example.barrier} 分。

**${ranking.equation(example)}**。${ranking.explain(example,first)}

### 如果工作内容变了

${sql?`你刚接手数据提取。原来大多看汇总表，按通用办公榜的估计，读或改 SQL 的频率是${ranking.usage[sql.freq]}，排在${ranking.place(sql)}。${ranking.whatIf(sql,first)}如果改成${ranking.usage[queryOften.freq]}，其他任务仍旧不变，SQL 将得到 ${queryOften.points} 分，排在${ranking.place(queryOften)}。切换整份数据分析榜则会同时改变查库、制图、写稿等多项频率。`:'可以只调整一项频率，也可以切换整个场景。'}

### 怎样避免被排名误导

- **先看同档，再看分差。** 相差一两分，一次任务变化就可能把顺序调换。没有固定的月度需求时，选择“暂时用不到”，暂缓该项。
- **频率按任务算。** 用 AI 起草后仍要亲自核对的邮件也算一次，来回修改同一封不重复计算。网页可以修改各项频率，结果保存在本机。
- **先保证必须完成的事。** 明天就要上台答辩，先练答问。高代价决策需要另行核实，不能因它排在后面就放弃复核。
- **比较初次投入。** 三项练习用时属于编辑估算，不代表掌握所需总时长。如果早已能完成，直接看下一项。工具费、等待和长期训练要单算。
- ${ranking.disclaimer}

## 两项之间怎么选

每个场景挑一对容易犹豫的技能。在网页的“看分项”里可以任选另一项有使用机会的技能作比较。

${decisions}

## 通用办公榜逐项解释

${details}`;
  return {blocks,markdown,home,profiles,summary,plan,rule,defaultWhy:ratings.profiles[0].takeaway,minutes:top.reduce((n,r)=>n+r.entry.time,0)};
}

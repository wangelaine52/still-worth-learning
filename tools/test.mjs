import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync,readFileSync} from 'node:fs';
import {resolve} from 'node:path';
import {runInNewContext} from 'node:vm';
import guide from '../src/guide.js';
import ranking from '../src/ranking.js';
import {ratings,makeEdition} from './ratings.mjs';
import {loadArticles,parseArticle,stripRankBlock,read,root,categories,sources,grades,validateSources} from './content.mjs';

const items=loadArticles();
test('三问全部 27 种组合都遵循公布的判断方法',()=>{
  const outcomes=[0,0,0];
  for(let frequency=0;frequency<3;frequency++)
    for(let impact=0;impact<3;impact++)
      for(let alone=0;alone<3;alone++){
        const {level,reasons}=guide.decide([frequency,impact,alone]);
        const expected=impact===2||alone===2 ? 2 : (frequency||impact||alone ? 1:0);
        assert.equal(level,expected);
        assert.ok(reasons.length>0);
        outcomes[level]++;
      }
  assert.deepEqual(outcomes,[1,11,15]);
});
test('不对缺题、越界选项或非整数选项给出建议',()=>{
  for(const invalid of [[],[0,2],new Array(3),[1,2,0,1],[2,'2',0],[-1,1,0],[0,1,2.5],null])
    assert.throws(()=>guide.decide(invalid));
});
test('目录覆盖全部类别及三个层次，每题有三个不同选项，正文不缺段',()=>{
  assert.deepEqual(new Set(items.map(a=>a.category)),new Set(categories));
  assert.deepEqual(new Set(items.map(a=>a.level)),new Set([0,1,2]));
  for(const a of items) {
    assert.equal(new Set(a.choices).size,3,a.id);
    assert.ok(a.choices[a.correct],a.id);
    for(const v of [a.summary,a.story,a.explanation,a.ai,a.skip,a.practice,...a.targets])
      assert.ok(v.trim().length>8,a.id);
    assert.ok(a.minutes>=1,a.id);
    const source=read('articles/'+a.id+'.md');
    assert.equal((source.match(/`/g)||[]).length%2,0,a.id);
  }
});
test('格式错误不会无声地漏掉内容',()=>{
  const original=read('articles/python.md');
  for(const changed of [
    original.replace('## 动手练习','## 另一段'),
    original.replace('**B**','**D**'),
    original.replace('编程与数据 · 能修改','无效分类 · 能修改'),
    original.replace('**独立做**','**能修改**'),
    original.replace('https://','http://')
  ]) assert.throws(()=>parseArticle('invalid',changed));
});
test('搜索兼容全角、大小写、空格、分类、建议层次、已收藏状态',()=>{
  const saved=new Set(['english','python']);
  const query=filters=>guide.filtered(items,filters,saved).map(a=>a.id);
  assert.deepEqual(query({query:' ＰＹＴＨＯＮ  　下单 '}),['python']);
  assert.deepEqual(query({query:'周五 英语'}),['english']);
  assert.deepEqual(query({query:'无匹配的一串生僻词'}),[]);
  assert.deepEqual(query({level:'1',marked:true}),['python']);
  assert.deepEqual(query({level:'0',category:'职场协作'}),['minutes']);
  assert.deepEqual(query({marked:true,query:'aI'}).sort(),['english','python']);
  assert.equal(query({}).length,items.length);
});
test('离线包包含文章原文、文献、图形和脚本，没有远程依赖',()=>{
  const html=read('index.html');
  const data=JSON.parse(html.match(/<script type="application\/json" id="content-data">(.+?)<\/script>/s)[1]);
  assert.deepEqual(data.articles,items);
  assert.deepEqual(data.sources,sources);
  assert.deepEqual(data.grades,grades);
  assert.deepEqual(data.ratings,ratings);
  const canonical='<link rel="canonical" href="https://wangelaine52.github.io/still-worth-learning/">';
  assert.ok(html.includes(canonical));
  assert.doesNotMatch(html.replace(canonical,''),/<script\s+src|<link[^>]+href="(?!data:)|<img[^>]+src="(?!data:)|@import|url\(https?:/i);
  assert.match(html,/src="data:image\/webp;base64,/);
  assert.doesNotMatch(html,/\{\{[A-Z]+\}\}/);
  const native=runInNewContext(read('src/icons.js')+';Object.keys(drawings)');
  for(const {id} of items) assert.ok(native.includes(id),'缺图标 '+id);
  new Function(html.match(/<script>\s*([\s\S]+?)<\/script>/)[1]);
});
const publicSite='https://wangelaine52.github.io/still-worth-learning/';
const makePoster=runInNewContext(read('src/board.js')+'\n'+read('src/poster.js')+'\nposterPlan');
test('导航和结果里的 Star 打开指定仓库，社交卡片使用同一张公开封面',()=>{
  const html=read('index.html');
  const repo='https://github.com/wangelaine52/still-worth-learning';
  const links=html.match(/<a [^>]*>/g).filter(tag=>tag.includes('href="'+repo+'"'));
  assert.equal(links.length,2);
  assert.ok(links.every(tag=>tag.includes('target="_blank" rel="noopener noreferrer"')));
  for(const attr of ['property="og:image"','name="twitter:image"']){
    assert.ok(html.includes('<meta '+attr+' content="'+publicSite+'assets/social.png">'));
  }
  assert.ok(html.includes('<meta property="og:url" content="'+publicSite+'">'));
  const cover=readFileSync(resolve(root,'assets/social.png'));
  assert.equal(cover.subarray(1,4).toString(),'PNG');
  assert.ok(cover.length<1_000_000);
  for(const [tag,offset,px] of [['width',16,1280],['height',20,640]]){
    assert.equal(cover.readUInt32BE(offset),px);
    assert.ok(html.includes('<meta property="og:image:'+tag+'" content="'+px+'">'));
  }
  const qr=JSON.parse(read('assets/site-qr.json'));
  assert.equal(qr.url,publicSite);
  assert.ok(html.includes('const siteQR='+JSON.stringify(qr.rows)+';'));
});
test('海报与四份预设及个人榜的前三名、起步时间一致，文案不泄露偏好',()=>{
  for(const profile of ratings.profiles){
    for(const change of [{},{sql:4},{writing:0,brief:0,stats:0},{notes:4,slides:3,python:4}]){
      const board=ranking.make(items,ratings,profile.id,change);
      const rows=board.filter(r=>r.rank>0&&r.rank<=3);
      const plan=makePoster(board,'我的榜单',publicSite);
      assert.deepEqual(Array.from(plan.picks,r=>r.id),rows.map(r=>r.id));
      assert.equal(plan.minutes,rows.reduce((sum,r)=>sum+r.entry.time,0));
      for(const [i,item] of rows.entries()){
        const pick=plan.picks[i];
        assert.deepEqual(Object.keys(pick).sort(),['id','lead','rank','shared','time','title']);
        assert.equal(pick.rank,item.rank);
        assert.equal(pick.time,item.entry.time);
        assert.ok(plan.text.includes(item.title)&&plan.text.includes(item.lead));
      }
      assert.deepEqual(plan.text.match(/https?:\/\/\S+/g),[publicSite]);
      assert.doesNotMatch(plan.text,/每月|使用频率|暂时用不到|file:\/\/|localStorage/);
    }
  }
});
test('海报处理无任务、仅一项、两项与并列第三名，不强行截断或补位',()=>{
  const none=Object.fromEntries(items.map(a=>[a.id,0]));
  const sample=changes=>makePoster(ranking.make(items,ratings,'office',{...none,...changes}),'我的榜单',publicSite);
  assert.equal(sample({}),null);
  assert.equal(sample({sql:4}).title,'我先练这一项');
  assert.equal(sample({sql:4}).minutes,15);
  assert.equal(sample({video:4,speaking:4}).title,'我先练这两项');
  const tied=sample({writing:4,brief:4,video:1,speaking:1});
  assert.deepEqual(Array.from(tied.picks,r=>r.rank),[1,2,3,3]);
  assert.equal(tied.text.match(/并列第 3 名/g).length,2);
  assert.equal(tied.minutes,55);
});
test('所有 Markdown 相对链接、图片和主页文章入口有效',()=>{
  const files=['README.md','CONTRIBUTING.md','docs/examples.md','docs/ideas.md','docs/sources.md','docs/artwork.md','docs/method.md','docs/ranking.md','docs/maintainer.md',
    ...items.map(a=>'articles/'+a.id+'.md')];
  for(const file of files){
    const text=read(file);
    for(const m of text.matchAll(/\]\(([^)]+)\)|<img src="([^"]+)"/g)){
      const ref=m[1]||m[2];
      if(/^(https:\/\/|#)/.test(ref))continue;
      const full=resolve(root,file,'..',ref.split('#')[0]);
      assert.ok(existsSync(full),file+' → '+ref);
    }
  }
  const home=read('README.md');
  for (const a of items) assert.ok(home.includes('](articles/'+a.id+'.md)'));
});

test('每条建议有独立投入、结果、停止条件、分级说明与可查证原文',()=>{
  const cited=new Set(),group=new Set();
  const sourceIndex=read('docs/sources.md'), ideas=read('docs/ideas.md');
  for(const a of items){
    assert.equal(a.tips.length,3);
    assert.ok(a.why.length>70 && a.example.text.length>90,a.title);
    assert.ok(a.example.refs.length);
    assert.deepEqual(a.refs,[...new Set([...a.example.refs,...a.tips.flatMap(t=>t.refs)])]);
    for(const t of a.tips){
      assert.ok(Number.isSafeInteger(t.time)&&t.time>0);
      for(const s of [t.cost,t.gain,t.limit,t.reason])assert.ok(s.length>14,t.title);
      assert.ok(Object.hasOwn(grades,t.grade));
      group.add(t.grade);
      assert.ok(t.refs.length>0,t.title);
      assert.ok(ideas.includes(t.title));
      for(const id of t.refs){
        assert.ok(Object.hasOwn(sources,id));
        assert.ok(ideas.includes(sources[id].url));
        cited.add(id);
      }
    }
    for(const id of a.refs)cited.add(id);
  }
  assert.deepEqual(group,new Set(Object.keys(grades)));
  assert.deepEqual(cited,new Set(Object.keys(sources)));
  assert.equal(new Set(Object.values(sources).map(r=>r.url)).size,cited.size);
  for(const [code,s] of Object.entries(sources)){
    for(const value of [code,s.title,s.locator,s.finding,s.limit,s.url])assert.ok(sourceIndex.includes(value),code);
  }
});
test('禁止无依据的意见、越级、未登记链接和重复编号',()=>{
  const original=read('articles/excel.md');
  for(const [needle,replacement] of [
    ['**成本**','**投入**'],['10 分钟 ·','0 分钟 ·'],['**收益**','**收入**'],
    ['**何时停手**','**可选**'],['依据 A','依据 D'],['[S06 ·','[S62 ·'],['### 02','### 01'],
    ['[S05 · SUMIF]','[S05 · 另一个名字]'],[sources.S05.url,'https://example.org/']
  ]){
    assert.ok(original.includes(needle),needle);
    assert.throws(()=>parseArticle('test',original.replace(needle,replacement)),needle);
  }
  for(const malformed of [{...sources.S01,limit:''},{...sources.S01,url:'http://example.org'},{...sources.S01,doi:'未知'}])
    assert.throws(()=>validateSources({S01:malformed}));
});
test('逐条筛选可以交叉使用时间、分级、类别、关键词和个人收藏',()=>{
  const filter=opts=>guide.selectTips(items,opts,new Set(['excel']));
  assert.equal(filter({}).length,items.length*3);
  assert.equal(filter({marked:true}).length,3);
  assert.equal(filter({query:'Ｓ０５',marked:true}).length,1);
  const one=filter({query:'ＥｘＣＥＬ',category:'编程与数据',time:10,grade:'A',marked:true});
  assert.equal(one.length,1);
  assert.equal(one[0].item.id,'excel');
  assert.equal(filter({grade:'C',time:10,marked:true}).length,0);
  for(const q of filter({time:15,grade:'B'}))assert.ok(q.tip.time<=15&&q.tip.grade==='B');
});
test('维护费、使用频率、核对时间、零投入和小数回本计算',()=>{
  const example={setup:40,before:12,after:4,runs:4,upkeep:8};
  const pay=opts=>guide.payoff({...example,...opts});
  assert.deepEqual(pay({}),{perUse:8,monthly:24,months:2,year:248});
  assert.deepEqual(pay({runs:1}),{perUse:8,monthly:0,months:null,year:-40});
  assert.deepEqual(pay({runs:2}),{perUse:8,monthly:8,months:5,year:56});
  assert.equal(pay({after:14}).months,null);
  assert.equal(pay({setup:0}).months,0);
  assert.equal(pay({before:0.3,after:0.2,upkeep:0,setup:0.8}).months,2);
  for(const bad of [{setup:-1},{before:NaN},{runs:0},{after:1.001},{upkeep:Infinity},{runs:0.5},{after:1000001}])
    assert.equal(pay(bad),null);
});
test('三张研究速读卡的来源在对应指南中，图表数值范围正确',()=>{
  const all=runInNewContext(read('src/features.js')+';highlights');
  assert.ok(all.length>=3);
  for(const h of all){
    const item=items.find(a=>a.id===h.id);
    assert.ok(item&&item.example.refs.includes(h.ref));
    assert.equal(h.groups.length,2);
    assert.ok(h.groups.every(([,v])=>Number.isFinite(v)&&v>=0&&v<=100));
  }
});
test('每项技能的工作样例可以直接提取，并有核对办法',()=>{
  const index=read('docs/examples.md');
  for(const a of items){
    assert.ok(a.kit.title.length>5&&a.kit.body.split('\n').length>=3&&a.kit.check.length>15,a.id);
    assert.ok(index.includes(a.kit.body),a.title);
    assert.ok(index.includes(a.kit.check),a.title);
    assert.throws(()=>parseArticle(a.id,read('articles/'+a.id+'.md').replace('**怎么核对**','**其他**')));
  }
  const example=id=>items.find(x=>x.id===id).kit.body;
  const sum=rows=>rows.filter(r=>r[1]==='已付').reduce((s,r)=>s+Number(r[2]),0);
  const orders=example('excel').split('\n').slice(1).map(row=>row.split('\t'));
  assert.equal(sum(orders),50);
  orders.push(['A04','已付','15']);assert.equal(sum(orders),65);
  orders.at(-1)[1]='已退';assert.equal(sum(orders),50);
  for(const row of example('modeling').split('\n').slice(1)){
    const [time,arrivals,served,active,total,waiting]=row.split('\t').map(Number);
    assert.equal(served,time*10);
    assert.equal(total,arrivals-served);
    assert.equal(waiting,total-active);
  }
});

test('所有技能均有四个场景的有效输入、取舍、三项因素的解释和起步动作',()=>{
  ranking.validate(items,ratings);
  assert.deepEqual(ratings.profiles.map(p=>p.id),['office','study','data','creator']);
  assert.deepEqual(Object.keys(ratings.skills).sort(),items.map(a=>a.id).sort());
  for(const key of ['lead','reason','when','impactWhy','judgmentWhy','barrierWhy']){
    const texts=Object.values(ratings.skills).map(s=>s[key]);
    assert.equal(new Set(texts).size,items.length,key+' 不可套用相同解释');
  }
  const fail=fn=>{const model=structuredClone(ratings);fn(model);assert.throws(()=>ranking.validate(items,model))};
  fail(m=>m.profiles.reverse());
  fail(m=>m.comparisons[0].profile='fake');
  fail(m=>m.comparisons[0].pair=['excel','excel']);
  fail(m=>m.comparisons[0].pair=['excel','fake']);
  fail(m=>m.comparisons.push({...m.comparisons[0],pair:[...m.comparisons[0].pair].reverse()}));
  fail(m=>m.profiles[1].id=m.profiles[2].id);
  fail(m=>delete m.skills.writing);
  fail(m=>m.skills.other=m.skills.writing);
  for(const [key,bad] of Object.entries({
    usage:[[2],[1,1,3,5],[1,null,2,3],[-1,0,3,4],[3,'2',1,1],new Array(4)],
    pick:[0,4,1.5],impact:[0,5,1.5],barrier:[-1,3],judgment:[-1,3],
    reason:[' '],when:[''],lead:[false],barrierWhy:[null],impactWhy:[null],judgmentWhy:['']
  }))for(const value of bad)fail(m=>m.skills.writing[key]=value);
  assert.throws(()=>ranking.make(items,ratings,'fake'));
  assert.throws(()=>ranking.make(items,ratings,'office',{writing:'3'}));
});

test('依据公开权重独立验算全部有效取值和时间边界，分档贯穿 0 到 18 分',()=>{
  for(let freq=0;freq<=4;freq++)for(let impact=1;impact<=4;impact++)
    for(let judgment=0;judgment<=2;judgment++)for(let barrier=0;barrier<=2;barrier++)
      for(const [minutes,deduct] of [[1,0],[40,0],[41,1],[60,1],[61,2],[120,2]]){
        const expected=freq?2*(freq+impact)+judgment-deduct-barrier:0;
        const score=ranking.score({freq,impact,judgment,barrier,minutes});
        assert.equal(score,expected);
        assert.ok(score>=0&&score<=18);
        if(score>=15)assert.ok(freq>=3&&impact>=3);
        assert.equal(ranking.tier(score).name,expected<10?'一般':expected<15?'高':'极高');
      }
  for(const bad of [NaN,19,-1,null,8.5])assert.throws(()=>ranking.tier(bad));
  for(const minutes of [NaN,0,-1,null,8.5])assert.throws(()=>ranking.score({...ratings.skills.writing,freq:4,minutes}));
});

test('四个场景复用相同影响、门槛和文章成本，变更证据标签不影响次序',()=>{
  const expected={
    office:['writing','brief','stats'],study:['search','papers','notes'],
    data:['stats','sql','charts'],creator:['writing','search','video']
  };
  const copy=structuredClone(items);
  for(const a of copy)for(const t of a.tips)t.grade='C';
  for(const [i,profile] of ratings.profiles.entries()){
    const list=ranking.make(items,ratings,profile.id);
    assert.deepEqual(list.slice(0,3).map(r=>r.id),expected[profile.id]);
    assert.deepEqual(list.map(r=>r.id),ranking.make(copy,ratings,profile.id).map(r=>r.id));
    for(const [index,r] of list.entries()){
      const a=items.find(x=>x.id===r.id);
      const s=ratings.skills[a.id];
      const minutes=a.tips.reduce((n,t)=>n+t.time,0);
      assert.equal(r.freq,s.usage[i]);
      assert.equal(r.minutes,minutes);
      assert.equal(r.entry,a.tips[s.pick-1]);
      assert.equal(r.points,ranking.score({...s,minutes,freq:s.usage[i]}));
      assert.ok(r.rank>0&&r.rank<=index+1&&r.points<=(list[index-1]?.points??18));
      assert.equal(ranking.factors(r).length,5);
      for(const line of [ranking.explain(r,list),ranking.equation(r),ranking.whatIf(r,list)])assert.doesNotMatch(line,/undefined|NaN/);
    }
  }
});

test('同分依次比较频率、影响、合计用时、推荐动作用时，相同则并列且保留下一个实际名次',()=>{
  const office=ranking.make(items,ratings);
  const order=(high,low,why)=>{
    const a=office.find(r=>r.id===high),b=office.find(r=>r.id===low);
    assert.equal(a.points,b.points,high+' vs '+low);
    assert.ok(a.rank<b.rank);
    assert.match(ranking.explain(a,[a,b]),why);
  };
  order('excel','search',/每月/);
  order('python','cutout',/单次影响/);
  order('sql','papers',/分钟/);
  order('charts','slides',/起步动作/);
  const pairs=office.filter(r=>['video','speaking'].includes(r.id));
  assert.ok(pairs.every(r=>r.shared&&r.rank===15&&ranking.explain(r,office).includes('并列')));
  assert.equal(office.find(r=>r.id==='python').rank,17);
  assert.ok(office[0].points===17&&office[1].points===16&&office[2].points===15);
  assert.match(ranking.explain(office[0],office),/旧邮件.+使用者/);
});

test('逐项改变频率后，分数不下降，名次不后退，换个频率的预览和真正重排一致',()=>{
  for(const {id} of ratings.profiles)for(const item of items){
    let lastScore=-1,lastRank=Infinity;
    for(let freq=0;freq<=4;freq++){
      const cur=ranking.make(items,ratings,id,{[item.id]:freq});
      const r=cur.find(x=>x.id===item.id);
      assert.ok(lastScore<=r.points&&(r.rank??Infinity)<=lastRank);
      lastScore=r.points;lastRank=r.rank??Infinity;
      if(!freq){assert.equal(r.points,0);assert.equal(r.rank,null);assert.equal(r.shared,false)}
      const alt=ranking.alternative(r,cur);
      assert.notEqual(alt.freq,freq);
      const recalculated=ranking.make(items,ratings,id,{[item.id]:alt.freq}).find(x=>x.id===item.id);
      assert.deepEqual(alt,recalculated);
    }
  }
  const none=Object.fromEntries(items.map(a=>[a.id,0]));
  assert.ok(ranking.make(items,ratings,'office',none).every(r=>r.rank===null));
  const only=ranking.make(items,ratings,'office',{...none,sql:2});
  assert.equal(only[0].rank,1);
  assert.match(ranking.explain(only[0],only),/只有这项/);
  assert.equal(only[1].rank,null);
});

test('README、逐项分解、文章评级和网页共用相同名次与用时，自动插入段可无损移除',()=>{
  const edition=makeEdition(items),doc=read('docs/ranking.md'),home=read('README.md');
  for(const key of ['rule','profiles','plan','home','summary','defaultWhy'])assert.ok(home.includes(edition[key]),key);
  assert.equal(edition.minutes,35);
  assert.equal(doc.trim(),edition.markdown.trim());
  assert.ok(doc.includes(ranking.disclaimer)&&doc.includes(ranking.tieRule)&&doc.includes(ranking.bandsWhy));
  for(const c of ratings.comparisons)assert.ok(doc.includes(c.title)&&doc.includes(c.lesson));
  for(const r of ranking.make(items,ratings)){
    const name='articles/'+r.id+'.md',source=read(name);
    assert.equal(edition.blocks.get(name),source);
    assert.equal((source.match(/<!-- rank:start -->/g)||[]).length,1);
    assert.equal(doc.split('<a id="rank-'+r.id+'"></a>').length,2);
    for(const part of [r.reason,r.when,ranking.place(r),'ranking.md#rank-'+r.id])assert.ok(source.includes(part),part);
    assert.ok(home.includes('docs/ranking.md#rank-'+r.id));
    assert.ok(doc.includes(ranking.equation(r)));
    assert.deepEqual(parseArticle(r.id,source),parseArticle(r.id,stripRankBlock(source)));
    assert.throws(()=>stripRankBlock(source.replace('<!-- rank:end -->','')));
    assert.throws(()=>stripRankBlock(source+source));
    assert.throws(()=>stripRankBlock(source.replace('<!-- rank:end -->','\n## 我的正文\n<!-- rank:end -->')));
  }
});

test('任意两项对比按当前场景解释分差，反向选择结果一致，不比较自己或未上榜技能',()=>{
  for(const {id} of ratings.profiles){
    const all=ranking.make(items,ratings,id);
    for(const a of all)for(const b of all){
      const match=ranking.partner(a,all,b.id);
      if(a.id===b.id){assert.notEqual(match.id,a.id);continue}
      assert.equal(match.id,b.id);
      const line=ranking.explain(a,all,b.id);
      assert.equal(line,ranking.explain(b,all,a.id));
      assert.ok(line.includes(a.title)&&line.includes(b.title));
      const gap=Math.abs(a.points-b.points);
      assert.ok(line.includes(gap?'高 '+gap+' 分':'同为 '+a.points+' 分'),line);
      const terms=[...line.matchAll(/（(多|少) (\d+) 分）/g)];
      if(terms.length)assert.equal(terms.reduce((n,m)=>n+(m[1]==='多'?1:-1)*Number(m[2]),0),gap,line);
    }
  }
  const custom=ranking.make(items,ratings,'office',{writing:0});
  assert.notEqual(ranking.partner(custom[0],custom,'writing').id,'writing');
  assert.equal(ranking.partner(custom.at(-1),custom),undefined);
});

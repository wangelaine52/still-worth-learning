import {readFileSync,writeFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import {ratings,makeEdition} from './ratings.mjs';
import guide from '../src/guide.js';
import {read,root,categories,loadArticles,sources,grades} from './content.mjs';
const check=process.argv.includes('--check');
const output=(name,value)=>{
  const path=resolve(root,name);
  const data=value.trim()+'\n';
  if(existsSync(path)&&read(name)===data)return;
  if(check) throw new Error(name+' 与源文件不一致，请先运行 node tools/build.mjs');
  writeFileSync(path,data);
  console.log('写入 '+name);
};
const articles=loadArticles(),tips=articles.flatMap(a=>a.tips);
const edition=makeEdition(articles);
const numRefs=Object.keys(sources).length;
const link=(a,prefix='')=>'['+a.title+']('+prefix+'articles/'+a.id+'.md)';
const tableText=t=>t.replaceAll('|','\\|').replaceAll('\n',' ');
const catalogue=categories.map(cat=>{
  const rows=articles.filter(a=>a.category===cat).map(a=>{
    const first=a.tips[0];
    return `| ${link(a)} | ${tableText(first.title)} | ${first.time} 分钟 | ${first.grade} · ${grades[first.grade]} | ${guide.levels[a.level]} |`;
  });
  return `### ${cat}\n\n| 技能 | 先试一件事 | 首次估时 | 这条建议的依据 | 本例深度 |\n| --- | --- | ---: | --- | --- |\n`+rows.join('\n');
}).join('\n\n');
const refURL=(s,id)=>`[${id} · ${s.label}](${s.url})`;
const recommendations=categories.map(cat=>{
  const rows=articles.filter(a=>a.category===cat).flatMap(a=>a.tips.map((t,i)=>
    `| ${link(a,'../')} · ${i+1} | ${tableText(t.title)} | ${t.time} 分钟 | ${tableText(t.gain)} | ${t.grade} · ${t.refs.map(id=>refURL(sources[id],id)).join('、')} |`));
  return `## ${cat}\n\n| 篇目与序号 | 建议 | 首次估时 | 可以核对的结果 | 依据与原文 |\n| --- | --- | ---: | --- | --- |\n`+rows.join('\n');
}).join('\n\n');
function kitMarkdown(a){
  const k=a.kit;
  return ['## '+a.title+' · '+k.title,k.intro,'```'+k.language+'\n'+k.body+'\n```',
    '**怎么核对**　'+k.check,'完整分析与依据见 '+link(a,'../')+'。'].join('\n\n');
}
const citations=Object.entries(sources).map(([id,s])=>{
  const related=articles.filter(a=>a.refs.includes(id)).map(a=>link(a,'../')).join('、');
  if(!related)throw new Error(id+' 尚未被任何文章引用');
  const doi=s.doi?` · [DOI ${s.doi}](https://doi.org/${s.doi})`:'';
  const extra=s.companion?` · [作者说明](${s.companion})`:'';
  return [`## ${id}　${s.label}`,`**${s.type}**　${s.who}`,`[${s.title}](${s.url})${doi}${extra}`,
    `**原文位置**　${s.locator}`,`**支持的范围**　${s.finding}`,`**局限**　${s.limit}`,
    `用在 ${related}`].join('\n\n');
}).join('\n\n');
const jsonForPage=val=>JSON.stringify(val).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026');
const cover=readFileSync(resolve(root,'assets/cover.webp')).toString('base64');
const qr=JSON.parse(read('assets/site-qr.json'));
const site='https://wangelaine52.github.io/still-worth-learning/';
const repo='https://github.com/wangelaine52/still-worth-learning';
if(qr.url!==site||qr.rows.length!==37||!qr.rows.every(row=>/^[01]{37}$/.test(row)))
  throw new Error('网页地址与海报二维码不匹配，请更新 assets/site-qr.json');
const values={
  SITE:site,REPO:repo,VERSION:JSON.parse(read('package.json')).version.replace(/\.0$/,''),
  QR:jsonForPage(qr.rows),
  COVER:'data:image/webp;base64,'+cover,
  ICON:'data:image/svg+xml;base64,'+Buffer.from(read('assets/mark.svg')).toString('base64'),
  LOGO:read('assets/mark.svg').trim(),TOTAL:String(articles.length),NTIPS:String(tips.length),NREFS:String(numRefs),
  STYLE:['style','board','poster'].map(name=>read('src/'+name+'.css')).join('\n'),GUIDE:read('src/guide.js')+'\n'+read('src/ranking.js'),ICONS:read('src/icons.js'),
  FEATURES:read('src/features.js'),
  APP:['directory','reader','board','poster','app'].map(name=>read('src/'+name+'.js')).join('\n'),
  DATA:jsonForPage({articles,sources,grades,categories,ratings}),BOARD:edition.home,RANKRULE:edition.rule,DEFAULTWHY:edition.defaultWhy,PROFILES:edition.profiles,TOPTHREE:edition.summary,PLAN:edition.plan,PLANMIN:String(edition.minutes),CATALOGUE:catalogue,SOURCES:citations
};
const render=file=>read(file).replace(/\{\{([A-Z]+)\}\}/g,(_,key)=>{
  if(!Object.hasOwn(values,key))throw new Error('未知模板变量 '+key);
  return values[key];
});
for(const [path,text] of edition.blocks)output(path,text);
output('docs/ranking.md',edition.markdown);
output('index.html',render('src/index.template.html'));
output('README.md',render('src/readme.template.md'));
output('docs/method.md',render('src/method.template.md'));
output('docs/examples.md','# 可以复制的 '+articles.length+' 份工作样例\n\n[首页](../README.md) · [逐条建议](ideas.md) · [来源索引](sources.md)\n\n所有示例数据均为虚构。代码块右上角可以复制。表格样例按制表符分列。替换成自己的资料时请先脱敏，并检查计算规则是否仍然适用。\n\n'+articles.map(kitMarkdown).join('\n\n'));
output('docs/ideas.md',`# ${tips.length} 条建议逐条查

[返回目录](../README.md) · [估时与分级](method.md) · [来源及局限](sources.md)

表中每行都可以单独试。时间按第一次练习估算。点击技能名，按序号找到成本细目、不宜继续投入的情形和依据。A 表示有直接依据，B 需要从相近条件推断，C 属于经验判断。

${recommendations}`);
output('docs/sources.md',`# 原始来源与局限

[返回目录](../README.md) · [逐条核对建议](ideas.md) · [分级方法](method.md)

共 ${numRefs} 份资料。用文章中的 S 编号检索。每份资料只计一次，作者另写的实验说明、同一论文的公开稿与 DOI 不重复计数。部分论文只使用公开摘要。目录按引用编号排列，不按证据强弱排序。

${citations}`);
console.log(`${articles.length} 项评级，${ratings.profiles.length} 个场景，${articles.length} 篇文章，${tips.length} 条建议，${numRefs} 份来源。${check?'文件已同步。':'已生成离线网页和 Markdown 文件。'}`);

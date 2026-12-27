import {readFileSync, readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import guide from '../src/guide.js';
export const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
export const read=path=>readFileSync(resolve(root,path),'utf8').replace(/\r\n?/g,'\n');
export const categories=['编程与数据','语言与表达','学习与研究','设计与创作','职场协作'];
export const sources=JSON.parse(read('src/sources.json'));
export const grades={A:'直接依据',B:'间接依据',C:'经验判断'};
export const estimateNotice='分钟数是第一次尝试的编辑估算。A 有直接依据，B 需跨场景推断，C 属于经验判断。';
export function validateSources(list){
  for(const [code,ref] of Object.entries(list)){
    const fail=msg=>{throw new Error('src/sources.json · '+code+' · '+msg)};
    if(!/^S\d{2,}$/.test(code)) fail('编号格式错误');
    for(const k of ['type','title','label','who','locator','finding','limit','url'])
      if(typeof ref[k]!=='string'||!ref[k].trim()) fail('缺少 '+k);
    for(const url of [ref.url,ref.companion].filter(Boolean))
      if(new URL(url).protocol!=='https:'||/\s/.test(url)) fail('只接受 HTTPS 链接');
    if(ref.doi&&!/^10\.\d{4,9}\/[a-z0-9./_-]+$/i.test(ref.doi)) fail('DOI 格式错误');
  }
}
validateSources(sources);
function parseRefs(text,fail){
  const ids=text.split(' · [').map((value,i)=>{
    const match=(i?'['+value:value).match(/^\[(S\d{2,}) · (.+?)\]\((https:\/\/[^\s]+)\)$/);
    if(!match||!Object.hasOwn(sources,match[1])) fail('来源缺失或编号有误 '+value);
    const [,code,label,url]=match;
    if(sources[code].label!==label||sources[code].url!==url)
      fail(code+' 的简称或地址与来源库不符');
    return code;
  });
  if(new Set(ids).size!==ids.length) fail('一处重复引用了同一条来源');
  return ids;
}
function parseRecommendation(block,i,fail){
  const match=block.trim().match(/^0([123])　([^\n]+)\n\n- \*\*成本\*\*　([1-9]\d*) 分钟 · ([^\n]+)\n- \*\*收益\*\*　([^\n]+)\n- \*\*何时停手\*\*　([^\n]+)\n- \*\*依据 ([ABC])\*\*　([^\n]+?) (\[S\d{2,} · [^\n]+)$/);
  if(!match||Number(match[1])!==i+1) fail('请检查建议 '+(i+1)+' 的顺序、成本、收益、何时停手、依据及原始链接');
  const [,,title,time,cost,gain,limit,grade,reason,links]=match;
  return {title,time:Number(time),cost,gain,limit,grade,reason,refs:parseRefs(links,fail)};
}
// Only the explicitly delimited, generated paragraph is replaced at build time.
const rankBlock=/\n<!-- rank:start -->\n[^]*?\n<!-- rank:end -->\n/g;
export function stripRankBlock(source){
  const start=(source.match(/<!-- rank:start -->/g)||[]).length;
  const end=(source.match(/<!-- rank:end -->/g)||[]).length;
  const block=source.match(rankBlock);
  if(start!==end||start>1||(start&&!block)||block?.some(b=>b.includes('\n## ')))throw Error('评级段标记损坏，请核对 rank:start 与 rank:end');
  return source.replace(rankBlock,'');
}
export function parseArticle(id,source){
  source=stripRankBlock(source);
  const fail=msg=>{throw new Error(`articles/${id}.md · ${msg}`)};
  if(!/^[a-z][a-z0-9-]*$/.test(id)) fail('文件名使用小写字母、数字和连接号');
  const [intro,...rest]=source.trim().split(/^## /m);
  const parts=intro.trim().split(/\n\n+/);
  const title=parts[0]?.match(/^# ([^\n]+)$/)?.[1];
  const meta=parts[1]?.match(/^> (.+?) · (.+?) · 小练习 ([1-9]\d*) 分钟$/);
  const summary=parts[2];
  if(!title || !meta || !summary || parts.length!==3) fail('请核对标题、分类、深度、分钟数和引言');
  const category=meta[1],level=guide.levels.indexOf(meta[2]),minutes=Number(meta[3]);
  if(level<0 || !categories.includes(category)) fail('无效的分类或深度');
  const sections={};
  for (const block of rest){
    const index=block.indexOf('\n');
    const name=block.slice(0,index).trim();
    if(Object.hasOwn(sections,name)) fail(`重复小节 ${name}`);
    sections[name]=block.slice(index+1).split('<!--')[0].trim();
  }
  const required=['值得花时间吗','拆开看','三条建议','拿去试试','换个情境试试','练到哪一步','可以交给 AI','可以先跳过','你来验收','动手练习'];
  for(const name of required) if(!sections[name]) fail(`缺少「${name}」`);
  for(const name of Object.keys(sections))
    if(!required.includes(name)) fail(`未识别的小节 ${name}`);
  const targets=sections['练到哪一步'].split('\n').map((line,i)=>{
    const m=line.match(/^- \*\*(.+?)\*\*\s+(.+)$/);
    if(!m || m[1]!==guide.levels[i]) fail('请按顺序填写三个层次');
    return m[2];
  });
  if(targets.length!==3) fail('需要三个可检查的目标');
  const [question,list,detail,answer,end,...extra]=sections['你来验收'].split(/\n\n+/);
  const choices=(list||'').split('\n').map((s,i)=>{
    if(!s.startsWith('- '+ 'ABC'[i]+'. ')) fail('请填写 A、B、C 三个选项');
    return s.slice(5);
  });
  const result=answer?.match(/^\*\*([ABC])\*\*\s+(.+)$/);
  if(!question || choices.length!==3 || choices.some(s=>!s) || !result ||
     !detail?.startsWith('<details>\n<summary>') || end!=='</details>' || extra.length)
    fail('验收题格式错误，见投稿指南');
  const [note,...blocks]=sections['三条建议'].split(/^### /m);
  if(blocks.length!==3 || !note.startsWith('> '+estimateNotice)) fail('需要三条建议和估算说明');
  const tips=blocks.map((s,i)=>parseRecommendation(s,i,fail));
  if(new Set(tips.map(t=>t.title)).size!==tips.length) fail('建议标题重复');
  const storyDetail=sections['拆开看'].match(/^\*\*([^\n]+)\*\*\n\n([\s\S]+)\n\n相关依据　([^\n]+)$/);
  if(!storyDetail) fail('案例需要标题、正文和相关依据');
  const example={title:storyDetail[1],text:storyDetail[2],refs:parseRefs(storyDetail[3],fail)};
  const refs=[...new Set([...example.refs,...tips.flatMap(t=>t.refs)])];
  const sample=sections['拿去试试'].match(/^\*\*([^\n]+)\*\*\n\n([^\n]+)\n\n```(python|sql|text)\n([\s\S]+?)\n```\n\n\*\*怎么核对\*\*　([^\n]+)$/);
  if(!sample)fail('工作样例需含名称、用法、代码块及核对方法');
  const kit={title:sample[1],intro:sample[2],language:sample[3],body:sample[4],check:sample[5]};
  const keywords=source.match(/<!-- 关键词 (.+?) -->/)?.[1]||'';
  return {id,title,category,level,minutes,summary,keywords,why:sections['值得花时间吗'],tips,example,kit,refs,story:sections['换个情境试试'],
    targets,ai:sections['可以交给 AI'],skip:sections['可以先跳过'],question,choices,correct:'ABC'.indexOf(result[1]),
    explanation:result[2],practice:sections['动手练习']};
}
export function loadArticles(){
  const ids=JSON.parse(read('src/order.json'));
  const paths=readdirSync(resolve(root,'articles')).filter(n=>n.endsWith('.md')).sort();
  if (JSON.stringify(ids.map(id=>id+'.md').sort())!==JSON.stringify(paths))
    throw new Error('请让 src/order.json 中的文件名和 articles/ 中的 Markdown 文件一一对应。');
  const entries=ids.map(id=>parseArticle(id,read('articles/'+id+'.md')));
  if(new Set(entries.map(x=>x.title)).size!==entries.length) throw new Error('存在同名条目');
  return entries;
}

// The same rules run in the browser and in the Node tests.
const guide = (() => {
  const levels = ['会检查','能修改','独立做'];
  const meanings = [
    '能找出明显错误，用样本或原始材料核实结果。',
    '能读懂关键步骤，换条件、改细节，再验一次。',
    '能独立做出基础版本，解释取舍，也能应对例外。'
  ];
  const questions = [
    {prompt:'你多久会用到这项技能？',options:[
      ['偶尔一次','眼下有件具体的事要做。'],
      ['反复会用','每隔一段时间就会遇到类似任务。'],
      ['几乎天天用','它已经成了日常工作或学习的一部分。']
    ]},
    {prompt:'如果结果出了错，会怎样？',options:[
      ['很容易发现，也好重来','核对一下就能发现，改起来也快。'],
      ['可能漏掉，返工也麻烦','有些错误藏在细节里，会影响后续工作。'],
      ['后果很难挽回','结果关系到别人，出错代价很高。']
    ]},
    {prompt:'临时用不了 AI，你需要做到哪一步？',options:[
      ['可以等一等','等工具恢复，或请别人帮忙。'],
      ['得自己改好现有版本','手头有底稿，我要能接手修改。'],
      ['得自己从头完成','需要现场应对，或掌握这门本领本身就是目标。']
    ]}
  ];
  function decide(answers) {
    if (!Array.isArray(answers) || answers.length !== 3 ||
        !Array.from(answers).every(n=>Number.isInteger(n) && n>=0 && n<=2)) {
      throw new Error('需要三道题的有效选择');
    }
    const [use,impact,alone] = answers;
    const level = Math.max(use ? 1 : 0, impact, alone);
    const reasons = [];
    if (impact===2) reasons.push('出错的代价很高，值得掌握完整过程，重要结果还应找合适的人独立复核。');
    if (alone===2) reasons.push('你需要在没有工具时从头完成任务，练习里要留一次独立交付。');
    if (level===1) {
      if (alone===1) reasons.push('离开 AI 后你还要接手修改，读懂关键步骤会很有用。');
      if (impact===1) reasons.push('错误有时藏在过程里，改动一处再核对，可以看出结果哪里不对。');
      if (use>0) reasons.push('你会重复用到它，学会调整旧方案，下次就能接着用。');
    }
    if (level===0) reasons.push('你只是偶尔用，出错容易修正，也能等工具恢复。先学会确认结果合不合要求。');
    return {level,reasons};
  }
  function matches(item, query) {
    const normalize = s=>s.normalize('NFKC').toLowerCase();
    const haystack = normalize([item.title,item.category,item.keywords,item.summary,item.story,item.why,item.kit.title,item.kit.intro,item.kit.body,item.kit.check,item.example.title,item.example.text,...item.tips.map(t=>[t.title,t.gain,t.limit,t.reason,t.cost].join(' ')),item.ai,item.skip,item.question,item.practice,...item.targets].join(' '));
    return normalize(query).trim().split(/\s+/).every(term=>haystack.includes(term));
  }
  function filtered(all, {query='', category='', level='', marked=false}, saved) {
    return all.filter(item=>(!marked || saved.has(item.id)) &&
      (!category || category===item.category) &&
      (level==='' || Number(level)===item.level) && matches(item,query));
  }
  // The calculator compares time only. Money and quality remain separate.
  function payoff({setup,before,after,runs,upkeep}){
    const values=[setup,before,after,runs,upkeep];
    if(!values.every(v=>Number.isFinite(v)&&v>=0&&v<=1e6)||
       !Number.isInteger(runs)||runs===0||
       !values.every(v=>Math.abs(v*100-Math.round(v*100))<1e-7)) return null;
    const unit=Math.round(before*100)-Math.round(after*100);
    const net=unit*runs-Math.round(upkeep*100);
    const months=net<=0?null:Math.ceil(Math.round(setup*100)/net);
    return {perUse:unit/100,monthly:net/100,months,year:(net*12-Math.round(setup*100))/100};
  }
  function selectTips(items,{query='',grade='',time='',category='',level='',marked=false},saved){
    const keywords=query.normalize('NFKC').toLowerCase().trim().split(/\s+/);
    return filtered(items,{category,level,marked},saved).flatMap(item=>
      item.tips.map((tip,index)=>({item,tip,index})).filter(({tip})=>{
        const haystack=[item.title,item.keywords,item.category,tip.title,tip.gain,tip.limit,tip.reason,tip.cost,...tip.refs].join(' ').normalize('NFKC').toLowerCase();
        return (!grade||tip.grade===grade)&&(!time||tip.time<=Number(time))&&keywords.every(word=>haystack.includes(word));
      }));
  }
  return {levels,meanings,questions,decide,filtered,payoff,selectTips};
})();
if (typeof module!=='undefined' && module.exports) module.exports=guide;

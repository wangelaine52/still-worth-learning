// One snapshot drives the preview, PNG, native share sheet and plain text.
// Never copy stored preferences, attempts, bookmarks or an arbitrary location URL.
function posterPlan(rows,label,site) {
  const picks=priorityPicks(rows).map(r=>({
    id:r.id,rank:r.rank,shared:r.shared,title:r.title,lead:r.lead,time:r.entry.time
  }));
  if(!picks.length)return null;
  const minutes=picks.reduce((sum,r)=>sum+r.time,0);
  const title='我先练这'+(['','一','两','三','四','五','六'][picks.length]||picks.length)+'项';
  const text=['下个月，'+title+'｜'+label,
    ...picks.map(r=>(r.shared?'并列':'')+'第 '+r.rank+' 名　'+r.title+' · '+r.time+' 分钟，'+r.lead),
    '第一轮练习共约 '+minutes+' 分钟。你最想先练什么？',
    '《AI 时代，什么还值得学？》 '+site].join('\n');
  return {picks,minutes,title,label,text,site};
}

function posterImage(src) {
  return new Promise(resolve=>{
    const image=new Image();
    image.onload=()=>resolve(image);
    image.onerror=()=>resolve(null); // Missing illustrations must not prevent saving the plan.
    image.src=src;
  });
}
function posterSVG(svg,size){
  const standalone=svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="'+size+'" height="'+size+'" ');
  return posterImage('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(standalone));
}
function posterAssets(plan){
  return Promise.all([
    posterImage($('#artwork').content.querySelector('img').src),
    posterImage($('link[rel=icon]').href),
    ...plan.picks.map(item=>posterSVG(art(item.id),240))
  ]);
}
function drawSiteCode(ctx,x,y){
  const unit=4,margin=4,size=(siteQR.length+2*margin)*unit;
  ctx.fillStyle='#ffffff';
  ctx.fillRect(x,y,size,size);
  ctx.fillStyle='#08142d';
  siteQR.forEach((row,i)=>{
    for(let j=0;j<row.length;j++)if(row[j]==='1')
      ctx.fillRect(x+(j+margin)*unit,y+(i+margin)*unit,unit,unit);
  });
}

// All coordinates are output pixels. Keep QR modules square with a four-module margin.
function paintPoster(plan,images,dark,showQR){
  const canvas=document.createElement('canvas');
  canvas.width=1080;canvas.height=1440;
  const ctx=canvas.getContext('2d',{alpha:false});
  if(!ctx)throw Error('Canvas unavailable');
  const [cover,logo,...icons]=images;
  const ink=dark?'#fcfcff':'#122346',paper=dark?'#102858':'#fdfbf2';
  const accent=dark?'#ffdb63':'#214fd2',soft=dark?'#c4d8ff':'#465875';
  const rule=dark?'#496491':'#bcc6da',highlight=dark?'#2552aa':'#ffdc59';
  const face='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC","Noto Sans SC",sans-serif';
  const text=(s,x,y,size,weight=600,color=ink,align='left',width=930,font=face)=>{
    ctx.font=weight+' '+size+'px '+font;
    const actual=ctx.measureText(s).width;
    if(actual>width)ctx.font=weight+' '+Math.floor(size*width/actual)+'px '+font;
    ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=color;ctx.fillText(s,x,y);
  };
  const box=(x,y,w,h,fill)=>{ctx.fillStyle=fill;ctx.fillRect(x,y,w,h);};
  const ruleAt=y=>box(72,y,936,2,rule);
  const illustration=(img,x,y,w,h)=>{
    if(!img)return;
    const scale=Math.min(w/img.naturalWidth,h/img.naturalHeight);
    const iw=img.naturalWidth*scale,ih=img.naturalHeight*scale;
    ctx.drawImage(img,x+(w-iw)/2,y+(h-ih)/2,iw,ih);
  };
  ctx.imageSmoothingQuality='high';
  box(0,0,1080,1440,paper);
  if(dark) {
    for(let x=586;x<1020;x+=26)for(let y=172;y<479;y+=26)box(x,y,3,3,'#32548d');
    box(71,56,65,65,'#fff');
  }
  illustration(logo,76,61,55,55);
  text('AI 时代，什么还值得学？',154,89,39,700);
  text(plan.label,1008,89,34,700,accent,'right',290);
  box(72,142,936,3,ink);

  const n=plan.picks.length;
  const offset=n===1?82:n===2?34:0;
  const headingY=235+offset*.45;
  box(73,headingY+13,228,26,highlight);
  text('下个月，',71,headingY,78,800,ink);
  text(plan.title,71,headingY+99,78,800,accent,'left',534);
  text('第一轮练习共约 '+plan.minutes+' 分钟',75,headingY+193,36,600,soft);
  illustration(cover,597,172+offset*.45,417,296);

  const top=508+offset,bottom=1176;
  const rowHeight=(bottom-top)/n;
  const compact=n>3;
  const scale=Math.min(1,rowHeight/159);
  plan.picks.forEach((item,i)=>{
    const y=top+i*rowHeight;
    const centre=y+rowHeight/2;
    ruleAt(Math.round(y));
    const dy=compact?34:44;
    const rankColor=item.rank===1?accent:soft;
    const artSize=(n===1?196:n===2?142:compact?98:112)*scale;
    const nameSize=n===1?72:n===2?63:compact?49:57;
    if(n===1){
      illustration(icons[i],442,y+37,artSize,artSize);
      text(item.title,540,y+315,77,800,accent,'center',920);
      text(item.lead,540,y+416,45,600,ink,'center',910);
      text('先试 '+item.time+' 分钟',540,y+508,38,700,soft,'center');
      return;
    }
    text(String(item.rank).padStart(2,'0'),72,centre-(item.shared?18:0),65*scale,800,rankColor,'left',94,'Arial,sans-serif');
    if(item.shared)text('并列',112,centre+37,25,650,rankColor,'center');
    text(item.title,204,centre-dy*scale,nameSize*scale,750,ink,'left',480);
    text(item.time+' 分钟',825,centre-dy*scale,33*scale,650,accent,'right',145);
    text(item.lead,206,centre+dy*scale,36*scale,500,soft,'left',632);
    illustration(icons[i],1008-artSize,centre-artSize/2,artSize,artSize);
  });
  box(72,bottom,936,3,ink);
  if(showQR){
    drawSiteCode(ctx,828,1215);
    text('换成你，会先练什么？',72,1251,46,750);
    text('扫码打开指南，按自己的情况排一次。',74,1321,32,550,soft);
    text(plan.site.replace(/^https:\/\//,'').replace(/\/$/,''),74,1382,26,700,accent,'left',700,'Consolas,monospace');
  }else{
    text('换成你，会先练什么？',540,1267,48,750,ink,'center');
    text('STILL WORTH LEARNING',540,1358,27,700,accent,'center',850,'Consolas,monospace');
  }
  return canvas;
}

let posterSession=null;
function openPoster(){
  const plan=posterPlan(board,boardName(),$('link[rel=canonical]').href);
  if(!plan){
    if(location.hash==='#poster')replaceHash('');
    toast('先选择至少一项会用到的技能');
    return;
  }
  const session={plan,dark:false,showQR:true,serial:0,images:posterAssets(plan)};
  panel('poster',`<div class="poster-layout">
    <div class="poster-space">
      <div class="poster-sheet" aria-busy="true">
        <img id="poster-img" width="1080" height="1440" alt="${escapeText([plan.label,...plan.picks.map(r=>ranking.place(r)+' '+r.title+'，'+r.lead+'，'+r.time+' 分钟'),'首轮共约 '+plan.minutes+' 分钟'].join('。'))}" hidden>
        <span id="poster-state" role="status">正在生成海报…</span>
      </div>
    </div>
    <div class="poster-settings">
      <div class="poster-heading">
        <div class="overline">${escapeText(plan.label)}　/　${plan.picks.length} 项练习</div>
        <h2 id="dialog-title">分享学习海报</h2>
      </div>
      <div class="poster-options">
        <div class="poster-themes" role="group" aria-label="海报配色">
          <button data-action="poster-theme" data-theme="light" aria-pressed="true"><i></i>暖白</button>
          <button data-action="poster-theme" data-theme="dark" aria-pressed="false"><i></i>深蓝</button>
        </div>
        <label class="qr-switch"><input type="checkbox" id="poster-qr" checked>附二维码</label>
      </div>
      <div class="poster-controls">
        <button data-action="poster-save" class="btn primary" disabled>${icon('download')}保存海报</button>
        <button data-action="poster-send" class="btn secondary" hidden>${icon('send')}系统分享</button>
        <button data-action="poster-image" class="btn secondary" hidden>${icon('layers')}复制图片</button>
        <button data-action="poster-copy" class="btn secondary">${icon('copy')}复制文案</button>
      </div>
      <p id="poster-hint">PNG · 1080 × 1440，手机也可长按图片保存。</p>
      <div id="poster-manual" hidden><label for="poster-text">选中下方文字后复制</label>
        <textarea id="poster-text" readonly rows="6">${escapeText(plan.text)}</textarea>
      </div>
      <p class="poster-privacy">海报在本机生成。分享链接只打开首页，不含个人设置。</p>
    </div>
  </div>`,'返回排行榜');
  posterSession=session;
  $('#poster-qr').addEventListener('change',e=>{
    session.showQR=e.target.checked;
    updatePoster(session);
  });
  updatePoster(session);
}
function canSendPoster(blob){
  try{
    if(typeof navigator.share!=='function'||typeof navigator.canShare!=='function'||!window.File)return null;
    const file=new File([blob],'学习海报.png',{type:'image/png'});
    if(navigator.canShare({files:[file]}))return file;
  }catch{}
  return null;
}
function canCopyPoster(){
  try{
    return !!(navigator.clipboard?.write&&window.ClipboardItem&&
      (!ClipboardItem.supports||ClipboardItem.supports('image/png')));
  }catch{return false;}
}
function encodePoster(canvas){
  // A busy tab can defer the canvas.toBlob callback for seconds on resize.
  // Encode one bounded image, then use its exact bytes for every share target.
  const src=canvas.toDataURL('image/png');
  const prefix='data:image/png;base64,';
  if(!src.startsWith(prefix)||src.length===prefix.length)throw Error('PNG export failed');
  const binary=atob(src.slice(prefix.length));
  const bytes=new Uint8Array(binary.length);
  for(let i=0;i<binary.length;i++)bytes[i]=binary.charCodeAt(i);
  return {src,blob:new Blob([bytes],{type:'image/png'})};
}
async function updatePoster(session) {
  const serial=++session.serial;
  const active=()=>session===posterSession&&page==='poster'&&serial===session.serial;
  const save=$('[data-action=poster-save]'),send=$('[data-action=poster-send]');
  const copy=$('[data-action=poster-image]');
  const state=$('#poster-state'),img=$('#poster-img'),sheet=$('.poster-sheet');
  const hint=$('#poster-hint');
  if(!session.hint)session.hint=hint.textContent;
  hint.textContent=session.hint;
  session.blob=session.file=null;
  save.disabled=send.disabled=copy.disabled=true;
  sheet.setAttribute('aria-busy','true');
  img.hidden=true;state.hidden=false;state.textContent='正在生成海报…';
  try{
    const images=await session.images;
    if(!active())return;
    const {blob,src}=encodePoster(paintPoster(session.plan,images,session.dark,session.showQR));
    img.src=src;
    if(img.decode)await img.decode();
    if(!active())return;
    session.blob=blob;
    session.file=canSendPoster(blob);
    send.hidden=!session.file;
    copy.hidden=!canCopyPoster();
    $('.poster-controls').classList.toggle('has-extra',!copy.hidden||!send.hidden);
    $('.poster-controls').classList.toggle('has-all',!copy.hidden&&!send.hidden);
    save.disabled=send.disabled=copy.disabled=false;
    state.hidden=true;img.hidden=false;
  }catch{
    if(!active())return;
    state.textContent='图片生成失败，可以复制榜单文案。';
    hint.textContent='如需图片，请用系统浏览器打开指南再试。';
  }finally{
    if(active())sheet.setAttribute('aria-busy','false');
  }
}
function changeTheme(btn){
  const session=posterSession;
  if(!session||btn.getAttribute('aria-pressed')==='true')return;
  for(const b of $$('.poster-themes button'))b.setAttribute('aria-pressed',String(b===btn));
  session.dark=btn.dataset.theme==='dark';
  updatePoster(session);
}
function savePoster(){
  const session=posterSession;
  if(!session?.blob)return;
  const a=document.createElement('a');
  const url=URL.createObjectURL(session.blob);
  a.download='AI时代什么还值得学-'+session.plan.label+'-'+(session.dark?'深蓝':'暖白')+'.png';
  a.href=url;body.append(a);
  try{a.click();toast('已发起下载，也可以长按图片保存');}
  finally{a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
}
async function sendPoster(btn){
  const session=posterSession;
  if(!session?.file)return;
  const serial=session.serial;
  btn.disabled=true;
  try{await navigator.share({files:[session.file]});}
  catch(error){
    if(error?.name!=='AbortError'&&session===posterSession)toast('系统分享不可用，请保存图片后分享');
  }finally{if(btn.isConnected&&serial===session.serial)btn.disabled=false;}
}
async function copyPosterImage(){
  const session=posterSession;
  if(!session?.blob)return;
  try{
    await navigator.clipboard.write([new ClipboardItem({'image/png':session.blob})]);
    if(session===posterSession)toast('图片已复制，可以直接粘贴');
  }catch{
    if(session===posterSession)toast('此处无法复制图片，请保存海报后分享');
  }
}
async function copyPoster(){
  const session=posterSession;
  if(!session)return;
  try{
    await navigator.clipboard.writeText(session.plan.text);
    if(session===posterSession)toast('已复制榜单和指南网址');
  }catch{
    if(session!==posterSession)return;
    $('#poster-manual').hidden=false;
    const field=$('#poster-text');
    field.focus();field.select();
    field.scrollIntoView({block:'nearest'});
    toast('已选中文案，请手动复制');
  }
}

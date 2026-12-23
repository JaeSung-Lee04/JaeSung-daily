
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const root=$('#main');
const escapeMap={'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'};
const h=s=>String(s??'').replace(/[&<>"']/g,c=>escapeMap[c]);
const fmt=s=>new Date(s+'T12:00:00+09:00').toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',year:'numeric',month:'long',day:'numeric',weekday:'long'});
const enc=encodeURIComponent;
let data,seq=0,toastId;
const qp=new URL(location.href).searchParams;
const bundled=null;
const sampleID='2026-12-23-sample';
const offline=location.protocol==='file:';
if(offline)$('#share').hidden=true;
const storePrefix='jaeseong.public.v1.'+location.pathname.replace(/index[.]html$/,'')+'.';
const get=(k,f)=>{try{return JSON.parse(localStorage.getItem(storePrefix+k))??f}catch{return f}};
const put=(k,v)=>{try{localStorage.setItem(storePrefix+k,JSON.stringify(v));return true}catch{return false}};
let stars=get('stars',{}),font=!!get('large',false);
if(!stars||typeof stars!=='object'||Array.isArray(stars))stars={};
function alertUser(s){const z=$('#toast');z.textContent=s;z.hidden=false;clearTimeout(toastId);toastId=setTimeout(()=>z.hidden=true,4200)}
function fontSize(){document.documentElement.classList.toggle('large',font);$('#font').setAttribute('aria-pressed',String(font));$('#font').innerHTML=font?'가<span>−</span>':'가<span>+</span>';$('#font').setAttribute('aria-label',font?'기본 글자 크기':'글자 크게')}
fontSize();$('#font').onclick=()=>{font=!font;put('large',font);fontSize()};
const src=links=>links?.length?`<div class="sources">${links.filter(s=>typeof s[0]==="string"&&safeRef(s[1])).map(([label,url])=>`<a href="${h(url)}" rel="noreferrer noopener" target="_blank">${h(label)}<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" aria-hidden="true"><path d="M7 3H3v10h10V9M9 3h4v4M13 3 7 9"/></svg></a>`).join('')}</div>`:'';
const itemHref=(i,d=data.id)=>`?date=${enc(d)}#read/${i}`;
const itemKey=(i,d=data)=>d.id+'|'+d.items[i].topic+'|'+d.items[i].title;
const tag=x=>`<span class="tag">${x.desk&&x.desk!==x.category?h(x.desk)+' · ':''}${h(x.category)}</span>`;
const stamp=()=>`<div class="stamp"><time>${fmt(data.date)}</time><span>${h(data.asof)}${data.id!==keys[0]?'　<a class="under" href="./">최신판 보기</a>':''}</span></div>`;
function rail(t,caption=''){return `<div class="rail"><h2>${h(t)}</h2>${caption?`<span>${h(caption)}</span>`:''}</div>`}
const extraLinks=[['saved','저장한 기사']];
const sectionsOfPaper=[
 ['politics','정치'],['economy','경제'],['markets','증권·금융'],['industry','산업·기술'],
 ['property','부동산'],['world','국제'],['society','사회'],['culture','생활·문화']
];
function deskFor(a){
 if(a.politics)return sectionsOfPaper[0];
 const known=sectionsOfPaper.find(([id,name])=>name===a.desk&&id!=='politics');
 if(known)return known;
 // Older editions only have a category and topic.
 const match=a.category+' '+a.topic;
 const pos=/부동산|주택|매도|청약|아파트|전세/.test(match)?4
  :/증권|투자|주가|증시|환율|주식|회사채|은행권|금융|국채/.test(match)?2
  :/산업|테크|과학|기업|기술/.test(a.category)?3
  :/국제|세계|해외/.test(a.category)?5
  :/사회|학교|교육|보안|유출|노동|안전/.test(match)?6
  :/문화|스포츠|생활|공연|의료|여행/.test(match)?7:1;
 return sectionsOfPaper[pos];
}
function columns(){
 const order=data.items.map((a,i)=>({a,i,desk:deskFor(a)[0]}));
 return sectionsOfPaper.map(([id,name])=>({id,name,rows:order.filter(x=>x.desk===id)})).filter(s=>s.rows.length);
}
const sectionRoute=id=>id==='politics'?id:'desk/'+id;
const numberLabel=n=>String(n).padStart(2,'0');
const readTime=a=>{
 const body=[a.summary,a.easy,...(a.sections||[]).map(s=>s.body),...(a.views||[]).flatMap(v=>[v.body,v.counter]),a.next].join('');
 return '약 '+Math.max(1,Math.ceil(body.length/550))+'분';
};
function setNavigation(tab,arg,i,prefix=''){
 const selected=tab==='read'&&data.items[i]?sectionRoute(deskFor(data.items[i])[0]):tab==='desk'?sectionRoute(arg):tab==='search'?'archive':tab;
 const pages=[['today','1면'],...columns().map(c=>[sectionRoute(c.id),c.name]),['archive','보관함'],...extraLinks];
 $('#sections').innerHTML=pages.map(([path,label])=>`<a href="${prefix}#${path}"${path===selected?' aria-current="page"':''}>${label}</a>`).join('');
 for(const el of $$('[data-tab]')){
  el.href=prefix+'#'+el.dataset.tab;
  if(el.dataset.tab===tab)el.setAttribute('aria-current','page');else el.removeAttribute('aria-current');
 }
 const current=$('#sections a[aria-current]');
 if(current?.offsetWidth){
  const nav=$('#sections');
  nav.scrollLeft=Math.max(0,current.offsetLeft-(nav.clientWidth-current.offsetWidth)/2);
 }
}
function validURL(u){
 try{const x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password}catch{return false}
}

function marketRows(){
 const seen=new Set();
 return (Array.isArray(data.markets)?data.markets:[]).filter(m=>{
  if(!m||!['name','value','change','asof','url','source'].every(k=>typeof m[k]==='string'&&m[k].trim())||!validURL(m.url)||seen.has(m.name))return false;
  seen.add(m.name);return true;
 }).slice(0,6);
}

function marketName(m){
 return m.name.replace(/원[·/ㆍ-]달러 주간/,'원·달러').replace(/^(국고채 \d+년)$/,'$1 금리');
}

function changeClass(d){
 return /^[+▲]/.test(d)?'rise':/^[-−▼]/.test(d)?'fall':'flat'
}

function marketRibbon(){
 const rows=marketRows();if(!rows.length)return '';
 // Keep the original order on desktop. Mobile prioritizes one quote per asset class.
 const priority=[];
 for(const match of [/코스피|나스닥|S&P|다우|지수|KOSPI/i,/채권|국채|국고채|금리|Treasury/i,/원[·/ㆍ-]달러|달러[·/ㆍ-]원|USD|환율|달러지수/i]){
  const i=rows.findIndex((m,j)=>!priority.includes(j)&&match.test(m.name));
  if(i>=0)priority.push(i)
 }
 const first=[...new Set([...priority,...rows.map((m,i)=>i)])].slice(0,3);
 return `<section class="markets" aria-label="시장 마감 · 직전 거래일 대비">
 <div class="quotes frame" id="quotes">${rows.map((m,i)=>{
  const compact=m.value.replace(/포인트$/,'').replace(/원\/달러$/,'원').replace(/^연\s*/,'');
  const info=[m.name,m.value,m.change,m.asof,m.source,'원문'].join(' · ');
  return `<a class="quote" data-priority="${first.indexOf(i)}" href="${h(m.url)}" rel="noreferrer noopener" target="_blank" title="${h(info)}" aria-label="${h(info)}">
  <span class="quote-name">${h(marketName(m))}</span><span class="quote-values"><strong>${h(compact)}</strong><b class="${changeClass(m.change)}">${h(m.change)}</b></span>
  <small>${h(m.asof)}</small></a>`
 }).join('')}</div>${rows.length>3?`<button type="button" class="more-quotes" aria-controls="quotes" aria-expanded="false">시장 ${rows.length}개 모두 보기</button>`:''}</section>`;
}

function syncMast(tab){
 const mount=$('#tape-mount'),ribbon=root.querySelector('.markets');
 mount.replaceChildren();
 if(ribbon){
  mount.append(ribbon);
  const more=ribbon.querySelector('.more-quotes');
  if(more){
   const title=more.textContent;
   more.onclick=()=>{
    const yes=ribbon.classList.toggle('expanded');
    more.setAttribute('aria-expanded',String(yes));more.textContent=yes?'시장 요약만 보기':title;
   };
  }
 }
 const cover=tab==='today';
 document.documentElement.classList.toggle('reading-page',tab==='read');
 document.documentElement.classList.toggle('front-page',cover);
 const stamp=root.querySelector('.stamp'),date=$('#jd-date'),edition=$('#jd-asof');
 const sample=data.id.endsWith('-sample');
 const asof=String(data.asof||'').replace(/^\d+월\s*\d+일\s*/,'').replace(/\s*·\s*한국시간$/,'');
 date.innerHTML=`<time datetime="${h(data.date)}">${h(fmt(data.date))}${sample?' · 시범판':''}</time><small>${h(asof)}${/기준/.test(asof)&&!sample?' KST':''}</small>`;
 const days=[...new Set(marketRows().map(m=>m.asof.match(/^\d{1,2}[./]\d{1,2}/)?.[0]).filter(Boolean))];
 edition.textContent=ribbon?(days.length===1?'시장 마감 · 현지 '+days[0]:'시장 마감 · 현지 시각'):'';
 if(stamp){
  stamp.querySelector('time')?.remove();
  stamp.querySelector('span')?.remove();
  if(!stamp.children.length)stamp.remove()
 }
 const count=$('.directory .contents-link span');
 if(count)count.textContent=`전체 ${data.items.length}건`;
}

function closeChart(a){
 // Use only explicitly signed stock index closes or an unambiguous index + change in the market story.
 if(deskFor(a)[0]!=='markets')return '';
 const indexNames=[['필라델피아반도체',/필라델피아\s*반도체(?:지수)?|^SOX$/i],['나스닥종합',/나스닥(?:종합)?(?:지수)?|NASDAQ/i],['S&P 500',/S&P\s*500/i],['다우존스',/다우존스(?:\s*산업평균)?(?:지수)?|^다우$/],['코스피',/코스피|KOSPI/i],['코스닥',/코스닥|KOSDAQ/i]];
 let stock=[];
 for(const m of marketRows()){
  const def=indexNames.find(row=>row[1].test(m.name)),p=/^([+▲−▼-])?(\d+(?:\.\d+)?)\s*%$/.exec(m.change.trim());
  if(/선물|레버리지|ETF|옵션|예상|장중/.test(m.name)||!def||!p||(!p[1]&&+p[2]!==0)||stock.some(q=>q.name===def[0]))continue;
  const v=+p[2]*(/[-−▼]/.test(p[1]||'')?-1:1);
  if(Number.isFinite(v))stock.push({name:def[0],v,source:m.source,url:m.url,day:m.asof.match(/^\d{1,2}[./]\d{1,2}/)?.[0]||'',city:/뉴욕/.test(m.asof)?'뉴욕':/서울/.test(m.asof)?'서울':''})
 }
 const ny=stock.filter(q=>q.city==='뉴욕');
 const common=ny.length>=2&&ny[0].day&&ny.every(q=>q.day===ny[0].day);
 if(common){
  const equity=(a.sections||[]).find(s=>/^(주식|뉴욕증시|미국 증시|미국 주식|뉴욕 주식)\s*[·:：]/.test(s.title)&&s.sources?.length);
  // Only enrich a confirmed New York close with moves reported alongside both closing indices.
  if(equity&&typeof equity.body==='string'&&ny.every(q=>equity.body.includes(Math.abs(q.v).toFixed(2)+'%'))){
   const source=equity.sources.find(v=>/이데일리|로이터|인포맥스/.test(v[0])&&validURL(v[1]))||equity.sources.find(v=>validURL(v[1]));
   if(source)for(const [name,regex] of [indexNames[0],indexNames[3]]){
    if(ny.some(q=>q.name===name))continue;
    const hits=[...equity.body.matchAll(new RegExp('(?:'+regex.source+')(?:는|은|이|가)?\\s*(\\d{1,2}(?:\\.\\d+)?)%\\s*(하락했다|내렸다|올랐다|상승했다)','g'))];
    if(hits.length===1)ny.push({name,v:Number(hits[0][1])*(/하락|내렸/.test(hits[0][2])?-1:1),source:source[0].split(' · ')[0],url:source[1],day:ny[0].day,city:'뉴욕'})
   }
  }
  stock=ny
 }
 if(stock.length<2||!stock[0].day||!stock.every(q=>q.day===stock[0].day))return '';
 stock.sort((a,b)=>Math.abs(b.v)-Math.abs(a.v));
 const unit=Math.max(...stock.map(q=>Math.abs(q.v)))||1;
 const step=unit<=1?.2:unit<=2?.5:unit<=6?1:unit<=12?2:5;
 const hi=Number((Math.ceil(Math.max(0,...stock.map(q=>q.v))/step)*step).toFixed(3));
 const lo=Number((Math.floor(Math.min(0,...stock.map(q=>q.v))/step)*step).toFixed(3));
 const span=hi-lo||1,zero=100*(-lo)/span;
 const groups=stock.map(q=>{
  const pct=100*(q.v-lo)/span;
  const rate=(q.v>0?'+':q.v<0?'−':'')+Math.abs(q.v).toFixed(2)+'%';
  return `<a class="compare-item" href="${h(q.url)}" rel="noopener noreferrer" target="_blank" title="${h(q.source)} 원문">
   <span>${h(q.name)}</span><svg aria-hidden="true" viewBox="0 0 100 24" preserveAspectRatio="none">
    <path d="M0 0V24 M20 0V24 M40 0V24 M60 0V24 M80 0V24 M100 0V24" stroke="#dfe5ea" vector-effect="non-scaling-stroke" fill="none"/>
    <rect x="${Math.min(pct,zero)}" width="${Math.abs(pct-zero)}" y="6" height="12" fill="${q.v>0?'#b12b34':'#145b9a'}"/>
    <path d="M${zero} 0V24" vector-effect="non-scaling-stroke" stroke="#6e7f8b"/></svg>
   <b class="${changeClass(rate)}">${rate}</b></a>`;
 }).join('');
 return `<figure class="comparison"><figcaption><strong>${common?'뉴욕':'주요'} 지수 등락률</strong><span>${h(stock[0].day)} 종가 기준</span></figcaption>
 ${groups}<div class="scale" aria-hidden="true"><span>${lo}%</span><span>${hi}%</span></div>
 <p>전 거래일 대비 · ${h([...new Set(stock.map(q=>q.source))].join(', '))}</p></figure>`;
}

function byline(a){
 const name=deskFor(a)[1],views=(a.views||[]).length;
 return `<div class="by"><span class="tag">${name}</span>${a.category&&a.category!==name&&!name.split('·').includes(a.category)?`<span>${h(a.category)}</span>`:''}<span>${readTime(a)}</span>${views?`<span>관점 ${views}개</span>`:''}</div>`;
}

// Keep terms outside clickable headlines.
function vocab(a){
 const rows=Array.isArray(a.terms)?a.terms:[];
 const seen=new Set();
 return rows.filter(item=>{
  if(!Array.isArray(item)||item.length!==2||typeof item[0]!=='string'||typeof item[1]!=='string')return false;
  const [name,desc]=item;
  if(!name.trim()||!desc.trim()||name.length>40||desc.length>220||seen.has(name))return false;
  seen.add(name);return true
 }).slice(0,10);
}
function words(value,terms){
 const source=String(value??'');
 if(!terms.length)return h(source);
 let pos=0,out='';
 while(pos<source.length){
  let next=-1,idx=-1,match='';
  for(let j=0;j<terms.length;j++){
   const label=terms[j][0];
   const at=source.indexOf(label,pos);
   if(at!==-1&&(next===-1||at<next||(at===next&&label.length>match.length))){idx=j;next=at;match=label}
  }
  if(next<0)return out+h(source.slice(pos));
  out+=h(source.slice(pos,next))+`<button type="button" class="term" data-term="${idx}" aria-haspopup="dialog" aria-controls="term-sheet" aria-label="${h(match)} 뜻 보기">${h(match)}</button>`;
  pos=next+match.length;
 }
 return out;
}
function keyline(a,terms=[]){
 const simple=typeof a.easy==='string'&&a.easy.trim()?a.easy:a.summary;
 const focus=typeof a.focus==='string'?a.focus.trim():'';
 const i=focus&&focus.length<=90?simple.indexOf(focus):-1;
 if(i<0)return words(simple,terms);
 return words(simple.slice(0,i),terms)+'<mark class="keypoint">'+words(focus,terms)+'</mark>'+words(simple.slice(i+focus.length),terms);
}
function readingAid(a,terms){
 const hasEasy=typeof a.easy==='string'&&a.easy.trim()&&a.easy.trim()!==a.summary;
 if(!hasEasy&&!terms.length)return '';
 const intro=hasEasy?`<div class="easy-text"><span class="easy-title">쉽게 말하면</span><p>${keyline(a,terms)}</p></div>`:'';
 const guide=terms.length?`<details class="lexicon"><summary><span>용어 풀이 <b>${terms.length}</b></span><span class="term-tip">점선 밑줄을 눌러도 뜻이 보여요</span></summary><dl>${terms.map(([w,d])=>`<div><dt>${h(w)}</dt><dd>${h(d)}</dd></div>`).join('')}</dl></details>
 <dialog id="term-sheet" aria-labelledby="term-name" aria-describedby="term-meaning"><div class="term-top"><span>용어 풀이</span><button type="button" aria-label="용어 풀이 닫기" id="close-term" autofocus>닫기 <span aria-hidden="true">×</span></button></div><h2 id="term-name"></h2><p id="term-meaning"></p></dialog>`:'';
 return `<aside class="explain" aria-label="읽기 도움말">${intro}${guide}</aside>`;
}
function bindTerms(a){
 const terms=vocab(a),box=$('#term-sheet');
 if(!terms.length||!box)return;
 const close=()=>{if(box.open)box.close()};
 const dismiss=$('#close-term');if(dismiss)dismiss.onclick=close;
 box.onclick=e=>{
  if(e.target!==box)return;
  const r=box.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close();
 };
 $$('button[data-term]').forEach(b=>b.onclick=()=>{
  const pair=terms[Number(b.dataset.term)];
  if(!pair)return;
  if(typeof box.showModal!=='function'){
   const lex=$('.lexicon');lex.open=true;lex.querySelectorAll('dt')[Number(b.dataset.term)]?.scrollIntoView({block:'center'});return
  }
  $('#term-name').textContent=pair[0];
  $('#term-meaning').textContent=pair[1];
  if(!box.open)box.showModal();
 });
}


const deskCriteria={
 politics:'누가 어떤 권한으로 결정하고, 서로 무엇을 다투나? 정부·국회·정당·사법기관의 결정과 한국의 외교·안보를 다룹니다.',
 economy:'나라 경제가 어떻게 움직이나? 물가·성장·고용·수출 통계와 재정·통화정책을 살핍니다.',
 markets:'돈의 가격과 흐름이 어떻게 달라지나? 주식·채권·환율, 은행·보험과 기업의 자금 조달을 봅니다.',
 industry:'기업이 무엇을 만들고 어떻게 경쟁하나? 기술·과학의 변화부터 생산·수주·공급망과 통상 규제까지 짚습니다.',
 property:'집을 구하거나 보유하는 조건이 어떻게 바뀌나? 매매·임대차, 주택 공급과 청약·주거 정책을 봅니다.',
 world:'해외에서 무슨 일이 일어났나? 각국의 정치·외교, 국제기구와 국가 간 분쟁을 살핍니다.',
 society:'사람들의 권리와 안전에 어떤 영향이 있나? 교육·노동 현장, 사건·재난·개인정보와 환경을 다룹니다.',
 culture:'오늘 내 생활에 어떻게 적용할 수 있나? 의료 이용·소비·여행과 문화·예술·스포츠 소식을 전합니다.'
};
function editorialPolicy(){
 return `<details class="policy"><summary>기사를 고르고 분류하는 기준</summary>
 <p>1면 기사는 독자에게 미치는 영향, 새로 확인된 사실, 지금 알아야 할 필요성을 따져 고릅니다. 같은 사건을 다룬 보도는 한 기사에 모읍니다. 목차에서는 기사가 답하는 핵심 질문에 따라 한 분야에만 배치합니다.</p>
 <p>예를 들어 한국은행 본점을 옮길 권한은 정치, 물가가 안정될 조건은 경제, 채권 가격의 움직임은 증권·금융에서 찾을 수 있습니다. 해외 소식도 우리 기업의 생산이나 수출이 핵심이면 산업·기술에 싣습니다. 정치 기사에서는 발언의 맥락과 서로 다른 논거, 확인할 수 있는 자료와 한계를 함께 살핍니다.</p>
 <p>경제와 금융시장의 구분은 <a href="https://www.wsj.com/economy" target="_blank" rel="noopener noreferrer">WSJ 경제</a>와 <a href="https://www.wsj.com/finance" target="_blank" rel="noopener noreferrer">금융·시장</a>, 지표와 산업 구분은 <a href="https://www.bloomberg.com/asia" target="_blank" rel="noopener noreferrer">Bloomberg</a>, 1면과 분야별 목차는 <a href="https://www.mk.co.kr/today-paper/" target="_blank" rel="noopener noreferrer">매일경제 지면</a>을 참고했습니다. 아래 여덟 분야는 JD Times가 정한 편집 기준입니다. 그날 기사가 있는 분야만 목차에 표시합니다.</p>
 <dl>${sectionsOfPaper.map(([id,label])=>`<dt>${label}</dt><dd>${deskCriteria[id]}</dd>`).join('')}</dl></details>`;
}
function card(i,lead=false){
 const a=data.items[i],market=deskFor(a)[0]==='markets';
 if(!lead)return `<a class="story" href="#read/${i}">${byline(a)}<h3>${h(a.title)}</h3><p>${keyline(a)}</p></a>`;
 const compare=closeChart(a);
 const linkTitle=a.views?.length?'근거와 반론 비교':market&&/채권|국채/.test(a.summary+JSON.stringify(a.sections))&&/달러|환율/.test(a.summary+JSON.stringify(a.sections))?'주식·채권·외환 해설 읽기':'기사 읽기';
 return `<div class="feature${compare?' with-chart':''}"><a class="story lead" href="#read/${i}">${byline(a)}
 <h2>${h(a.title).replace('…','…<wbr>')}</h2><p>${keyline(a)}</p>
 <span class="read-more">${linkTitle}</span></a>${compare}</div>`;
}
function jumpLine({a,i},full){
 return `<li><a class="headline" href="#read/${i}">${full?`<span class="ordinal">${numberLabel(i+1)}</span>`:''}<span>${h(a.title)}</span><small>${readTime(a)}${a.views?.length?' · 관점 '+a.views.length+'개':''}</small></a></li>`;
}
function indexList(skip=0,full=false){
 return columns().map(({name,id,rows})=>{
  const articles=rows.filter(({i})=>i>=skip);
  if(!articles.length)return '';
  return `<section class="index-group"><h2><a href="#${sectionRoute(id)}">${name} <small>${articles.length}건</small> <span aria-hidden="true">→</span></a></h2>
  ${full?`<p>${deskCriteria[id].split('?')[0]}?</p>`:''}<ul>${articles.map(row=>jumpLine(row,full)).join('')}</ul></section>`;
 }).join('');
}
function followUp(){
 const follow=String(data.follow||'').trim();
 if(!follow)return '';
 const original=`<aside class="follow"><strong>${data.id.endsWith('sample')?'자료 기준':'후속 소식과 일정'}</strong><p>${h(follow)}</p></aside>`;
 if(data.id.endsWith('sample'))return original;
 const parts=follow.split(/\n+/);
 const sched=parts.find(v=>/^(오늘|주요 일정|오늘의 일정|오전|한국시간|일정)/.test(v)&&/시\s|\d:\d{2}/.test(v));
 if(!sched)return original;
 const first=sched.split(/(?<=\.)\s+/)[0];
 const re=/(?:^|(?:오늘(?:의 일정)?|주요 일정|한국시간|일정)\s*[·:：]?\s*|[,，·]\s*)((?:오전|오후)?\s*(?:[0-1]?\d|2[0-3])(?:시(?:\s*[0-5]?\d분)?|:[0-5]\d)(?:께|경)?)\s+/g;
 const times=[...first.matchAll(re)];
 if(times.length<2||times.length>5)return original;
 const schedule=times.map((m,j)=>{
  const t=m[1].trim(),st=first.slice(m.index+m[0].length,times[j+1]?.index).replace(/(?:이|가)?\s*예정(?:돼 있다|이다)\.?$/,'').replace(/\.$/,'').trim();
  const clock=t.replace(/^(오전|오후)?\s*(\d{1,2})시(?:\s*(\d{1,2})분)?/,(_,part,hour,minute)=>{
   if(part&&(+hour<1||+hour>12))return _;
   const hr=part?(Number(hour)%12+(part==='오후'?12:0)):Number(hour);
   return String(hr).padStart(2,'0')+':'+(minute||'00').padStart(2,'0');
  });
  return [clock,st];
 });
 if(schedule.some(([,st])=>!st||st.length>65))return original;
 return `<section class="events"><div><h2>오늘 일정</h2><span>한국시간 기준</span></div>
 <ul>${schedule.map(([t,st])=>`<li><strong>${h(t)}</strong><span>${h(st)}</span></li>`).join('')}</ul></section>
 <details class="follow-text"><summary>후속 소식과 일정 전문</summary><p>${h(follow)}</p></details>`;
}
function home(){
 const n=data.items.length,top=Math.min(6,n);
 return marketRibbon()+`<h1 class="visually-hidden">1면 주요 기사 ${top}건</h1>
 <div class="front${n<2?' solo':''}">${card(0,true)}${n>1?`<div class="side">${data.items.slice(1,3).map((_,i)=>card(i+1)).join('')}</div>`:''}</div>
 ${n>3?`<div class="trio">${data.items.slice(3,6).map((_,i)=>card(i+3)).join('')}</div>`:''}`+followUp()+stamp()+
 (n>6?`<div class="page-name"><h2>분야별 주요 소식 <small>이어서 읽을 ${n-6}건</small></h2><a href="#contents">전체 목차 <span aria-hidden="true">→</span></a></div><div class="index-list compact">${indexList(6)}</div>`:'')+
 `<div class="paper-end"><a href="#contents">전체 목차</a><a href="#search">기사·인물 검색</a><a href="#archive">지난 신문</a></div>`;
}
function contents(){
 const cols=columns();
 return stamp()+`<div class="page-name"><h1>전체 목차 <small>${cols.length}개 분야 · ${data.items.length}건</small></h1><a href="#today">1면 보기 <span aria-hidden="true">→</span></a></div>
 <div class="index-intro"><p>기사 번호는 편집 순서입니다. ${data.items.length===1?'01번은':'01번부터 '+numberLabel(Math.min(6,data.items.length))+'번까지는'} 1면에 실었습니다.</p>
 <div class="desk-links">${cols.map(c=>`<a href="#${sectionRoute(c.id)}">${c.name} <b>${c.rows.length}</b></a>`).join('')}</div></div>
 ${editorialPolicy()}<div class="index-list">${indexList(0,true)}</div><div class="paper-end"><a href="#today">1면으로 돌아가기</a><a href="#archive">지난 신문 보기</a></div>`;
}
function listing(politics,desk=''){
 const group=columns().find(c=>c.id===(politics?'politics':desk));
 if(desk&&!group)return contents();
 const rows=group?group.rows:data.items.map((a,i)=>({a,i})).filter(({a})=>!a.politics);
 const cats=['전체',...new Set(rows.map(({a})=>a.category))];
 const filter=cats.length>2?`<div class="filters">${cats.map((t,i)=>`<button class="chip" data-filter="${h(t)}" aria-pressed="${!i}">${h(t)}</button>`).join('')}</div>`:'';
 const desc=politics?'발언의 배경과 서로 다른 입장, 각 주장의 근거와 반론을 비교합니다.':group?deskCriteria[group.id]:'경제부터 생활·문화까지 분야별 소식을 모았습니다.';
 return stamp()+(desk==='markets'?marketRibbon():'')+`<div class="page-name"><h1>${politics?'정치 쟁점':group?group.name:'분야별 뉴스'} <small>${rows.length}건</small></h1><a href="#contents">전체 목차 <span aria-hidden="true">→</span></a></div>
 <div class="desk-body"><div><p class="standfirst">${desc}</p>${filter}<div class="list">${rows.map(({a,i})=>`<div data-cat="${h(a.category)}">${card(i)}</div>`).join('')||'<p class="empty">이 판에 실린 기사가 없습니다.</p>'}</div></div>
 <aside class="desk-rail"><h2>다른 분야</h2>${columns().filter(c=>c.id!==group?.id).map(c=>`<a href="#${sectionRoute(c.id)}">${c.name}<small>${c.rows.length}건</small></a>`).join('')}</aside></div>`;
}
function readingParts(a){
 const sections=a.sections||[];
 // The daily issue keeps the three prompts at the end of sections.
 // Only split a complete, ordered set so an ordinary headline stays in the story.
 const labels=['질문','힌트','짧은 답'];
 const last=sections.slice(-labels.length);
 const steps=last.map((s,i)=>{
  const pair=/^(질문|힌트|짧은\s*답)\s*[·:：]\s*(.+)$/u.exec(String(s.title||'').trim());
  if(!pair||pair[1].replace(/\s/g,'')!==labels[i].replace(/\s/g,''))return null;
  return {label:labels[i],title:pair[2],body:s.body,sources:s.sources};
 });
 if(steps.length===labels.length&&steps.every(Boolean))return {story:sections.slice(0,-labels.length),steps};
 return {story:sections,steps:[]};
}
function reflectionPanel(steps,question,annotate){
 if(!steps.length&&!question)return '';
 const rows=steps.map(s=>`<details class="reflection-step">
  <summary><span class="step-label">${h(s.label)}</span><span class="step-title">${h(s.title)}</span></summary>
  <div class="copy">${annotate(s.body)}</div>${src(s.sources)}
 </details>`).join('');
 const follow=question?`<div class="reflection-prompt">${steps.length?'<b>더 생각해 볼 질문</b>':''}<p>${annotate(question)}</p></div>`:'';
 return `<details class="reflection" id="reflection" open tabindex="-1">
  <summary><h2>생각해 보기<span aria-hidden="true"><span class="when-open">접기</span><span class="when-closed">펼치기</span></span></h2></summary>
  <div class="reflection-content">${rows}${follow}</div>
 </details>`;
}
function articleIndex(a,story,hasReflection){
 const pieces=story.map((s,i)=>['part-'+i,s.title]);
 if(a.views?.length)pieces.splice(Math.min(1,pieces.length),0,['perspectives','주장과 근거 비교']);
 if(!pieces.length)return '';
 const next=a.next?'<button type="button" data-jump="check-next">다음 확인점</button>':'';
 const jump=hasReflection?'<button type="button" class="reflection-link" data-jump="reflection">생각해 보기</button>':'';
 const extras=next||jump?`<div class="index-extras">${next}${jump}</div>`:'';
 return `<details class="article-index"><summary>기사 안 목차</summary><div>${pieces.map(([id,label],n)=>`<button type="button" data-jump="${id}"><b>${numberLabel(n+1)}</b>${h(label)}</button>`).join('')}</div>${extras}</details>`;
}

function marketRail(a){
 if(deskFor(a)[0]!=='markets')return '';
 const rows=marketRows();
 if(!rows.length)return '';
 const small=typeof matchMedia==='function'&&matchMedia('(max-width:940px)').matches;
 return `<details class="market-rail" ${small?'':'open'}><summary>마감 수치 <small>전 거래일 대비</small></summary>${rows.map(m=>`<a href="${h(m.url)}" target="_blank" rel="noopener noreferrer" title="${h(m.source)} 원문">
 <span>${h(marketName(m))}</span><strong>${h(m.value.replace(/포인트$/,'').replace(/원\/달러$/,'원').replace(/^연\s*/,''))}</strong>
 <b class="${changeClass(m.change)}">${h(m.change)}</b><small>${h(m.asof)} · ${h(m.source)}</small></a>`).join('')}</details>`;
}
function copyBlock(s,n,annotate){
 const parts=String(s.title||'').split(' · '),hasTag=parts.length>1&&parts[0].length<=8;
 const title=hasTag?`<span class="beat">${h(parts.shift())}</span><span>${h(parts.join(' · '))}</span>`:`<span>${h(s.title)}</span>`;
 return `<details open class="section" id="part-${n}" tabindex="-1"><summary>${title}</summary><div class="copy">${annotate(s.body)}</div>${src(s.sources)}</details>`;
}
function articleSources(links){
 if(!links?.length)return '';
 return `<details class="evidence"><summary>원문과 출처 <span>${links.length}건</span></summary>${src(links)}</details>`;
}
function bindJumps(){
 $$('[data-jump]').forEach(b=>b.onclick=()=>{
  const target=$('#'+b.dataset.jump);
  if(!target)return;
  if(target.tagName==='DETAILS')target.open=true;
  target.focus({preventScroll:true});
  target.scrollIntoView({block:'start'});
 });
}
function readingNav(i){
 const next=data.items[i+1],prev=data.items[i-1];
 return `<div class="bottomnav"><a href="#today">1면으로</a><a href="#contents">전체 목차</a></div>
 <div class="neighbours">${prev?`<a href="#read/${i-1}"><span>← 이전 기사</span>${h(prev.title)}</a>`:''}${next?`<a href="#read/${i+1}"><span>다음 기사 →</span>${h(next.title)}</a>`:''}</div>`;
}

function starLabel(i){return stars[itemKey(i)]?'저장 취소':'기사 저장'}
function reader(i){
 const a=data.items[i];if(!a)return '<p class="empty">기사 순서가 바뀌었습니다. <a href="./">첫 면 보기</a></p>';
 const views=a.views||[],terms=vocab(a),annotate=s=>words(s,terms);
 const actual=views.length?`<section class="debate" id="perspectives" tabindex="-1"><div class="rail"><h2>주장과 근거 비교</h2><label class="hide"><input id="hide" type="checkbox" ${get('masked',false)?'checked':''}>발언자 가리기</label></div><div class="views">${views.map(v=>`<div class="view"><h3>${annotate(v.title)}</h3><p>${annotate(v.body)}</p><p class="counter"><b>따져볼 점</b> ${annotate(v.counter)}</p><div class="identity"><b>${h(v.who)}</b>${src(v.sources)}</div></div>`).join('')}</div></section>`:'';
 const {story,steps}=readingParts(a);
 const reflection=reflectionPanel(steps,a.question,annotate);
 const parts=story.map((s,n)=>copyBlock(s,n,annotate));
 if(actual)parts.splice(Math.min(1,parts.length),0,actual);
 const sidebar=marketRail(a)+readingAid(a,terms)+articleIndex(a,story,!!reflection);
 return `<article class="reading"><div class="controls"><button id="back" class="under">← 뒤로</button><a href="#contents">전체 목차</a><button id="star" class="chip" aria-pressed="${!!stars[itemKey(i)]}">${starLabel(i)}</button></div><div class="reader-meta"><a href="#${sectionRoute(deskFor(a)[0])}">${byline(a)}</a><time datetime="${h(data.date)}">${h(data.date)}${data.id.endsWith('sample')?' · 시범판':''}</time></div><h1>${annotate(a.title)}</h1>
 <p class="deck">${annotate(a.summary)}</p>${articleSources(a.sources)}
 <div class="article-grid${sidebar?'':' no-rail'}">
 <div class="main-copy"><div class="story-sections">${parts.join('')}</div>
 ${a.next?`<aside class="follow" id="check-next" tabindex="-1"><strong>다음 확인점</strong><p>${annotate(a.next)}</p></aside>`:''}</div>
 ${sidebar?`<aside class="reading-rail" aria-label="기사 참고 자료">${sidebar}</aside>`:''}
 </div>
 ${reflection}
 <h3 class="smalltitle">관련 기사 이어 보기</h3><div class="filters wrap">${[a.topic,...(a.people||[])].map(n=>`<a class="chip" href="#search/${enc(n)}">${h(n)}</a>`).join('')}</div>${readingNav(i)}</article>`;
}
function record(i){return {i,id:data.id,date:data.date,title:data.items[i].title,topic:data.items[i].topic,stamp:Date.now()}}
function bindArticle(i){
 if(!data.items[i])return;
 bindTerms(data.items[i]);bindJumps();
 const k=itemKey(i);
 $('#back').onclick=()=>{if(history.state?.inside)history.back();else location.hash='today'};
 $('#star').onclick=()=>{if(stars[k])delete stars[k];else stars[k]=record(i);if(!put('stars',stars))alertUser('새로고침하면 이 변경 사항이 사라집니다. 브라우저의 저장 권한을 확인해 주세요.');$('#star').textContent=starLabel(i);$('#star').setAttribute('aria-pressed',!!stars[k])};
 function mask(){if($('#hide'))$$('.identity').forEach(el=>el.hidden=$('#hide').checked)}
 mask();if($('#hide'))$('#hide').onchange=()=>{mask();put('masked',$('#hide').checked)};
}

let keys=[];
const idPattern=/^\d{4}-\d{2}-\d{2}(?:-sample)?$/;
const isID=d=>typeof d==='string'&&idPattern.test(d)&&!isNaN(Date.parse(d.slice(0,10)));
function safeRef(link){
 try {
  if(typeof link!=='string'||!/^https?:\/\//i.test(link))return false;
  const u=new URL(link);
  return !!u.hostname&&!u.username&&!u.password;
 } catch{return false}
}
async function fetchJSON(path){
 const r=await fetch('./'+path+'?v=3-'+Math.floor(Date.now()/300000),{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
 if(!r.ok)throw Error(r.status===404&&path==='editions.json'?'missing-index':'fetch');
 return r.json();
}
async function getIndex(){
 if(offline&&bundled)return [sampleID];
 let rows;
 try{rows=await fetchJSON('editions.json')}
 catch(e){if(bundled&&e.message==='missing-index')return [sampleID];throw e}

 if(!Array.isArray(rows))throw Error('index');
 const ids=Array.from(new Set([...rows.filter(isID),...(bundled?[sampleID]:[])]));
 if(!ids.length)throw Error('empty');
 return ids.sort((a,b)=>b.slice(0,10).localeCompare(a.slice(0,10))||a.length-b.length);
}
const cache=new Map();
async function issue(id){
 if(!isID(id)||!keys.includes(id))throw Error('id');
 if(cache.has(id))return cache.get(id);
 const d=id===sampleID&&bundled?bundled:await fetchJSON('issues/'+id+'.json');
 if(d?.date!==id.slice(0,10)||!Array.isArray(d.items)||!d.items.length||!d.items.every(a=>a&&typeof a.title==='string'&&typeof a.topic==='string'&&typeof a.politics==='boolean'&&Array.isArray(a.sources)&&['sections','views','people'].every(k=>!a[k]||Array.isArray(a[k]))))throw Error('body');
 const entry={...d,id};
 if(cache.size>=26)cache.delete(cache.keys().next().value);
 cache.set(id,entry);return entry;
}
function localList(){
 const rows=Object.values(stars).filter(x=>x&&keys.includes(x.id)&&Number.isInteger(x.i)&&x.i>=0).sort((a,b)=>b.stamp-a.stamp);
 return `<p class="muted savedhint">이 브라우저에서 직접 저장한 기사만 보여요. 다른 기기에는 동기화되지 않습니다.</p>`+
 (rows.map(a=>`<a class="saved" href="${itemHref(a.i,a.id)}"><div class="by"><span class="tag">${h(a.topic)}</span><span>${h(a.date)}${a.id.endsWith('-sample')?' · 시범판':''}</span></div><h3>${h(a.title)}</h3></a>`).join('')||'<p class="empty">기사 상단에서 ‘기사 저장’을 누르면 여기에 모입니다.</p>');
}
function archive(keyword='',saved=false){
 const suggestions=[...new Set(data.items.filter(a=>a.politics).flatMap(a=>[a.topic,...(a.people||[]).slice(0,1)]))].slice(0,6);
 return `<div class="short">${rail('뉴스 보관함')}<form class="search" id="lookup" role="search"><input type="search" maxlength="90" name="q" aria-label="인물, 쟁점 또는 본문 검색" value="${h(keyword)}" placeholder="인물, 쟁점 또는 본문 검색"><button class="primary">검색</button></form>
 <div class="filters wrap">${suggestions.map(n=>`<a class="chip" href="#search/${enc(n)}">${h(n)}</a>`).join('')}</div>
 <div class="tabs"><a class="${saved?'':'sel'}" href="#archive">${keyword?'검색 결과':'날짜별 기록'}</a><a class="${saved?'sel':''}" href="#saved">저장한 기사 ${Object.keys(stars).length}</a></div>
 ${saved?localList():'<div id="results" aria-live="polite"><p class="loading">보관함을 열고 있습니다.</p></div>'}</div>`;
}
const norm=s=>String(s).normalize('NFC').toLowerCase().replace(/\s+/g,'');
function matches(a,t){
 const words=[a.desk,a.easy,...vocab(a).flat(),a.category,a.topic,...(a.people||[]),a.title,a.summary,a.next,a.question,...[...(a.sections||[]),...(a.views||[])].flatMap(b=>[b.title,b.who,b.body,b.counter])];
 return words.some(s=>s&&norm(s).includes(t));
}
function group(r,term){
 const items=r.items.map((a,i)=>({...a,i})).filter(a=>!term||matches(a,term));
 if(!items.length)return '';
 return `<details class="group" ${term?'open':''}><summary><span>${h(fmt(r.date))}${r.id.endsWith('-sample')?' · 시범판':''}</span><b>${items.length}건</b></summary><a class="issueLink" href="?date=${enc(r.id)}#today">이날의 1면</a><a class="issueLink" href="?date=${enc(r.id)}#contents">전체 목차</a>${items.map(a=>`<a class="result" href="${itemHref(a.i,r.id)}">${tag(a)}<h3>${h(a.title)}</h3>${term?`<p>${h(a.summary)}</p>`:''}</a>`).join('')}</details>`;
}
async function find(term,renderID,pos=0){
 const res=$('#results');if(!res)return;
 const slice=keys.slice(pos,pos+12);
 const chunk=await Promise.allSettled(slice.map(issue));
 if(renderID!==seq)return;
 if(!pos)res.innerHTML='';
 const next=pos+slice.length;
 let parts=chunk.map((row,i)=>row.status==='fulfilled'?group(row.value,norm(term)):`<p class="muted">${h(slice[i])} 판을 불러오지 못했습니다. <a class="under" href="?date=${enc(slice[i])}">다시 열기</a></p>`).join('');
 if(!parts&&next<keys.length)parts=`<p class="muted">${h(slice[0].slice(0,10))}부터 ${h(slice.at(-1).slice(0,10))}까지 검색 결과가 없습니다.</p>`;
 res.insertAdjacentHTML('beforeend',parts);
 if(next<keys.length){
  res.insertAdjacentHTML('beforeend',`<button class="secondary" id="more">${term?'이전 날짜에서도 검색':'이전 날짜 더 보기'}</button>`);
  $('#more').onclick=()=>{$('#more').remove();find(term,renderID,next)};
 }
 if(!res.children.length)res.innerHTML='<p class="empty">일치하는 기사가 없습니다. 다른 이름이나 주제어로 검색해 보세요.</p>';
}
function route(){
 let [tab,arg='']=location.hash.slice(1).split('/');
 if(!['read','today','contents','desk','politics','news','archive','saved','search'].includes(tab))tab='today';
 let term='';if(tab==='search')try{term=decodeURIComponent(arg).trim().slice(0,90)}catch{}
 const i=/^\d{1,5}$/.test(arg)?Number(arg):-1;
 if(tab==='desk'&&!sectionsOfPaper.some(([id])=>arg===id))tab='contents';
 return {tab,term,i,arg};
}
function render(){
 if(!data)return;
 const rid=++seq;
 const {tab,term,i,arg}=route();
 setNavigation(tab,arg,i);
 document.title=tab==='read'&&data.items[i]?data.items[i].title+' · JD Times · Share Journal':'JD Times · Share Journal · '+data.date+(data.id.endsWith('-sample')?' 시범판':'');
 root.innerHTML=tab==='read'?reader(i):tab==='contents'?contents():tab==='desk'?listing(arg==='politics',arg):tab==='politics'?listing(true):tab==='news'?listing(false):['search','archive','saved'].includes(tab)?archive(term,tab==='saved'):home();
 syncMast(tab);
 if(offline)for(const a of $$('a[href="./"]'))a.href='?';
 window.scrollTo(0,0);
 if(tab==='read')bindArticle(i);
 $$('[data-filter]').forEach(b=>b.onclick=()=>{$$('[data-filter]').forEach(t=>t.setAttribute('aria-pressed',t===b));$$('[data-cat]').forEach(t=>t.hidden=b.dataset.filter!=='전체'&&b.dataset.filter!==t.dataset.cat)});
 if($('#lookup')){
  const input=$('#lookup input');
  if(tab==='search'&&!term)input.focus();
  $('#lookup').onsubmit=e=>{e.preventDefault();location.hash=input.value.trim()?'search/'+enc(input.value.trim()):'archive'};
  if(tab!=='saved')find(term,rid);
 }
}
root.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#read/"]');
 if(!a||e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
 e.preventDefault();history.pushState({inside:true},'',a.getAttribute('href'));render();
});
function publicLink(){
 const u=new URL('./',location.href);
 if(offline)return '';
 if(!data)return u.href;
 const {tab,i,arg}=route();
 if(tab==='read'&&data.items[i])return new URL(itemHref(i),u).href;
 if(!['today','contents','desk','news','politics','archive'].includes(tab))return u.href;
 if(qp.has('date')&&tab!=='archive')u.searchParams.set('date',data.id);
 if(tab!=='today')u.hash=tab==='desk'?sectionRoute(arg):tab;
 return u.href;
}
$('#share').onclick=async()=>{
 if(offline)return;
 const url=publicLink();
 try{await navigator.clipboard.writeText(url);alertUser(['search','saved'].includes(route().tab)?'최신판 링크를 복사했어요.':'링크를 복사했어요.')}catch{
  const box=$('#copybox'),input=$('#copybox input');
  input.value=url;
  if(box.showModal)box.showModal();else box.setAttribute('open','');
  input.focus();input.select();
 }
};
$('.skip').onclick=e=>{e.preventDefault();root.focus();root.scrollIntoView()};
$('#skip-link').onclick=e=>{e.preventDefault();root.focus();root.scrollIntoView({block:'start'})};
async function start(){
 try{
  keys=await getIndex();
  const requested=qp.get('date')||keys[0];
  if(!keys.includes(requested)){root.innerHTML='<div class="empty"><h2>이 날짜의 신문을 찾을 수 없습니다</h2><a class="primary" href="./#archive">보관함 보기</a></div>';return}
  data=await issue(requested);
  window.addEventListener('hashchange',render);render();
 }catch{
  root.innerHTML='<div class="empty"><h2>신문을 열지 못했습니다</h2><p>잠시 후 다시 열어 주세요.</p><a class="primary" href="./">최신판 다시 열기</a></div>';
 }
}
let checking=false,lastCheck=Date.now();
async function checkLatest(){
 if(offline||!data||document.hidden||checking||qp.has('date')||route().tab!=='today'||Date.now()-lastCheck<60000)return;
 checking=true;
 try{
  const current=await getIndex();lastCheck=Date.now();
  if(current[0]!==keys[0]){
   if(route().tab==='today'&&window.scrollY<45)location.reload();
   else if(!$('#fresh'))root.insertAdjacentHTML('afterbegin','<p id="fresh" class="follow"><a href="./" class="under">새 신문이 나왔어요. 최신판 보기</a></p>');
  }
 }catch{}finally{checking=false}
}
window.addEventListener('pageshow',checkLatest);
document.addEventListener('visibilitychange',checkLatest);
setInterval(checkLatest,300000);
start();


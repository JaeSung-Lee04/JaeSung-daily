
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
function marketRibbon(){
 if(!Array.isArray(data.markets))return '';
 const seen=new Set(),rows=data.markets.filter(m=>{
  if(!m||!['name','value','change','asof','url','source'].every(k=>typeof m[k]==='string'&&m[k].trim())||seen.has(m.name))return false;
  try{const u=new URL(m.url);if(u.username||u.password||u.protocol!=='https:')return false}catch{return false}
  seen.add(m.name);return true;
 }).slice(0,6);
 if(!rows.length)return '';
 return `<section class="markets" aria-label="시장 마감 수치와 출처"><h2>시장 마감<small>전 거래일 대비</small></h2><div class="quotes" tabindex="0" role="group" aria-label="지표별 원문 보기">${rows.map(m=>{
  const cls=/^[+▲]/.test(m.change)?'rise':/^[-−▼]/.test(m.change)?'fall':'flat';
  return `<a class="quote" href="${h(m.url)}" rel="noreferrer noopener" target="_blank" title="${h(m.source)} 원문 보기"><span>${h(m.name)} <small>${h(m.asof)}</small></span><span><strong>${h(m.value)}</strong> <b class="${cls}">${h(m.change)}</b></span><span class="visually-hidden">${h(m.source)} 원문, 새 창</span></a>`;
 }).join('')}</div></section>`;
}
function byline(a){
 const name=deskFor(a)[1],views=(a.views||[]).length;
 return `<div class="by"><span class="tag">${name}</span>${a.category&&a.category!==name&&!name.split('·').includes(a.category)?`<span>${h(a.category)}</span>`:''}<span>${readTime(a)}</span>${views?`<span>관점 ${views}개</span>`:''}</div>`;
}

function art(a){
 const code=deskFor(a)[0],bank=/한국은행|중앙은행|기준금리|회사채/.test(a.topic);
 const paper='#fff3d9',ink='#182d3c',blue='#496579',orange='#d8542a';
 const repeat=(count,fn)=>Array.from({length:count},(_,i)=>fn(i)).join('');
 const sky=repeat(25,i=>`<path d="M0 ${10+i*9}h560" stroke="${blue}" stroke-opacity=".23" stroke-width="${.5+i*.034}"/>`);
 const town=repeat(18,i=>{
  const height=[120,174,137,92,128,71,143,194,92,85,107,128,92,111,87,178,148,102][i];
  return `<g transform="translate(${i*33-15},${341-height})"><path d="M6 0h24v${height}H6zM0 8h33v${height}H0z" fill="${i%3?blue:ink}"/><path fill="url(#ink-window)" d="M3 10h23v${height}H3z"/><path d="M2 4h25M5 6v${height}" stroke="${paper}" stroke-opacity=".64"/></g>`;
 });
 const scene=`<rect width="560" height="360" fill="#f6ead3"/>${sky}
 <circle cx="398" cy="111" r="84" fill="${orange}"/>
 <path d="M0 169l65-28 21 1 36-14 32 15 29-2 34 17 26 15 87 12 74-22 55-31 24 8 24-6 53-21v134H0Z" fill="#b1bdba"/>
 <path d="M0 170l69-26 14 3 37-15-36 26-43 9 M560 116l-60 37-31 2-59 17 51-36 20 9 28-6" fill="${paper}"/>
 <path d="M0 216l54-29 39 11 62-23 35 21 146 5 48-25 25 9 50-12 28-15 38-8 35 15v128H0Z" fill="#7f969b"/>
 <g opacity=".88">${town}</g><path d="M0 338h560v22H0z" fill="${ink}"/>`;
 const defs=`<defs><pattern id="ink-window" width="7" height="9" patternUnits="userSpaceOnUse"><path d="M0 1h3v4H0Z" fill="${paper}" opacity=".64"/></pattern>
 <pattern id="etch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V4" stroke="${ink}" stroke-width="1.6"/></pattern>
 <pattern id="bricks" width="25" height="14" patternUnits="userSpaceOnUse"><path d="M0 0h25M0 7h25M3 0v7m12 0v7" fill="none" stroke="${paper}" stroke-opacity=".5"/></pattern></defs>`;
 const civic=(dome)=>{
  const columns=repeat(8,i=>`<g transform="translate(${103+46*i},180)"><path d="M0 0h32v6H0zM3 7h26v5H3zM7 13h18l2 111H5zM3 125h26v5H3zM0 131h32v5H0Z" fill="${paper}"/>
  <path d="M19 13h6l2 111h-8zM3 7h26v3H3zM3 125h26v3H3z" fill="#83959a"/>
  <path d="M10 16 9 120m5-104v104m4-104v104m4-104 1 104" stroke="${blue}" stroke-width="1.2"/></g>`);
  const crown=dome?`<g stroke="${ink}" fill="${blue}"><path d="M161 143a119 98 0 0 1 238 0Z" stroke-width="3"/>
  <path d="M180 142a100 96 0 0 1 100-96c-34 13-57 50-57 96M255 142q0-69 25-96" fill="${paper}"/>
  ${repeat(11,i=>`<path d="M280 46Q${280+(i-5)*23} 62 ${280+(i-5)*23} 142" stroke-width="2" fill="none"/>`)}
  <path d="M266 43h28v6h-28zM280 41V12l24 7-24 7" fill="${orange}"/></g>`:`<path d="M72 143 280 47l208 96v11H72Z" fill="${ink}"/>
  <path d="M83 143 280 54l197 89z" fill="${paper}"/><path d="M104 139 280 62l176 77Z" fill="${blue}"/>
  <path d="M109 139 280 63l171 76Z" fill="url(#etch)"/><path d="M119 137 280 66l161 71Z" fill="none" stroke="${paper}" stroke-width="2"/>
  <circle cx="280" cy="108" r="23" stroke="${paper}" stroke-width="3" fill="${ink}"/><path d="M267 98l7 20 6-18 6 18 7-20m-28 6h30m-30 5h30" stroke="${paper}" stroke-width="2.5" fill="none"/>`;
  return `${crown}<path d="M65 145h430v9H65zM77 154h406v24H77zM92 178h376v141H92z" fill="${ink}"/>
  <path d="M68 150h424M82 157h396M85 171h390M82 176h396" stroke="${paper}" stroke-width="2"/>
  <path d="M87 164h385" stroke="${paper}" stroke-width="7" stroke-dasharray="4 4"/>
  <path d="M93 185h374v130H93z" fill="url(#bricks)"/>
  ${repeat(7,i=>`<path d="M${137+i*46} 314v-73a5 5 0 0 1 10 0v73z" fill="${ink}"/>`)}
  ${columns}<path d="M64 317h432v10H64zM49 327h462v10H49zM31 337h498v10H31zM0 347h560v13H0z" fill="${ink}"/>
  <path d="M65 319h430M50 329h460M32 339h496M6 349h548" stroke="${paper}" stroke-width="3"/>`;
 };
 const network=`<g fill="none" stroke="${ink}" stroke-width="4">${repeat(4,i=>`<g transform="rotate(${i*90} 280 192)">${repeat(6,k=>`<path d="M${220+24*k} 101V73l${k<3?-22:22}-18V38"/><circle cx="${220+24*k+(k<3?-22:22)}" cy="33" r="5" fill="${paper}"/>`)}</g>`)}</g>
 <rect x="178" y="90" width="204" height="204" rx="9" fill="${ink}"/><rect x="186" y="98" width="188" height="188" rx="5" fill="none" stroke="${paper}" stroke-width="2"/>
 <path d="M218 130h124v124H218Z" fill="${blue}" stroke="${paper}" stroke-width="5"/><path d="M224 136h112v112H224Z" fill="url(#etch)"/><path d="M225 205h68v-68m-49 0v67m54-28h37m-60 34v38" stroke="${paper}" fill="none" stroke-width="3"/>`;
 const globe=`<g transform="rotate(-20 280 181)" stroke="${paper}" fill="none" stroke-width="2.8"><circle cx="280" cy="181" r="144" fill="${ink}"/>
 ${repeat(4,i=>`<ellipse cx="280" cy="181" rx="${32*(i+1)}" ry="144"/>`)}
 <path d="M136 181h288M141 140q139-25 278 0M141 222q139 25 278 0M165 95q115-32 230 0M165 267q115 32 230 0"/>
 <ellipse cx="280" cy="181" rx="224" ry="45" stroke="${orange}" stroke-width="6"/><circle fill="${orange}" cx="342" cy="138" r="10"/></g>`;
 const feature=bank||code==='economy'||code==='markets'?civic(false):code==='politics'?civic(true):code==='industry'?network:code==='world'?globe:'';
 return `<svg class="art" viewBox="0 0 560 360" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">${defs}${scene}${feature}<g stroke="${ink}" stroke-width="2" fill="none"><path d="M33 59q9-5 17 5 4-11 15-8m10-18q8-4 14 5 3-10 13-7m-7 45q6-4 13 3 4-9 12-6"/></g></svg>`;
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
 <p>경제와 금융시장의 구분은 <a href="https://www.wsj.com/economy" target="_blank" rel="noopener noreferrer">WSJ 경제</a>와 <a href="https://www.wsj.com/finance" target="_blank" rel="noopener noreferrer">금융·시장</a>, 지표와 산업 구분은 <a href="https://www.bloomberg.com/asia" target="_blank" rel="noopener noreferrer">Bloomberg</a>, 1면과 분야별 목차는 <a href="https://www.mk.co.kr/today-paper/" target="_blank" rel="noopener noreferrer">매일경제 지면</a>을 참고했습니다. 아래 여덟 분야는 재성 Daily가 정한 편집 기준입니다. 그날 기사가 있는 분야만 목차에 표시합니다.</p>
 <dl>${sectionsOfPaper.map(([id,label])=>`<dt>${label}</dt><dd>${deskCriteria[id]}</dd>`).join('')}</dl></details>`;
}
function card(i,lead=false){
 const a=data.items[i];
 if(!lead)return `<a class="story" href="#read/${i}">${byline(a)}<h3>${h(a.title)}</h3><p>${keyline(a)}</p></a>`;
 return `<a class="story lead" href="#read/${i}"><div class="lead-head">${byline(a)}<h2>${h(a.title)}</h2></div>
 <div class="plate">${art(a)}</div><div class="lead-summary"><p>${keyline(a)}</p>
 <span class="read-more">${a.views?.length?'근거와 반론 비교':'기사 읽기'} <span aria-hidden="true">→</span></span></div></a>`;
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
 return data.follow?`<aside class="follow"><strong>${data.id.endsWith('sample')?'자료 기준':'후속 소식과 일정'}</strong><p>${h(data.follow)}</p></aside>`:'';
}
function home(){
 const n=data.items.length,top=Math.min(6,n);
 return stamp()+marketRibbon()+`<div class="page-name"><h1>1면 <small>주요 기사 ${top}건</small></h1><a href="#contents">전체 목차 <b>${n}건</b> <span aria-hidden="true">→</span></a></div>
 <div class="front${n<2?' solo':''}">${card(0,true)}${n>1?`<div class="side">${data.items.slice(1,3).map((_,i)=>card(i+1)).join('')}</div>`:''}</div>
 ${n>3?`<div class="trio">${data.items.slice(3,6).map((_,i)=>card(i+3)).join('')}</div>`:''}`+followUp()+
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
function articleIndex(a){
 const pieces=(a.sections||[]).map((s,i)=>['part-'+i,s.title]);
 if(a.views?.length)pieces.splice(Math.min(1,pieces.length),0,['perspectives','주장과 근거 비교']);
 if(!pieces.length)return '';
 pieces.push(['check-next','다음 확인점']);
 return `<details class="article-index"><summary>기사 안 목차</summary><div>${pieces.map(([id,label],n)=>`<button type="button" data-jump="${id}"><b>${numberLabel(n+1)}</b>${h(label)}</button>`).join('')}</div></details>`;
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
 const block=(s,n)=>`<details class="section" id="part-${n}" tabindex="-1" ${n===0?'open':''}><summary>${h(s.title)}</summary><div class="copy">${annotate(s.body)}</div>${src(s.sources)}</details>`;
 const actual=views.length?`<section class="debate" id="perspectives" tabindex="-1"><div class="rail"><h2>주장과 근거 비교</h2><label class="hide"><input id="hide" type="checkbox" ${get('masked',false)?'checked':''}>발언자 가리기</label></div><div class="views">${views.map(v=>`<div class="view"><h3>${annotate(v.title)}</h3><p>${annotate(v.body)}</p><p class="counter"><b>따져볼 점</b> ${annotate(v.counter)}</p><div class="identity"><b>${h(v.who)}</b>${src(v.sources)}</div></div>`).join('')}</div></section>`:'';
 return `<article class="reading"><div class="controls"><button id="back" class="under">← 뒤로</button><a href="#contents">전체 목차</a><button id="star" class="chip" aria-pressed="${!!stars[itemKey(i)]}">${starLabel(i)}</button></div><div class="reader-meta"><a href="#${sectionRoute(deskFor(a)[0])}">${byline(a)}</a><time datetime="${h(data.date)}">${h(data.date)}${data.id.endsWith('sample')?' · 시범판':''}</time></div><h1>${annotate(a.title)}</h1>${readingAid(a,terms)}${articleIndex(a)}<p class="deck">${annotate(a.summary)}</p>${src(a.sources)}<div class="expands">${(a.sections||[]).slice(0,1).map(s=>block(s,0)).join('')}</div>${actual}<div class="expands">${(a.sections||[]).slice(1).map((s,n)=>block(s,n+1)).join('')}</div>
 <aside class="follow" id="check-next" tabindex="-1"><strong>다음 확인점</strong><p>${annotate(a.next)}</p></aside><h3 class="smalltitle">관련 기사 이어 보기</h3><div class="filters wrap">${[a.topic,...(a.people||[])].map(n=>`<a class="chip" href="#search/${enc(n)}">${h(n)}</a>`).join('')}</div>${a.question?`<aside class="reflect"><b>생각해 볼 질문</b><p>${annotate(a.question)}</p></aside>`:""}${readingNav(i)}</article>`;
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
 document.title=tab==='read'&&data.items[i]?data.items[i].title+' · 재성 Daily · Share Journal':'재성 Daily · Share Journal · '+data.date+(data.id.endsWith('-sample')?' 시범판':'');
 root.innerHTML=tab==='read'?reader(i):tab==='contents'?contents():tab==='desk'?listing(arg==='politics',arg):tab==='politics'?listing(true):tab==='news'?listing(false):['search','archive','saved'].includes(tab)?archive(term,tab==='saved'):home();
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


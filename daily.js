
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
const tag=x=>`<span class="tag">${h(x.category)}</span>`;
const stamp=()=>`<div class="stamp"><time>${fmt(data.date)}</time><span>${h(data.asof)}${data.id!==keys[0]?'　<a class="under" href="./">최신판 보기</a>':''}</span></div>`;
function rail(t,caption=''){return `<div class="rail"><h2>${h(t)}</h2>${caption?`<span>${h(caption)}</span>`:''}</div>`}
function art(bank){
 const pillar=Array.from({length:7},(_,i)=>`<g transform="translate(${141+i*39},0)"><path d="M0 110h22v6H0zm3 7h16v60H3zm-3 61h22v6H0z" fill="#fcf4dc"/><path d="M6 117v60m4-60v60m4-60v60" stroke="#527e77" stroke-width="2"/></g>`).join('');
 return `<svg class="art" viewBox="0 0 510 215" role="img" aria-label="${bank?'해가 떠오르는 도시와 은행 건물':'아침 해와 도시 전경을 그린 삽화'}" preserveAspectRatio="xMidYMid slice"><defs><pattern id="s" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 5 5 0" stroke="#0a413f" stroke-width="1" opacity=".22"/></pattern><pattern id="w" width="9" height="12" patternUnits="userSpaceOnUse"><rect x="2" y="3" width="3" height="5" fill="#daece3" opacity=".5"/></pattern></defs><path fill="#e3efe7" d="M0 0h510v215H0z"/><circle cx="366" cy="84" r="68" fill="#ee6836"/><path stroke="#faf8e9" stroke-width="3" d="M0 51h137m-92 9h153m215 23h97M245 39h99"/><path d="M0 112q80-75 173-4t180-6q80-64 157-6v119H0" fill="#94bcb0"/><path fill="#55867d" d="M0 136h30v-22h19V83h30v80h15v-54h39V91h27v35h39V69h30v61h30v-27h67v60h54v-38h36v23h18V74h31v61h13v-32h17v39h15v73H0"/><path fill="url(#w)" d="M0 136h30v-22h19V83h30v80h15v-54h39V91h27v35h39V69h30v61h30v-27h67v60h54v-38h36v23h18V74h31v61h13v-32h17v39h15v73H0"/>
 <path d="M0 215v-53c72-32 138-7 219 21 87 31 157-73 291-24v56z" fill="#23564f"/><path d="M0 191h510v24H0z" fill="url(#s)"/>
 ${bank?`<path d="M109 99 264 35 421 99v9H109Z" fill="#142f31"/><path fill="#fdf7dc" d="M120 98 264 43l145 55H120Z"/><path d="m147 93 117-43 118 43" fill="url(#s)"/><circle cx="264" cy="76" r="12" fill="#1c4d48"/><path d="M264 68v9l6 3" stroke="#f9efdc" stroke-width="2" fill="none"/><rect x="132" y="108" width="264" height="80" fill="#1d403f"/>${pillar}<path fill="#f8efd9" d="M126 185h278v6H126zm-9 8h296v6H117zm-12 8h319v7H105z"/>`:''}
 <path d="M0 207h510v8H0z" fill="#102e32"/><path d="M68 41q8-5 17 5 5-11 15-8m-1-14q6-3 12 4 4-8 11-6" stroke="#183e3d" stroke-width="2" fill="none"/></svg>`
}

// Editorial text is always plain text. Topic buttons are only inserted outside links.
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


function card(i,lead=false){
 const a=data.items[i];
 return `<a class="story${lead?' lead':''}" href="#read/${i}">${lead?art(a.topic.includes('한국은행')):''}<div class="by">${tag(a)}${a.politics?'<span>정치 쟁점</span>':''}${stars[itemKey(i)]?'<span class="marked">저장함</span>':''}</div><h3>${h(a.title)}</h3><p>${keyline(a)}</p></a>`;
}
function home(){
 const n=data.items.length,top=Math.min(6,n),politics=data.items.filter(x=>x.politics).length;
 return stamp()+`<div class="front"><div>${card(0,true)}</div><div class="side">${data.items.slice(1,4).map((a,i)=>card(i+1)).join('')}</div></div>`+
 (top>4?`<div class="duo">${data.items.slice(4,6).map((a,i)=>card(i+4)).join('')}</div>`:'')+
 (data.follow?`<aside class="follow"><strong>${data.id.endsWith('sample')?'자료 기준':'이어 본 소식'}</strong><p>${h(data.follow)}</p></aside>`:'')+
 rail('더 읽기')+`<div class="shelf"><a href="#politics"><b>정치 쟁점 ${politics}건</b><span>발언 맥락과 서로 다른 근거</span></a><a href="#news"><b>분야별 기사 ${n-politics}건</b><span>경제부터 국제 소식까지</span></a><a href="#archive"><b>지난 기사 찾기</b><span>인물과 쟁점의 흐름</span></a></div>`;
}
function listing(politics){
 const arr=data.items.map((a,i)=>({...a,i})).filter(a=>!!a.politics===politics);
 const cats=['전체',...new Set(arr.map(a=>a.category))];
 return stamp()+rail(politics?'정치 쟁점':'분야별 뉴스',arr.length+'건')+
 `<div class="filters">${cats.map((t,i)=>`<button class="chip" data-filter="${h(t)}" aria-pressed="${!i}">${h(t)}</button>`).join('')}</div><div class="list">${arr.map(t=>`<div data-cat="${h(t.category)}">${card(t.i)}</div>`).join('')||'<p class="empty">이 판에 실린 기사가 없습니다.</p>'}</div>`;
}
function starLabel(i){return stars[itemKey(i)]?'저장 취소':'기사 저장'}
function reader(i){
 const a=data.items[i];if(!a)return '<p class="empty">기사 순서가 바뀌었습니다. <a href="./">첫 면 보기</a></p>';
 const views=a.views||[],terms=vocab(a),annotate=s=>words(s,terms);
 const block=(s,first=false)=>`<details class="section" ${first?'open':''}><summary>${h(s.title)}</summary><div class="copy">${annotate(s.body)}</div>${src(s.sources)}</details>`;
 const actual=views.length?`<section class="debate"><div class="rail"><h2>주장과 근거 비교</h2><label class="hide"><input id="hide" type="checkbox" ${get('masked',false)?'checked':''}>발언자 가리기</label></div><div class="views">${views.map(v=>`<div class="view"><h3>${annotate(v.title)}</h3><p>${annotate(v.body)}</p><p class="counter"><b>따져볼 점</b> ${annotate(v.counter)}</p><div class="identity"><b>${h(v.who)}</b>${src(v.sources)}</div></div>`).join('')}</div></section>`:'';
 return `<article class="reading"><div class="controls"><button id="back" class="under">목록으로</button><button id="star" class="chip" aria-pressed="${!!stars[itemKey(i)]}">${starLabel(i)}</button></div><div class="by">${tag(a)}<span>${h(data.date)}${data.id.endsWith('sample')?' · 시범판':''}</span></div><h1>${annotate(a.title)}</h1>${readingAid(a,terms)}<p class="deck">${annotate(a.summary)}</p>${src(a.sources)}<div class="expands">${(a.sections||[]).slice(0,1).map(s=>block(s,true)).join('')}</div>${actual}<div class="expands">${(a.sections||[]).slice(1).map(s=>block(s)).join('')}</div>
 <aside class="follow"><strong>다음 확인점</strong><p>${annotate(a.next)}</p></aside><h3 class="smalltitle">관련 기사 이어 보기</h3><div class="filters wrap">${[a.topic,...(a.people||[])].map(n=>`<a class="chip" href="#search/${enc(n)}">${h(n)}</a>`).join('')}</div>${a.question?`<aside class="reflect"><b>생각해 볼 질문</b><p>${annotate(a.question)}</p></aside>`:""}<div class="bottomnav"><a href="#today">첫 면 보기</a>${i+1<data.items.length?`<a href="#read/${i+1}">다음 기사</a>`:''}</div></article>`;
}
function record(i){return {i,id:data.id,date:data.date,title:data.items[i].title,topic:data.items[i].topic,stamp:Date.now()}}
function bindArticle(i){
 if(!data.items[i])return;
 bindTerms(data.items[i]);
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
 const r=await fetch('./'+path+'?v=2-'+Math.floor(Date.now()/300000),{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'});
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
 const words=[a.easy,...vocab(a).flat(),a.category,a.topic,...(a.people||[]),a.title,a.summary,a.next,a.question,...[...(a.sections||[]),...(a.views||[])].flatMap(b=>[b.title,b.who,b.body,b.counter])];
 return words.some(s=>s&&norm(s).includes(t));
}
function group(r,term){
 const items=r.items.map((a,i)=>({...a,i})).filter(a=>!term||matches(a,term));
 if(!items.length)return '';
 return `<details class="group" ${term?'open':''}><summary><span>${h(fmt(r.date))}${r.id.endsWith('-sample')?' · 시범판':''}</span><b>${items.length}건</b></summary><a class="issueLink" href="?date=${enc(r.id)}#today">이날의 첫 면 보기</a>${items.map(a=>`<a class="result" href="${itemHref(a.i,r.id)}">${tag(a)}<h3>${h(a.title)}</h3>${term?`<p>${h(a.summary)}</p>`:''}</a>`).join('')}</details>`;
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
 if(!['read','today','politics','news','archive','saved','search'].includes(tab))tab='today';
 let term='';if(tab==='search')try{term=decodeURIComponent(arg).trim().slice(0,90)}catch{}
 const i=/^\d{1,5}$/.test(arg)?Number(arg):-1;
 return {tab,term,i};
}
function render(){
 if(!data)return;
 const rid=++seq;
 const {tab,term,i}=route();
 const active=tab==='read'?(data.items[i]?.politics?'politics':'news'):tab==='search'?'archive':tab;
 for(const a of $$('[data-tab]')){
  if(active===a.dataset.tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  a.href=a.dataset.tab==='today'&&qp.has('date')?'./':'#'+a.dataset.tab;
 }
 document.title=tab==='read'&&data.items[i]?data.items[i].title+' · 재성 Daily · Share Journal':'재성 Daily · Share Journal · '+data.date+(data.id.endsWith('-sample')?' 시범판':'');
 root.innerHTML=tab==='read'?reader(i):tab==='politics'?listing(true):tab==='news'?listing(false):['search','archive','saved'].includes(tab)?archive(term,tab==='saved'):home();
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
 const {tab,i}=route();
 if(tab==='read'&&data.items[i])return new URL(itemHref(i),u).href;
 if(!['today','news','politics','archive'].includes(tab))return u.href;
 if(qp.has('date')&&tab!=='archive')u.searchParams.set('date',data.id);
 if(tab!=='today')u.hash=tab;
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


(function(){
'use strict';
const STORE='https://play.google.com/store/apps/details?id=io.github.jeiskwon.playzip';
const BASE='https://jeiskwon.github.io/playzip/saju/';
const ART='https://jeiskwon.github.io/playzip/share-art/saju/';
const readers={lumi:'루미',nova:'노바',jeong:'정연'};
function clip(x,n){return typeof x==='string'?x.trim().slice(0,n):'';}
window.playzipAppLink=function(kind){
 const target=BASE+(kind==='tojeong'?'#tojeong':'');
 return 'intent://open?url='+encodeURIComponent(target)+'#Intent;scheme=playzip;package=io.github.jeiskwon.playzip;S.browser_fallback_url='+encodeURIComponent(STORE)+';end';
};
function node(parent,tag,value,cls){const e=document.createElement(tag);if(value)e.textContent=value;if(cls)e.className=cls;parent.appendChild(e);return e;}
function decode(raw){if(!raw||raw.length>12000)throw Error('invalid result');let s=raw.replace(/ /g,'+').replace(/-/g,'+').replace(/_/g,'/');s+='='.repeat((4-s.length%4)%4);return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(s),c=>c.charCodeAt(0))));}
function months(v){return Array.isArray(v)?[...new Set(v.filter(n=>Number.isInteger(n)&&n>=1&&n<=12))].slice(0,4).map(n=>n+'월').join(' · '):'';}
function art(parent,reader){const img=node(parent,'img','','portrait');img.src=ART+reader+'-v2.jpg';img.alt=readers[reader];img.width=600;img.height=600;}
function actions(parent,kind){
 const group=node(parent,'div','','actions');
 const link=node(group,'a',kind==='tojeong'?'나도 토정비결 보기':'나도 사주 보기','primary');
 link.href=/Android/i.test(navigator.userAgent)?window.playzipAppLink(kind):STORE;
 const store=node(group,'a','Google Play에서 설치하기','secondary');store.href=STORE;
 node(group,'p','앱이 설치되어 있으면 해당 운세 메뉴로 이동합니다. 브라우저에서 앱 실행이 차단되면 Google Play 링크를 이용하세요.','hint');
}
window.renderPlayzipShared=function(){
 const params=new URLSearchParams(location.hash.slice(1)), isTojeong=params.has('tojeong'), raw=params.get(isTojeong?'tojeong':'s'), kind=isTojeong?'tojeong':'saju';
 const host=document.getElementById('result');
 host.replaceChildren();
 host.className='shell '+(isTojeong?'tojeong':'saju');
 node(host,'div','운명코드 · '+(isTojeong?'신년 토정비결':'친구가 공유한 사주'),'eyebrow');
 let d;
 if(raw){try{d=decode(raw);if(d.v!==1|| (isTojeong?(d.kind!=='tojeong'||!Number.isInteger(d.year)||d.year<1900||d.year>2200||!clip(d.headline,60)):(!Object.hasOwn(readers,d.reader)||!Array.isArray(d.lines)||d.lines.length!==3)))throw Error('invalid result');}catch(_){d=null;node(host,'p','공유 결과를 읽을 수 없습니다. 보낸 사람에게 새 링크를 요청하거나 앱에서 직접 확인하세요.','notice');}}
 if(isTojeong){
  const hero=node(host,'section','','fortune-hero');
  node(hero,'div','新年 · 運勢','seal');
  node(hero,'p',d?String(d.year)+'년 신년 토정비결':'신년 토정비결','hero-kicker');
  art(hero,'jeong');
  node(hero,'h1',d?clip(d.headline,60):'새해의 흐름을 읽다');
  node(hero,'p',d?'친구가 공유한 올해의 운세':'운명코드에서 나만의 신년 운세를 확인하세요.','hero-caption');
  if(d){
   const summary=node(host,'section','','panel');node(summary,'h2','올해의 총평');node(summary,'p',clip(d.summary,150));
   const monthGrid=node(host,'div','','month-grid');
   for(const [label,value,cls] of [['행운의 달',months(d.luckyMonths),'lucky'],['주의할 달',months(d.cautionMonths),'caution']]){
    if(!value)continue;const c=node(monthGrid,'section','','panel '+cls);node(c,'h2',label);node(c,'p',value);
   }
   if(clip(d.phrase,90)){const quote=node(host,'section','','panel quote');node(quote,'h2','올해의 한마디');node(quote,'p',clip(d.phrase,90));}
  }
 }else if(d){
  art(host,d.reader);node(host,'h1',clip(d.title,250));node(host,'p','공유한 사람이 받은 핵심 해석이에요.','hint');
  const section=node(host,'section','','panel');const ul=node(section,'ul');d.lines.forEach(x=>node(ul,'li',clip(x,2500)));
  const action=node(host,'section','','panel');node(action,'h2','오늘 해볼 한 가지');node(action,'p',clip(d.action,2500));
  if(clip(d.detail,2500)){const more=node(host,'details','','panel');node(more,'summary','해석 더 보기');node(more,'p',clip(d.detail,2500));}
 }else{
  art(host,'lumi');node(host,'h1','오늘의 나를 세 가지 시선으로.');node(host,'p','루미·노바·정연과 함께 오늘의 나를 만나보세요.');
 }
 node(host,'p','운세는 오락과 자기성찰을 위한 참고 콘텐츠입니다.','disclaimer');
 actions(host,kind);
 return !!d;
};
window.addEventListener('hashchange',window.renderPlayzipShared);
})();
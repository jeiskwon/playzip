(function(){
 const STORE='https://play.google.com/store/apps/details?id=io.github.jeiskwon.playzip';
 window.playzipAppLink=function(url){return 'intent://open?url='+encodeURIComponent(url)+'#Intent;scheme=playzip;package=io.github.jeiskwon.playzip;S.browser_fallback_url='+encodeURIComponent(STORE)+';end';};
 window.renderPlayzipShared=function(){
 const params=new URLSearchParams(location.hash.slice(1)),raw=params.get('s');
 if(!raw)return false;
 let data;try{if(raw.length>12000)throw Error();data=JSON.parse(decodeURIComponent(escape(atob(raw))));if(data.v!==1||!Array.isArray(data.lines)||data.lines.length!==3||!['lumi','nova','jeong'].includes(data.reader))throw Error();}catch(e){return false;}
 const app=document.querySelector('.app');if(app)app.hidden=true;
 const card=document.createElement('main');card.className='shared-result';card.style.cssText='max-width:620px;margin:auto;padding:24px 20px 48px;color:#332d43;font-family:system-ui;line-height:1.75';
 function add(tag,text,parent=card){const e=document.createElement(tag);e.textContent=String(text||'').slice(0,2500);parent.appendChild(e);return e;}
 add('small','운명코드 · 친구가 공유한 사주');
 const img=document.createElement('img');img.src='https://jeiskwon.github.io/playzip/share-art/saju/'+data.reader+'-v2.jpg';img.alt={lumi:'루미',nova:'노바',jeong:'정연'}[data.reader];img.style.cssText='display:block;width:min(100%,300px);aspect-ratio:1;object-fit:cover;border-radius:20px;margin:18px auto';card.appendChild(img);
 add('h1',data.title).style.cssText='font-size:25px;line-height:1.4';
 add('p','공유한 사람이 받은 핵심 해석이에요.');const ul=add('ul','');data.lines.forEach(x=>add('li',x,ul));
 add('h3','오늘 해볼 한 가지');add('p',data.action);
 if(data.detail){const more=add('details','');add('summary','해석 더 보기',more);add('p',data.detail,more);}
 add('p','사주와 운세는 재미와 자기성찰을 위한 참고 콘텐츠예요.').style.cssText='font-size:12px;color:#82788c';
 const button=add('a',app?'나도 사주 보기':'운명코드에서 나도 사주 보기');button.style.cssText='display:block;padding:14px;background:#7954be;color:white;border-radius:16px;text-decoration:none;text-align:center;font-weight:700;margin-top:24px';
 if(app){button.href='#';button.onclick=e=>{e.preventDefault();history.replaceState(null,'',location.pathname);card.remove();app.hidden=false;};}else button.href=window.playzipAppLink('https://jeiskwon.github.io/playzip/saju/');
 if(!app){const store=add('a','앱 설치하기 · Google Play');store.href=STORE;store.style.cssText='display:block;text-align:center;margin:14px;color:#7954be';}
 document.body.prepend(card);return true;
 };

 // Legacy #tojeong links have no result data. Show a useful landing, never
 // an invalid 'shared result' error. Newer apps send a small, non-PII payload.
 window.renderPlayzipTojeongShared=function(){
   const hash=location.hash||'';
   if(hash!=='#tojeong'&&!hash.startsWith('#tojeong='))return false;
   let data=null;
   const encoded=hash.startsWith('#tojeong=')?hash.slice('#tojeong='.length):'';
   if(encoded&&encoded.length<=3500&&/^[A-Za-z0-9_-]+$/.test(encoded)){
     try{
       const padded=encoded.replace(/-/g,'+').replace(/_/g,'/')+'='.repeat((4-encoded.length%4)%4);
       const raw=decodeURIComponent(escape(atob(padded)));
       const value=JSON.parse(raw);
       if(value.v===1&&value.kind==='tojeong'&&
          Number.isInteger(value.year)&&value.year>=2000&&value.year<=2150&&
          typeof value.headline==='string'&&value.headline.length<=60&&
          typeof value.summary==='string'&&value.summary.length<=180){
         data=value;
       }
     }catch(_){data=null;}
   }
   const main=document.createElement('main');
   main.className='shared-tojeong';
   main.style.cssText='box-sizing:border-box;max-width:620px;margin:0 auto;padding:28px 20px 48px;line-height:1.75;color:#344054;font-family:system-ui, sans-serif';
   const add=(tag,text,parent=main)=>{
     const el=document.createElement(tag);
     el.textContent=String(text||'').slice(0,500);
     parent.appendChild(el);return el;
   };
   add('small','운명코드 · 친구가 공유한 신년 토정비결').style.cssText='color:#8b6b41;font-weight:800;letter-spacing:.04em';
   add('h1',data?data.year+'년 신년 토정비결':'신년 토정비결').style.cssText='font-size:27px;color:#293e59;line-height:1.35;margin:12px 0 6px';
   const pic=document.createElement('img');
   pic.src='https://jeiskwon.github.io/playzip/share-art/saju/jeong-v2.jpg';
   pic.alt='운명코드 사주와 토정비결 안내 캐릭터';
   pic.style.cssText='display:block;width:min(100%,280px);margin:20px auto;border-radius:18px;aspect-ratio:1;object-fit:cover';
   main.appendChild(pic);
   if(data){
     add('h2',data.headline).style.cssText='font-size:19px;color:#273c59;margin:18px 0 8px';
     add('p',data.summary).style.cssText='font-size:15px;word-break:keep-all';
     const months=Array.isArray(data.luckyMonths)?data.luckyMonths.filter(x=>Number.isInteger(x)&&x>=1&&x<=12).slice(0,4):[];
     const caution=Array.isArray(data.cautionMonths)?data.cautionMonths.filter(x=>Number.isInteger(x)&&x>=1&&x<=12).slice(0,4):[];
     if(months.length)add('p','행운의 달 · '+months.map(x=>x+'월').join(' · '));
     if(caution.length)add('p','주의할 달 · '+caution.map(x=>x+'월').join(' · '));
     if(typeof data.phrase==='string'&&data.phrase.trim())add('blockquote',data.phrase.slice(0,90)).style.cssText='margin:15px 0;padding:12px 16px;background:#fbf5e8;border-left:4px solid #cbad70;border-radius:9px';
     add('p','월별 종합·재물·사업·건강·관계운 전체 풀이는 운명코드 앱에서 확인할 수 있습니다.');
   }else{
     add('p','친구가 토정비결을 공유했습니다. 이 링크는 이전 방식으로 만든 공유 링크라 자세한 결과가 포함되어 있지 않습니다.').style.cssText='font-size:15px;word-break:keep-all';
     add('p','운명코드 앱에서 본인의 신년 토정비결을 무료로 살펴보세요.');
   }
   const button=add('a','운명코드에서 나도 토정비결 보기');
   button.href=window.playzipAppLink('https://jeiskwon.github.io/playzip/saju/#tojeong');
   button.style.cssText='display:block;padding:14px;background:#293e59;color:#fff;border-radius:14px;text-align:center;text-decoration:none;font-weight:800;margin:23px 0 14px';
   const store=add('a','Google Play에서 운명코드 설치하기');
   store.href=STORE;store.style.cssText='display:block;color:#7352ae;text-align:center;margin:0 0 16px';
   add('small','운세는 오락 및 자기성찰을 위한 참고 콘텐츠입니다.').style.cssText='color:#7b7882';
   document.body.prepend(main);
   return true;
 };
})();

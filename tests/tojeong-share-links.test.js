'use strict';
// Browser-free DOM smoke QA for old and new Tojeong Kakao URLs.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const script=fs.readFileSync(path.join(__dirname,'../saju/shared-result.js'),'utf8');
const html=fs.readFileSync(path.join(__dirname,'../saju/index.html'),'utf8');
assert(html.includes('renderPlayzipShared()||renderPlayzipTojeongShared()'));
class E {
 constructor(tag){this.tag=tag;this.children=[];this.style={cssText:''};this.textContent='';this.href='';}
 appendChild(x){this.children.push(x);return x;}
}
function run(hash) {
 const nodes=[];
 const context={
  window:{},
  location:{hash,pathname:'/playzip/saju/'},
  document:{
   createElement:(tag)=>new E(tag),
   body:{prepend:(x)=>nodes.push(x)},
   querySelector:()=>null
  },
  URLSearchParams,atob:(s)=>Buffer.from(s,'base64').toString('binary'),
  escape,decodeURIComponent,encodeURIComponent
 };
 vm.runInNewContext(script,context);
 return {context,nodes,joined:()=>JSON.stringify(nodes)};
}
{
 const x=run('#tojeong');
 assert.equal(x.context.window.renderPlayzipTojeongShared(),true);
 assert(!x.joined().includes('공유 결과를 읽을 수 없어요'));
 assert(x.joined().includes('이전 방식으로 만든 공유 링크'));
 assert(x.joined().includes('Google Play'));
}
{
 const data={v:1,kind:'tojeong',year:2027,headline:'천천히 성과를 만들어가는 해',
 summary:'올해는 서두르지 않고 중요한 계획을 실행하세요.',
 luckyMonths:[3,8,11],cautionMonths:[4,7],phrase:'준비한 만큼 기회가 찾아옵니다.'};
 const hash='#tojeong='+Buffer.from(JSON.stringify(data),'utf8').toString('base64url');
 const x=run(hash);
 assert.equal(x.context.window.renderPlayzipTojeongShared(),true);
 for(const word of [data.headline,data.summary,'3월','7월',data.phrase])assert(x.joined().includes(word),word);
 assert(!x.joined().includes('이전 방식으로 만든 공유 링크'));
}
{
 const x=run('#tojeong=@@@');
 assert.equal(x.context.window.renderPlayzipTojeongShared(),true);
 assert(x.joined().includes('이전 방식으로 만든 공유 링크'));
}
{
 const x=run('');
 assert.equal(x.context.window.renderPlayzipTojeongShared(),false);
}
{
 const x=run('#s=broken');
 assert.equal(x.context.window.renderPlayzipTojeongShared(),false);
}
console.log('PASS Tojeong Kakao: legacy URL, encoded 2027 annual result, malformed fallback, Saju separation');

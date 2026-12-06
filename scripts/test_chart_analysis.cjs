const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\r\n/g,'\n');
const app=fs.readFileSync(path.join(root,'lounge-app.js'),'utf8');
const js=fs.readFileSync(path.join(root,'chart-analysis-202612061423.js'),'utf8');
let tests=0;function test(label,fn){fn();tests++;console.log('PASS',label);}
test('분석 탭은 유지하고 라운지 바로가기 버튼은 제거한다',()=>{
 assert(html.includes('data-tab="analysis"'));assert(app.includes('analysis:\'analysis\''));
 assert(!html.includes('data-analysis-open'));assert(app.includes("$('tab-analysis').classList.toggle('hidden'"));
 assert(app.includes("window.initChartAnalysis()"));
});
test('장기 차트가 기본이고 최근 차트는 접힌 비교 자료다',()=>{
 const start=html.indexOf('<section id="tab-analysis"');const end=html.indexOf('<section id="tab-domestic"',start);const section=html.slice(start,end);
 assert(section.indexOf('linear-long.svg')<section.indexOf('linear-recent.svg'));
 assert(/<details class="ca-recent" id="caRecent">/.test(section));
 assert.equal((section.match(/data-ca-image/g)||[]).length,2);
 assert(!/<img[^>]+\ssrc=/.test(section),'숨은 탭은 이미지를 요청하면 안 된다');
 assert(section.includes('확정 주봉 데이터(봉 시작일) 2017.08–2026-11-23'));
 assert(section.includes('마지막 완결 주봉은 2026-11-23에 시작해 2026-11-30 08:59 KST에 마감했다.'));
 assert(section.includes('2026.12.06 14:23 KST 스냅샷'));
 assert(section.includes('분석 원본'));
});
test('분석 자료는 시세·주문을 조회하지 않고 공통 익명 통계에 참여한다',()=>{
 assert(!/\bfetch\s*\(|new WebSocket|\.rpc\s*\(|\.from\s*\(/.test(js));
 const f=app.slice(app.indexOf('async function recordSiteActivity('),app.indexOf('function siteAnalyticsFlush('));
 assert(!f.includes("activeTab === 'analysis'"));
 assert(f.includes('analyticsPayload(activeSeconds, isView)'));
});
test('hash 첫 진입과 lazy 초기화 경합을 처리한다',()=>{
 assert(js.includes("if (!section.classList.contains('hidden')) init();"));
 assert(js.includes("image.hasAttribute('src')"));
 assert(js.includes("image.addEventListener('error'"));
 assert(js.includes("recent.addEventListener('toggle'"));
});
test('새 스크립트와 기존 인라인 스크립트가 모두 문법 검증을 통과한다',()=>{
 new vm.Script(js);new vm.Script(app);for(const match of html.matchAll(/<script([^>]*)>([\s\S]*?)<\/script>/g)){if(/type=["']application\/ld\+json["']/.test(match[1]))continue;if(match[2].trim())new vm.Script(match[2]);}
});
test('독립 경로는 리디렉션 없이 분석 탭으로 바로 열린다',()=>{
 const page=fs.readFileSync(path.join(root,'analysis','index.html'),'utf8');
 assert(page.includes('data-entry-tab="analysis"'));
 assert(page.includes('<link rel="canonical" href="https://tapelounge.com/analysis/">'));
 assert(!page.includes('location.replace('));
});
console.log(tests+' chart analysis checks passed');

const {chromium}=require('playwright');
const fs=require('fs'),assert=require('assert/strict'),path=require('path');
(async()=>{
 const browser=await chromium.launch({headless:true,args:['--no-sandbox']});
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');
 for(const width of [390,1280]){
 const ctx=await browser.newContext({viewport:{width,height:900},serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url()==='https://local-signal.mock.invalid/' ? r.fulfill({contentType:'text/html',body:html}) : r.abort('blockedbyclient'));
 const page=await ctx.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('https://local-signal.mock.invalid/');
 const result=await page.evaluate(()=>{
   const q={score:95,ready:false,needs_recheck:true,baseline_score:80,baseline_version:1,checks:[{required:true,pass:false,label:'Existing page review'}],issues:[{quote:'old',problem:'bad',fix:'new'}]};
   const block=qualityBlock(q,false,true,false);
   const safe=qualityCanApprove({score:94,ready:true,checks:[{required:true,pass:true}]})===false && qualityCanApprove({score:99,ready:true,checks:[{required:true,pass:false}]})===false && qualityCanApprove({score:95,ready:true,checks:[{required:true,pass:true}]})===true;
   const host=document.createElement('div');host.id='test-quality';host.innerHTML=block;document.body.appendChild(host);
   const rows=[{provider:'gsc',dimension:'site',property:'https://example.com/',start_date:'2026-11-20',end_date:'2026-12-19',imported_at:'2026-12-23T12:00:00Z',rows:[{clicks:10,impressions:1000,ctr:0.01,position:20},{clicks:20,impressions:1000,ctr:0.02,position:15}]},{provider:'gsc',dimension:'page',start_date:'2026-09-20',end_date:'2026-12-19',scope:'sample',rows:[{page:'https://example.com/a',clicks:1,impressions:10,ctr:.1,position:15}]},{provider:'gsc',dimension:'query',start_date:'2026-09-20',end_date:'2026-12-19',scope:'sample',rows:[{query:'test <script>',clicks:0,impressions:10,ctr:0,position:12}]}];
   document.querySelector('#panel-performance').classList.add('active');document.body.appendChild(document.querySelector('#panel-performance'));
   renderPerformance(rows,[{status:'ok',read_source:'browser_headings',word_count:null},{status:'error'},{status:'ok',read_source:'server',word_count:100}]);
   const input=document.querySelector('[data-perf-filter=page]');input.value='not found';input.dispatchEvent(new Event('input'));
   return {safe,baseline:block.includes('80/100'),newScore:block.includes('95/100'),target:block.includes('100/100'),bulk:block.includes('Approve all')&&block.includes('Decline all'),filtered:document.querySelector('[data-perf-rows=page] tr').hidden,escaped:document.querySelector('[data-perf-rows=query] td').textContent==='test <script>',width:document.documentElement.scrollWidth};
 });
 assert.equal(result.safe,true);assert.equal(result.baseline,true);assert.equal(result.newScore,true);assert.equal(result.target,true);assert.equal(result.bulk,true);assert.equal(result.filtered,true);assert.equal(result.escaped,true);assert.ok(result.width<=width+2,JSON.stringify(result));assert.deepEqual(errors,[]);
 console.log('PASS browser '+width+'px: score comparison, threshold, editor controls, performance filter and escaping, no overflow');
 await ctx.close();
 }
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});

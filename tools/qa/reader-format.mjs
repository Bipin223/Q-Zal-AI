const {chromium}=await import(process.env.PLAYWRIGHT_MODULE||'playwright');
import fs from 'node:fs';
const out='docs/qa/reader-format';fs.mkdirSync(out,{recursive:true});
const passed=[],errors=[],apiCalls=[];
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,headless:true,args:['--no-sandbox']});
const check=(n,v)=>{if(!v)throw Error(n);passed.push(n);console.log('PASS',n)};
const makeContext=async(mock=false)=>{
 const context=await browser.newContext({viewport:{width:1440,height:1000}});
 await context.addInitScript(()=>localStorage.setItem('qzal-user',JSON.stringify({name:'QA',email:'qa@local.test'})));
 if(mock){await context.route('**/api/models',async route=>{const r=await route.fetch(),data=await r.json();data.providers=data.providers.map(p=>({...p,configured:p.id==='gemini'}));await route.fulfill({json:data})});await context.route('**/api/ai',async route=>{apiCalls.push(route.request().postDataJSON());await route.fulfill({json:{text:'Mocked explanation of the selected passage.'}})});}
 const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=500)errors.push('HTTP '+r.status()+' '+r.url())});
 await page.goto('http://localhost:5173/dashboard');await page.locator('main').waitFor();
 const id=await page.evaluate(async()=>{const c=await fetch('/semester6/catalog.json').then(r=>r.json());const item=c.items.find(x=>/Introduction to Mobile/.test(x.title));const part=item.parts[0],payload=await fetch(part.url).then(r=>r.json());const {packDocument}=await import('/src/lib/library/semesterPack.js');const {saveDocument}=await import('/src/lib/documents.js');const d=packDocument(item,part,payload);await saveDocument(d);return d.id});
 return {context,page,id};
};
const goReader=async(p,id)=>{await p.goto('http://localhost:5173/learn?source='+id);await p.locator('.formatted-source h2').first().waitFor()};
const select=async p=>{
 await p.locator('.formatted-source p').first().evaluate(el=>{const n=el.firstChild,r=document.createRange();r.setStart(n,0);r.setEnd(n,Math.min(n.length,95));const s=window.getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('selectionchange'))});
 await p.getByRole('region',{name:'Resource text'}).getByRole('button',{name:'Ask AI',exact:true}).waitFor();
 return p.evaluate(()=>window.getSelection().toString());
};
const clickAsk=p=>p.locator('.reader-selection-tools').getByRole('button',{name:'Ask AI',exact:true}).click();
try{
 const {context,page,id}=await makeContext();let actualRequests=0;page.on('request',r=>{if(r.url().endsWith('/api/ai'))actualRequests++});
 await goReader(page,id);
 check('Real pack OCR has centered major heading',await page.locator('.formatted-source h2').first().evaluate(el=>getComputedStyle(el).textAlign==='center'));
 check('Real OCR features becomes subheading',await page.locator('.formatted-source h3').filter({hasText:'Mobile Device and its Features'}).count()===1);
 check('Real OCR malformed bullets form five list items',await page.locator('.formatted-source ul').first().locator('li').count()===5);
 check('Paragraphs reflow instead of preserving every OCR line break',await page.locator('.formatted-source p').first().innerText().then(t=>t.includes('The term is interchangeable')));
 await page.getByRole('button',{name:'Raw text',exact:true}).click();
 check('Raw view retains original OCR marker and bullet characters',await page.locator('.reader-raw').innerText().then(t=>t.includes('--- OCR Page 1 ---')&&t.includes('© It’s portable.')));
 await page.getByRole('button',{name:'Formatted',exact:true}).click();
 const quote=await select(page);check('Selecting actual reader text exposes Copy and Ask AI',await page.locator('.reader-selection-tools').getByRole('button',{name:'Copy',exact:true}).isVisible());
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await page.locator('.reader-selection-tools').getByRole('button',{name:'Copy',exact:true}).click();
 check('Copy writes the selected passage to browser clipboard',await page.evaluate(()=>navigator.clipboard.readText())===quote);
 await page.screenshot({path:out+'/desktop-selection.png'});
 await page.getByRole('button',{name:'Next page',exact:true}).click();
 check('Changing source page clears stale selected passage',await page.locator('.reader-selection-tools').getByRole('button',{name:'Ask AI',exact:true}).count()===0);
 await page.getByRole('button',{name:'Previous page',exact:true}).click();await select(page);
 const before=await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/attempt|evidence/.test(k))));
 await clickAsk(page);const input=page.getByRole('textbox',{name:'Message to Q-Zal AI',exact:true});await input.waitFor();await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Message to Q-Zal AI"]')?.value.includes('Selected passage:'));
 check('Unconfigured provider preserves passage in existing Study composer',(await input.inputValue()).includes(quote));
 check('Source title and source page included',(await input.inputValue()).includes('Source page: Page 1')&&(await input.inputValue()).includes('Introduction to Mobile'));
 check('No AI request attempted without a configured provider',actualRequests===0);
 check('Selected text absent from URL; consumed token removed',!page.url().includes('reading=')&&!page.url().includes('passage'));
 check('Selection/chat creates no assessment evidence',JSON.stringify(before)===JSON.stringify(await page.evaluate(()=>Object.fromEntries(Object.entries(localStorage).filter(([k])=>/attempt|evidence/.test(k))))));
 await page.reload();await input.waitFor();await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Message to Q-Zal AI"]')?.value.includes('Selected passage:'));
 check('Passage draft persists after reload',(await input.inputValue()).includes(quote));
 // Existing draft must survive a new selection, and never auto-send silently.
 await input.fill('My unfinished question');await goReader(page,id);await select(page);await clickAsk(page);await input.waitFor();await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Message to Q-Zal AI"]')?.value.includes('Selected passage:'));
 check('Unfinished draft preserved before new passage',(await input.inputValue()).startsWith('My unfinished question\n\n'));
 await goReader(page,id);
 for(const width of [320,390,768,1440]){
  await page.setViewportSize({width,height:950});await select(page);
  check('Reader fits '+width+'px without horizontal overflow',await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  check('Selection Ask AI remains accessible at '+width+'px',await page.locator('.reader-selection-tools').getByRole('button',{name:'Ask AI',exact:true}).isVisible());
  if(width===390)await page.screenshot({path:out+'/mobile-selection.png'});
 }
 await page.getByLabel('Reader source page').selectOption('1');await select(page);await clickAsk(page);
 await input.waitFor();await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Message to Q-Zal AI"]')?.value.includes('Source page: Page 2'));
 check('Selection from second source page retains Page 2 reference',(await input.inputValue()).includes('Source page: Page 2'));
 // Render hostile HTML as ordinary text, not markup (test-only source).
 await page.evaluate(async()=>{const {saveDocument}=await import('/src/lib/documents.js');await saveDocument({id:'qa-reader-xss',title:'QA safety fixture',text:'<img src=x onerror="window.readerXss=true">\n\nSafe text.',source:'text',semester:6,questions:[]})});
 await page.goto('http://localhost:5173/learn?source=qa-reader-xss');await page.locator('.formatted-source').waitFor();
 check('Extracted HTML displayed safely as text',await page.locator('.formatted-source img').count()===0&&await page.evaluate(()=>!window.readerXss));
 await context.close();
 const mock=await makeContext(true);await goReader(mock.page,mock.id);const selected=await select(mock.page);await clickAsk(mock.page);
 await mock.page.getByText('Mocked explanation of the selected passage.',{exact:true}).waitFor();
 check('Mocked provider: selection auto-sends through existing AI endpoint',apiCalls.length===1&&apiCalls[0].messages.at(-1).content.includes(selected));
 check('Mocked provider: same request includes source page',apiCalls[0].messages.at(-1).content.includes('Source page: Page 1'));
 await mock.page.reload();await mock.page.getByRole('textbox',{name:'Message to Q-Zal AI'}).waitFor();await mock.page.waitForTimeout(500);
 check('Mocked provider: reload does not replay request',apiCalls.length===1);
 await goReader(mock.page,mock.id);await select(mock.page);await clickAsk(mock.page);await mock.page.getByRole('textbox',{name:'Message to Q-Zal AI'}).waitFor();await mock.page.waitForTimeout(700);
 check('Mocked provider: second explicit selection sends once more',apiCalls.length===2);
 await mock.context.route('**/api/ai',async route=>{apiCalls.push(route.request().postDataJSON());await route.fulfill({status:429,json:{error:'Test-only provider unavailable'}})});
 await goReader(mock.page,mock.id);const failedQuote=await select(mock.page);await clickAsk(mock.page);
 const failedInput=mock.page.getByRole('textbox',{name:'Message to Q-Zal AI'});await failedInput.waitFor();
 await mock.page.waitForFunction(()=>document.querySelector('textarea[aria-label="Message to Q-Zal AI"]')?.value.includes('Selected passage:'));
 check('Mocked provider failure restores passage draft',(await failedInput.inputValue()).includes(failedQuote));
 await mock.page.reload();await failedInput.waitFor();await mock.page.waitForTimeout(500);
 check('Mocked provider failure does not auto-retry on reload',apiCalls.length===3);
 await mock.context.close();check('No browser exceptions or server 5xx',errors.length===0);
 fs.writeFileSync(out+'/browser-results.json',JSON.stringify({passed,errors,mockedProviderRequests:apiCalls.length,liveGeminiGroq:false,notes:'Real supplied chapter, real local app and browser IndexedDB. AI endpoint mocked only in labelled tests. Selection uses actual DOM Range; native OS selection menu not tested.'},null,2));
}catch(e){fs.writeFileSync(out+'/browser-failure.json',JSON.stringify({passed,errors,error:e.stack},null,2));throw e;}finally{await browser.close()}

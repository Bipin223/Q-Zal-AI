const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});const context=await browser.newContext({viewport:{width:1440,height:1000}});const page=await context.newPage(),errors=[],failed=[],passed=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=500)failed.push([r.status(),r.url()])});
await page.addInitScript(()=>localStorage.setItem('qzal-user',JSON.stringify({name:'Preview',email:'preview@local.test'})));
const base=process.env.QZAL_PUBLIC_URL || 'http://localhost:5174';
const check=(n,v)=>{if(!v)throw Error(n);passed.push(n)};
try{
await page.goto(base+'/dashboard?semester=6');await page.getByText('114 files',{exact:true}).waitFor();check('Public production catalog loads',true);
await page.screenshot({path:'docs/qa/resource-first/production-desktop.png',fullPage:true});
await page.setViewportSize({width:390,height:900});await page.screenshot({path:'docs/qa/resource-first/production-mobile.png'});
await page.getByRole('combobox',{name:'Choose semester',exact:true}).click();check('Production semester menu has eight cards',await page.getByRole('listbox').getByRole('option').count()===8);await page.keyboard.press('Escape');
await page.locator('.resource-add-menu>summary').click();await page.locator('.resource-add-menu').getByRole('button',{name:'Document',exact:true}).click();await page.getByLabel('Study document',{exact:true}).waitFor();check('Public Add route renders the shared importer',true);
await page.getByRole('button',{name:'Close import',exact:true}).click();
await page.goto(base+'/dashboard?semester=6');await page.getByLabel('Search library resources').fill('Mobile');await page.locator('.resource-section[aria-label="Notes"] .resource-disclosure>summary').click();await page.getByRole('button',{name:/^Read Unit -1 Introduction to Mobile/}).click();await page.getByLabel('Reader source page').waitFor();check('Public resource text fetch and reader work',true);
await page.locator('.formatted-source h2').first().waitFor();
check('Public production reader uses formatted headings',await page.locator('.formatted-source h2').first().evaluate(el=>getComputedStyle(el).textAlign==='center'));
await page.getByRole('button',{name:'Raw text',exact:true}).click();check('Public raw extraction remains available',await page.locator('.reader-raw').innerText().then(t=>t.includes('--- OCR Page 1 ---')));
await page.getByRole('button',{name:'Formatted',exact:true}).click();
// A pre-existing draft deliberately prevents automatic external requests in this public smoke.
await page.evaluate(()=>{const source=new URLSearchParams(location.search).get('source');sessionStorage.setItem('qzal-chat-draft:'+source,'QA public draft');const el=document.querySelector('.formatted-source p'),r=document.createRange();r.selectNodeContents(el);const s=window.getSelection();s.removeAllRanges();s.addRange(r);document.dispatchEvent(new Event('selectionchange'))});
await page.locator('.reader-selection-tools').getByRole('button',{name:'Ask AI',exact:true}).click();
await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Message to Q-Zal AI"]')?.value.includes('Selected passage:'));
check('Public selection reaches existing Study composer with source page',await page.getByRole('textbox',{name:'Message to Q-Zal AI'}).inputValue().then(t=>t.startsWith('QA public draft')&&t.includes('Source page: Page 1')));
await page.goto(base+'/settings');await page.locator('main').waitFor();check('Settings route retained',!await page.getByText('This view couldn’t load',{exact:true}).count());
check('No public browser errors',errors.length===0);check('No public server 5xx',failed.length===0);
}catch(e){console.error(e);process.exitCode=1;await page.screenshot({path:'docs/qa/resource-first/production-failure.png'});}
fs.writeFileSync('docs/qa/resource-first/production-results.json',JSON.stringify({passed,errors,failed,base,realPublicHTTP:true},null,2));console.log(JSON.stringify({passed,errors,failed}));await browser.close();

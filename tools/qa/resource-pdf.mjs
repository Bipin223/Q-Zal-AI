const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
import fs from 'node:fs';
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH || undefined,args:['--no-sandbox']});const context=await browser.newContext();const page=await context.newPage();const passed=[],errors=[];page.on('pageerror',e=>errors.push(e.message));
await page.addInitScript(()=>localStorage.setItem('qzal-user',JSON.stringify({name:'QA PDF',email:'qa-pdf@local.test'})));
const link='/documents?add=file&placement=library&curriculum=tu-2018&semester=6&course=Network+Programming&unit=Unit+2+%C2%B7+Internet+Addresses';
const check=(name,ok)=>{if(!ok)throw Error(name);passed.push(name);console.log('PASS',name)};
try{
await page.goto('http://localhost:5173'+link);await page.getByLabel('Study document',{exact:true}).setInputFiles(process.env.TEST_PDF || 'test-materials/Unit2- InetAddress.pdf');
await page.getByRole('button',{name:'Extract text',exact:true}).click();
await page.waitForFunction(()=>document.querySelector('textarea[aria-label="Extracted study text"]')?.value.includes('InetAddress'),{},{timeout:120000});
const text=await page.getByLabel('Extracted study text').inputValue(); console.log('PDF markers', [...text.matchAll(/--- Page (\d+) ---/g)].map(m=>m[1]));
check('Actual attached PDF extracts in running app',text.includes('NetworkInterface')&&text.includes('SpamCheck'));
check('Actual PDF extraction keeps page markers',/--- Page 1 ---/.test(text)&&/--- Page 7 ---/.test(text));
check('Traceroute caveat survives extraction',/not a full replacement/.test(text.replace(/\s+/g,' ')));
await page.getByRole('button',{name:'Save source',exact:true}).click();await page.locator('dialog').waitFor({state:'hidden'});
let saved=await page.evaluate(async()=>{let m=await import('/src/lib/documents.js');return (await m.listDocuments()).find(d=>d.title.includes('Unit2- InetAddress'))});
check('Uploaded PDF persists with explicit placement',saved?.semester===6&&saved?.course==='Network Programming');
check('Upload does not approve questions automatically',!saved.questions?.some(q=>q.reviewStatus==='reviewed'));
await page.reload();check('PDF survives reload',await page.evaluate(async()=>{let m=await import('/src/lib/documents.js');return (await m.listDocuments()).some(d=>d.title.includes('Unit2- InetAddress'))}));
await page.goto('http://localhost:5173/learn?source='+saved.id);await page.locator('.formatted-source').waitFor();
check('Actual uploaded Java program retains code formatting',await page.locator('.formatted-source pre.reader-code').first().innerText().then(t=>t.replace(/\s+/g,'').includes('importjava.net.InetAddress;')&&t.replace(/\s+/g,'').includes('getHardwareAddress()')));
await page.getByRole('button',{name:'Raw text',exact:true}).click();
check('Actual upload raw view retains exact first-page extraction',await page.locator('.reader-raw').innerText().then(t=>t.includes('--- Page 1 ---')&&t.includes('IPMACAddress')));
await page.getByRole('button',{name:'Formatted',exact:true}).click();
await page.getByLabel('Reader source page').selectOption('1');
check('Java continued across PDF page stays code',await page.locator('.formatted-source pre.reader-code').count()>0);
for(const [name,file]of[['Invalid signature',{name:'invalid.pdf',mimeType:'application/pdf',buffer:Buffer.from('this is not pdf')}],['Empty PDF',{name:'empty.pdf',mimeType:'application/pdf',buffer:Buffer.alloc(0)}]]){
await page.goto('http://localhost:5173'+link);await page.getByLabel('Study document',{exact:true}).setInputFiles(file);await page.getByRole('button',{name:'Extract text',exact:true}).click();await page.locator('dialog [role=alert]').waitFor();check(name+' rejected visibly',!!(await page.locator('dialog [role=alert]').innerText()).trim());
check(name+' not saveable',await page.getByRole('button',{name:'Save source',exact:true}).isDisabled());
}
check('No uncaught PDF UI exceptions',errors.length===0);
}catch(e){console.error(e);await page.screenshot({path:'docs/qa/resource-first/pdf-failure.png'});process.exitCode=1;}
fs.writeFileSync('docs/qa/resource-first/pdf-results.json',JSON.stringify({passed,errors,realPDF:true,networkMocks:false},null,2));await browser.close();

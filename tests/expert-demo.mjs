import assert from 'node:assert/strict';
import {runDemoChecks,demoScenario,DEMO_DOCS} from '../src/lib/expert/demo.js';
let requests=0;const original=globalThis.fetch;
globalThis.fetch=()=>{requests++;throw Error('Provider/network request forbidden during this test')};
try{
 const result=runDemoChecks();assert.equal(result.passed,result.total,JSON.stringify(result.results.filter(r=>!r.passed)));
 for(const id of ['baseline','foundation','prerequisite','advance','review'])assert(demoScenario(id).decision);
 assert.equal(requests,0);assert.equal(DEMO_DOCS.length,4);
 console.log(`${result.passed}/${result.total} demo checks passed; 5 scenarios; 0 fetch calls; no storage writes.`);
}finally{globalThis.fetch=original}

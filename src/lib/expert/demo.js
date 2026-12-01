// Isolated demonstration: shares production algorithms, never writes learner records.
import { mergeBank, SEED_BANK } from './questionBank.js';
import { gradeAssessment } from './grading.js';
import { inferLearning } from './engine.js';
import { rankMaterials, tokenize } from './retrieval.js';
import { TOPICS, RULES, validateKnowledgeBase } from './knowledge.js';
export const DEMO_NOW = Date.UTC(2026, 9, 12, 12);
export const DEMO_BANK = mergeBank(SEED_BANK.map(q=>({...q,reviewStatus:"reviewed"}))); // Synthetic review status for isolated fixtures only; never persisted.
export const DEMO_DOCS = [
 {id:'demo-normalization',title:'Normalization revision',course:'DBMS',text:'Normalization uses functional dependency to reduce redundancy and update anomaly. First normal form 1NF uses atomic values. 2NF removes partial dependency. 3NF addresses transitive dependency. BCNF requires each determinant to be a superkey.'},
 {id:'demo-keys',title:'Relational tables and keys',course:'DBMS',text:'A relational table contains rows and columns. A primary key identifies each row. A candidate key is minimal. A composite key uses multiple columns. A foreign key links tables and enforces referential integrity.'},
 {id:'demo-transactions',title:'Transactions and ACID',course:'DBMS',text:'A transaction groups operations. Atomicity ensures all or nothing. Consistency preserves constraints. Isolation separates concurrent work. Durability protects committed changes. COMMIT and ROLLBACK control the transaction.'},
 {id:'demo-java',title:'Java collections',course:'Java',text:'Java List Set Map ArrayList HashMap generics store objects. Collections support iteration and different duplicate key rules.'}
];
export const SCENARIOS = [
 {id:'baseline',name:'No evidence',topic:'dbms.keys',hint:'No answers: suggest a baseline, not a failure.'},
 {id:'foundation',name:'Weak topic',topic:'dbms.keys',hint:'2 of 6 correct: the low-accuracy rule matches.'},
 {id:'prerequisite',name:'Prerequisite gap',topic:'dbms.normalization',hint:'Normalization has a weak relational-keys prerequisite.'},
 {id:'advance',name:'Consistent practice',topic:'dbms.keys',hint:'Two separate successful assessments: harder practice.'},
 {id:'review',name:'Review due',topic:'dbms.keys',hint:'Consistent evidence is old enough for a spaced review.'}
];
export function makeDemoAttempt(topic, flags, id='demo',time=DEMO_NOW-1000,assessmentId=id){
 const questions=DEMO_BANK.filter(q=>q.topicId===topic).slice(0,flags.length).map(q=>({...q,bankId:q.id,bankVersion:q.version}));
 const answers=questions.map((q,i)=>flags[i]?q.answer:(q.answer+1)%4);
 let n=0;return gradeAssessment({id:assessmentId,title:'Illustrative assessment',origin:'local-bank',questions},answers,time,()=>`${id}-${++n}`).attempt;
}
export function demoScenario(id, customFlags){
 const scenario=SCENARIOS.find(s=>s.id===id)||SCENARIOS[0];let attempts=[];
 if(id==='foundation')attempts=[makeDemoAttempt(scenario.topic,customFlags||[false,false,false,false,true,true])];
 if(id==='prerequisite')attempts=[makeDemoAttempt('dbms.keys',[false,false,false,false,true,true],'keys'),makeDemoAttempt('dbms.normalization',[true,true,true,false,true,false],'normalization')];
 if(['advance','review'].includes(id)){
 const age=id==='review'?5*86400000:2000;
 attempts=[makeDemoAttempt(scenario.topic,[true,true,true,true,true,true],'first',DEMO_NOW-age),makeDemoAttempt(scenario.topic,[true,true,true,true,true,true],'second',DEMO_NOW-age+1000)];
 }
 const report=inferLearning(attempts,DEMO_BANK,DEMO_NOW);
 return {scenario,attempts,report,decision:report.decisions.find(d=>d.topicId===scenario.topic)};
}
export function runDemoChecks(){
 const results=[];function check(name,test){try{if(!test())throw Error('Expected result was not produced');results.push({name,passed:true});}catch(e){results.push({name,passed:false,error:e.message});}}
 const decision=r=>r.decisions.find(d=>d.topicId==='dbms.keys');
 const flags=[false,false,false,false,true,true];
 check('Knowledge structure and rule conditions validate',()=>validateKnowledgeBase());
 check('No answers select baseline, not failure',()=>demoScenario('baseline').decision.action==='baseline');
 check('Four distinct answers are insufficient evidence',()=>decision(inferLearning([makeDemoAttempt('dbms.keys',flags.slice(0,4))],DEMO_BANK,DEMO_NOW)).action==='baseline');
 check('2 of 6 correct yields 33% and selects R03',()=>{const d=demoScenario('foundation').decision;return d.facts.accuracy===33&&d.trace.some(t=>t.id==='R03'&&t.selected)});
 check('Three recent errors select higher-priority R02',()=>demoScenario('foundation',[true,true,false,false,false,false]).decision.trace.some(t=>t.id==='R02'&&t.selected));
 check('Weak prerequisite selects R01 before topic revision',()=>demoScenario('prerequisite').decision.trace.some(t=>t.id==='R01'&&t.selected));
 check('One successful assessment requires confirmation',()=>decision(inferLearning([makeDemoAttempt('dbms.keys',Array(6).fill(true))],DEMO_BANK,DEMO_NOW)).action==='confirm');
 check('Two separate successful assessments permit advancement',()=>demoScenario('advance').decision.action==='advance');
 check('Old consistent evidence schedules review',()=>demoScenario('review').decision.action==='review');
 check('Repeated assessment does not inflate distinct questions',()=>{const a=makeDemoAttempt('dbms.keys',flags);const r=inferLearning([a,{...a,id:'repeat'}],DEMO_BANK,DEMO_NOW);return r.answered===6&&decision(r).facts.confirmedSessions===1});
 check('Latest response replaces an earlier response',()=>{const a=makeDemoAttempt('dbms.keys',Array(6).fill(false),'old',DEMO_NOW-2000);const b=makeDemoAttempt('dbms.keys',Array(6).fill(true),'new');return decision(inferLearning([a,b],DEMO_BANK,DEMO_NOW)).facts.correct===6});
 check('AI-origin attempts do not count as bank evidence',()=>{const a=makeDemoAttempt('dbms.keys',flags);return inferLearning([{...a,origin:'ai'}],DEMO_BANK,DEMO_NOW).answered===0});
 check('Outdated question version is excluded',()=>{const a=makeDemoAttempt('dbms.keys',flags);a.responseEvidence[0].questionVersion='outdated';const r=inferLearning([a],DEMO_BANK,DEMO_NOW);return r.excluded===1&&r.answered===5});
 check('Normalization query retrieves the normalization passage first',()=>rankMaterials('normalization functional dependency 1NF 2NF',DEMO_DOCS)[0]?.document.id==='demo-normalization');
 check('Unmatched query does not fabricate a relevant result',()=>rankMaterials('xyzunmatchedtoken',DEMO_DOCS).length===0);
 check('Blank query returns no results',()=>rankMaterials(' ',DEMO_DOCS).length===0);
 check('Tokenization removes common stop words',()=>tokenize('The normalization and dependency').join(' ')==='normalization dependency');
 check('Retrieval ties are deterministic by document ID',()=>rankMaterials('table',[{id:'b',text:'table'},{id:'a',text:'table'}])[0]?.document.id==='a');
 check('50% boundary is revision, not low-accuracy R03',()=>{const d=demoScenario('foundation',[true,false,true,false,false,true]).decision;return d.action==='revision'&&!d.trace.some(t=>t.id==='R03')});
 check('Same inputs produce the same reasoning output',()=>JSON.stringify(demoScenario('foundation').report)===JSON.stringify(demoScenario('foundation').report));
 return {runAt:new Date().toISOString(),passed:results.filter(r=>r.passed).length,total:results.length,results,topicCount:TOPICS.length,ruleCount:RULES.length,questionCount:DEMO_BANK.length};
}

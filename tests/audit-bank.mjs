import { auditQuestionBank } from "../src/lib/expert/audit.js";
import { SEED_BANK } from "../src/lib/expert/questionBank.js";
const result = auditQuestionBank(SEED_BANK);
console.log(JSON.stringify(result, null, 2));
if (result.errors.length) process.exitCode = 1;

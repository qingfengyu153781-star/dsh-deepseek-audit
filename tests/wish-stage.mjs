// Run against a trusted local Wish installation. No DSH session or API required.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve, join } from 'node:path';
import { pathToFileURL } from 'node:url';

if (!process.argv[2]) throw Error('Expected path to installed Wish package');
const load = file => import(pathToFileURL(resolve(process.argv[2], 'lib', file)).href);
const { createAdvisorStages } = await load('advisor-stages.js');
const { decideDelivery } = await load('advisor-delivery-gate.js');
const root = mkdtempSync(join(tmpdir(), 'wish-audit-'));
try {
  const store = createAdvisorStages(); // in-memory task state
  const sessionId = 'fixture';
  const { taskId } = store.startTask({sessionId, title:'Fixture', sourceText:'Check artifact', sourceRequestId:'Q1'});
  assert.ok(taskId);
  const file = 'fixture.txt';
  writeFileSync(join(root,file),'v1');
  const args = {root, sessionId, taskId, readEnabled:true};
  const define = { ...args, scope:'code', focus:'artifact', criteria:['read back'], subjectPaths:[file] };
  const first = store.defineStage(define);
  assert.equal(first.ok,true);
  const stage = {...args, stageId:first.stage.id};
  const advance = () => store.advance(stage);
  assert.equal(advance().reason,'stage-unresolved');
  assert.equal(store.defineStage(define).reason,'previous-stage-unresolved');
  const input = {path:file, status:'ready', kind:'file', sha256:createHash('sha256').update('v1').digest('hex')};
  function review(id, verdict, status) {
    const checks = [{checkId:first.stage.checks[0].id, status, evidenceRefs:['fixture.txt']}];
    const result = store.recordReview({...stage, reviewId:id, report:{checks, verdict}, subjects:[input], materials:[input]});
    assert.equal(result.ok,true, result.reason);
  }
  review('R1','gaps','failed');
  assert.equal(advance().action,'repair');
  review('R2','pass','satisfied');
  assert.equal(advance().ok,true);
  writeFileSync(join(root,file),'v2');
  const stale = advance();
  assert.equal(stale.ok,false);
  assert.equal(stale.stage.checks[0].status,'stale');
  assert.equal(decideDelivery({checks:[{status:'failed'}]}).action,'fix');
  assert.equal(decideDelivery({verdict:'unverified'}).action,'ask');
  assert.equal(decideDelivery({verdict:'pass',checks:[{status:'satisfied'}]}).action,'deliver');
  console.log('Stage: missing, blocked dependency, failed, pass, stale; advice: fix, ask, deliver');
} finally {
  rmSync(root,{recursive:true,force:true}); // only the unique fixture directory created above
}

// Policy-only examples: no DSH host, credentials, model calls or file access.
import test from 'node:test';
import assert from 'node:assert/strict';
import {checkedComplete} from './e3-policy.mjs';

function fixture() {
  const agent = {session: {id: 'demo'}};
  const ref = {id: 'report', revision: 2};
  const binding = {sessionId: agent.session.id, goalId: ref.id, revision: ref.revision};
  const policy = {...binding, required: ['E1', 'E2']};
  const evidence = {...binding, exits: {E1: 'PASSED', E2: 'PASSED'}};
  const calls = [];
  const service = {
    get: () => ({...ref, phase: 'active'}),
    complete: (actor, target) => calls.push([actor, target]),
  };
  return {agent, ref, evidence, calls,
    submit: () => checkedComplete(service, agent, ref, policy, evidence)};
}

test('missing E2 blocks the call; adding it permits one call on the same revision', () => {
  const f = fixture();
  delete f.evidence.exits.E2;
  assert.throws(f.submit, /missing or stale evidence/);
  assert.equal(f.calls.length, 0);
  f.evidence.exits.E2 = 'PASSED';
  f.submit();
  assert.deepEqual(f.calls, [[f.agent, f.ref]]);
});

test('all checks passed on revision 1 cannot complete revision 2', () => {
  const f = fixture();
  f.evidence.revision = 1;
  assert.throws(f.submit, /missing or stale evidence/);
  assert.equal(f.calls.length, 0);
});

// Limit probes, not acceptance criteria for a future production verifier.
test('limit: a self-reported PASSED record has no authenticated issuer', () => {
  const f = fixture();
  f.evidence.issuer = 'self-reported';
  f.submit();
  assert.equal(f.calls.length, 1, 'revisit the documented trust assumption');
});

test('limit: unchanged goal revision does not imply unchanged artifact', () => {
  const f = fixture();
  let artifact = 'v1';
  f.evidence.reviewedContent = artifact;
  artifact = 'v2';
  assert.notEqual(artifact, f.evidence.reviewedContent);
  f.submit();
  assert.equal(f.calls.length, 1, 'the current policy has no artifact reader');
});

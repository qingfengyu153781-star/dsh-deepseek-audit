// Experiment only. Policy and evidence must come from trusted, independent sources.
export function checkedComplete(service, agent, ref, policy, evidence) {
  const goal = service.get(agent);
  if (!goal || goal.id !== ref.id || goal.revision !== ref.revision) throw Error('E3: stale goal');
  const bound = x => x && x.sessionId === agent.session.id && x.goalId === goal.id && x.revision === goal.revision;
  if (!bound(policy) || !Array.isArray(policy.required) || !policy.required.length ||
      new Set(policy.required).size !== policy.required.length ||
      !policy.required.every(k => typeof k === 'string' && /^[A-Z][A-Z0-9_-]*$/.test(k))) throw Error('E3: invalid policy');
  if (!bound(evidence) || !evidence.exits || !policy.required.every(k =>
      Object.hasOwn(evidence.exits,k) && evidence.exits[k] === 'PASSED')) throw Error('E3: missing or stale evidence');
  return service.complete(agent, ref);
}

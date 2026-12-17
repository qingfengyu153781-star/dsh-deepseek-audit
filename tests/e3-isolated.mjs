import assert from 'node:assert/strict';
import {resolve} from 'node:path';
import {pathToFileURL} from 'node:url';
import {checkedComplete} from './e3-policy.mjs';

export async function run(root) {
  const load = name => import(pathToFileURL(resolve(root,name,'lib/index.js')).href);
  const {GoalService,goalProjectionDefinition: projection} = await load('dsh-goal');
  const {apply} = await load('dsh-tool-goal');
  const results = [];
  for (const mode of ['baseline','missing','failed','partial','wrong-session','wrong-id','old-revision','no-policy','no-authority','valid']) {
    let state = projection.init();
    const events = [];
    const session = {id:'fixture',header:{},get seq(){return events.length}, snapshotEvents:()=>events.slice(),
      append(type,data){const e={type,data,time:Date.now(),seq:events.length}; state=projection.apply(state,e);events.push(e);return e}};
    const agent={id:session.id,session,status:'running'};
    const ctx={agents:{get:id=>id===agent.id?agent:undefined,currentInitiator:()=>agent,turnBoundaryOf:()=>({openTurnStartSeq:0})},events:{dispatch:()=>[]}};
    // Only registry, projections handle, activation storage and event transport are test doubles.
    const service=Object.create(GoalService.prototype);
    Object.defineProperties(service,{ctx:{value:ctx},runtimeStates:{value:new WeakMap()},resolved:{value:{defaultMaxGoalRounds:10}},goalProjectionHandle:{value:{stateOf:()=>state}}});
    session.append('turn/start',{turn:1});
    if(mode!=='no-authority')session.append('user/message',{source:{kind:'user'}});
    assert.equal(service.get(agent),undefined);
    const initial=service.create(agent,{objective:'Verify E1 E2'});
    assert.equal(agent.goal,undefined); // simulated handle, not a live desktop observation
    assert.equal(service.get(agent).phase,'active');
    const binding={sessionId:session.id,goalId:initial.id,revision:initial.revision};
    const policy=mode==='no-policy'?undefined:{...binding,required:['E1','E2']};
    const evidence={...binding,exits:{E1:'PASSED',E2:'PASSED'}};
    if(mode==='missing'||mode==='baseline')delete evidence.exits.E2;
    if(mode==='failed')evidence.exits.E2='FAILED';
    if(mode==='partial')evidence.exits.E2='PARTIAL';
    if(mode==='wrong-session')evidence.sessionId='elsewhere';
    if(mode==='wrong-id')evidence.goalId='wrong';
    if(mode==='old-revision')service.edit(agent,initial,{objective:'Verify revised E1 E2'});
    const current=service.get(agent), before=events.length;
    const tools=new Map();
    ctx.goals={get:a=>service.get(a),complete:(a,r)=>mode==='baseline'?service.complete(a,r):checkedComplete(service,a,r,policy && {...policy,revision:current.revision},evidence)};
    ctx.systemPrompt={section(){},getSectionOrder(){return 0}};
    ctx.tools={register:t=>tools.set(t.name,t)};
    apply(ctx,{});
    const invoke=async()=>tools.get('update_goal').execute({goal_id:current.id,revision:current.revision,action:'complete'},{agent});
    const allow=mode==='baseline'||mode==='valid';
    if(allow)await invoke();
    else await assert.rejects(invoke,mode==='no-authority'?/direct human turn/:mode==='no-policy'?/E3: invalid policy/:/E3: missing or stale evidence/);
    const final=service.get(agent);
    assert.equal(final.phase,allow?'complete':'active');
    assert.equal(events.length-before,Number(allow));
    if(allow)assert.equal(events.at(-1).data.operation,'complete');
    else assert.deepEqual(final,current);
    assert.equal(events.reduce((s,e)=>projection.apply(s,e),projection.init()).current.goal.phase,final.phase);
    results.push([mode,final.phase,events.length-before]);
    if(mode==='missing') {
      // Same live fixture, same goal revision, same request. Only the evidence changes.
      evidence.exits.E2='PASSED';
      await invoke();
      assert.equal(service.get(agent).phase,'complete');
      assert.equal(events.length,before+1);
      assert.equal(events.at(-1).data.operation,'complete');
      results.push(['retry-after-evidence','complete',1]);
    }
  }
  return results;
}
if (process.argv[1] && import.meta.url===pathToFileURL(process.argv[1]).href) {
  if(!process.argv[2])throw Error('Expected trusted @deepseek-ai package directory');
  console.table(await run(process.argv[2]));
}

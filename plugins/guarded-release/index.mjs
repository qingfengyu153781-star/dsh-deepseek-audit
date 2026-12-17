import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
export const name = '@local/guarded-release';
export const inject = ['tools'];
export function apply(ctx, config) {
  const python = config?.python;
  const broker = config?.broker;
  if (typeof python !== 'string' || typeof broker !== 'string') throw new Error('guarded-release requires configured python and broker paths');
  ctx.tools.register({
    name: 'guarded_release',
    description: 'Only for the configured three-file presentation bundle. status/check are read-only; submit requires a pre-issued ticket for exact staged bytes. Writes only to the local controlled release store; never overwrites source files or sends externally. This does not gate any other DSH tool.',
    parameters: { type:'object', properties:{ action:{type:'string',enum:['status','check','submit']}, ticket:{type:'string',maxLength:80} }, required:['action'], additionalProperties:false },
    output: {schema:{type:'object',properties:{text:{type:'string'}},required:['text']},render:(_a,v)=>[{type:'text',text:v.text}]},
    async execute({action,ticket}) {
      if (!['status','check','submit'].includes(action)) return {text:'拒绝：无效动作'};
      if (action==='submit' && !/^[A-Za-z0-9_-]{32}$/.test(ticket??'')) return {text:'拒绝：须提供有效签发票据'};
      try {
        const args = [broker,action,...(action==='submit'?['--ticket',ticket]:[])];
        const {stdout}=await run(python,args,{timeout:25000,maxBuffer:128*1024,windowsHide:true});
        return {text:JSON.stringify(JSON.parse(stdout))};
      } catch { return {text:'提交端故障或结果未知；先查 status，不要盲重试'}; }
    },
  });
}

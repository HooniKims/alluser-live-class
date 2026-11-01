import {readFile,writeFile} from 'node:fs/promises';
const options={"root":"/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class","dir":"/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class/verification/round20/iter-3","space":4,"iteration":3};
const paths={"full":"/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class/verification/round20/iter-3/manifest.json","supplement":"/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class/verification/round20/iter-3/normal-supplement.json","status":"/Volumes/exDisk/AI-Work/261024_에이전트강의/live-class/verification/round20/iter-3/run-2026-10-31T19-45-13.363Z.status.json"};
const invokedAt=new Date().toISOString(),errors=[];
const describe=error=>({name:error?.name||'Error',message:String(error?.message||error),stack:error?.stack||null});
const execution={round:20,iteration:options.iteration,space:options.space,invokedAt,full:{file:paths.full,status:'running'},supplement:{file:paths.supplement,status:'pending'}};
const saveStatus=()=>writeFile(paths.status,JSON.stringify(execution,null,2)+'\n');
await saveStatus();
try{
 const {run}=await import("file:///Volumes/exDisk/AI-Work/261024_%E1%84%8B%E1%85%A6%E1%84%8B%E1%85%B5%E1%84%8C%E1%85%A5%E1%86%AB%E1%84%90%E1%85%B3%E1%84%80%E1%85%A1%E1%86%BC%E1%84%8B%E1%85%B4/live-class/tests/ego/suite.mjs");
 await run(options);execution.full.status='passed';
}catch(error){errors.push(error);execution.full.status='failed';execution.full.error=describe(error);}
let full=null;
try{full=JSON.parse(await readFile(paths.full,'utf8'));}
catch(error){execution.full.manifestError=describe(error);}
const blocked=[];
if(!full)blocked.push('The full manifest is missing or unreadable.');
else{
 if(full.round!==20||full.iteration!==options.iteration||full.space!==options.space)blocked.push('The full manifest does not identify this round, iteration and TaskSpace.');
 if(!Number.isFinite(Date.parse(full.started))||Date.parse(full.started)<Date.parse(invokedAt))blocked.push('The full manifest is stale for this invocation.');
 if(!full.completed||!full.summary)blocked.push('The full run has no final completion timestamp and summary.');
 if(full.failures?.some(item=>item.name==='fatal'))blocked.push('The full run ended fatally and may have left its class open.');
 if(!full.checks?.some(item=>item.name==='class end reaches participant'&&item.ok===true))blocked.push('The full run did not verify closure of its class.');
 execution.full.manifest={started:full.started||null,completed:full.completed||null,summary:full.summary||null,failures:full.failures?.length??null};
 if(full.failures?.length&&execution.full.status==='passed'){
  const error=Error('The full manifest records '+full.failures.length+' failed checks.');errors.push(error);execution.full.status='failed';execution.full.error=describe(error);
 }
}
execution.full.scopeCompleted=blocked.length===0;
await saveStatus();
if(blocked.length){
 const error=Error('Normal supplement not started: '+blocked.join(' '));
 errors.push(error);execution.supplement.status='blocked';execution.supplement.reasons=blocked;execution.supplement.error=describe(error);
 console.error(error.message);
}else{
 // Assertion failures still produce supplemental evidence. This parameter is
 // explicit even though the standalone entry has a backwards-compatible default.
 globalThis.__round20Iteration=options.iteration;
 execution.supplement.status='running';execution.supplement.started=new Date().toISOString();await saveStatus();
 try{
  // Unique entry URL also prevents a prior standalone import from reusing its top-level run.
  await import("file:///Volumes/exDisk/AI-Work/261024_%E1%84%8B%E1%85%A6%E1%84%8B%E1%85%B5%E1%84%8C%E1%85%A5%E1%86%AB%E1%84%90%E1%85%B3%E1%84%80%E1%85%A1%E1%86%BC%E1%84%8B%E1%85%B4/live-class/verification/round20/normal-supplement.mjs"+'?iteration='+options.iteration+'&invoked='+encodeURIComponent(invokedAt));
  execution.supplement.status='passed';
 }catch(error){errors.push(error);execution.supplement.status='failed';execution.supplement.error=describe(error);}
 try{
  const supplement=JSON.parse(await readFile(paths.supplement,'utf8'));
  const current=supplement.round===20&&supplement.iteration===options.iteration&&supplement.space===options.space&&supplement.fullManifest?.started===full.started&&supplement.fullManifest?.completed===full.completed&&Number.isFinite(Date.parse(supplement.started))&&Date.parse(supplement.started)>=Date.parse(execution.supplement.started);
  execution.supplement.reportCurrent=current;
  if(current)execution.supplement.manifest={started:supplement.started,completed:supplement.completed||null,summary:supplement.summary||null,failures:supplement.failures?.length??null};
  if(execution.supplement.status==='passed'&&(!current||!supplement.completed||!supplement.summary||supplement.failures?.length))throw Error('Normal supplement returned without a current complete passing report.');
 }catch(error){
  execution.supplement.reportError=describe(error);
  if(execution.supplement.status==='passed'){errors.push(error);execution.supplement.status='failed';}
 }
}
execution.completed=new Date().toISOString();execution.ok=errors.length===0;
await saveStatus();
console.log(JSON.stringify({round:20,iteration:options.iteration,full:execution.full.status,supplement:execution.supplement.status,statusFile:paths.status}));
if(errors.length)throw new AggregateError(errors,'Round20 UI verification failed: full='+execution.full.status+', supplement='+execution.supplement.status+'. Inspect the separate manifests and '+paths.status);

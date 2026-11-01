// Negative controls use real elements and restore every changed property.
export async function runMeasurementControls({host,move,control,viewport,media,foreground,stable,check,report,layoutAudit,openDemo}){
 const records=[];await foreground(host);await viewport(host,1366);await media(host,'light','no-preference');await move(2);await openDemo(host);await stable(host,{entry:true});
 await control({type:'demo',id:'practice3b',position:32.3,playing:false,speed:1});await host.waitForFunction(()=>document.querySelector('.demo-player')?.dataset.position==='32.300');await stable(host);
 const normal=await host.evaluate(layoutAudit),pseudo=await host.evaluate(layoutAudit,{negativePseudoClip:true});
 check('negative control detects pseudo text behind outer viewport',normal.pseudoTextNodes>0&&pseudo.clipped.some(x=>x.element==='demo-typed::before'),{normalPseudo:normal.pseudoTextNodes,clipped:pseudo.clipped.filter(x=>x.element==='demo-typed::before')});
 records.push({kind:'pseudo outer viewport clipping',normal,pseudo});await stable(host);
 const saved=await host.evaluate(()=>{const el=document.querySelector('#next'),saved=['opacity','transition'].map(p=>[p,el.style.getPropertyValue(p),el.style.getPropertyPriority(p)]);el.style.setProperty('transition','none','important');el.style.setProperty('opacity','.1','important');return saved;});
 try{const audit=await host.evaluate(layoutAudit);const matches=audit.contrast.filter(x=>x.opacity<=.11);check('negative control detects continuous opacity contrast',matches.length>0,{matches});records.push({kind:'continuous opacity',matches});}
 finally{await host.evaluate(saved=>{const el=document.querySelector('#next');for(const [p,v,priority] of saved){if(v)el.style.setProperty(p,v,priority);else el.style.removeProperty(p);}},saved);}
 await host.evaluate(()=>{const target=document.querySelector('#next'),r=target.getBoundingClientRect(),cover=document.createElement('div');cover.id='ego-occlusion-control';Object.assign(cover.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px',background:'white',zIndex:'2147483647'});document.body.append(cover);});
 try{const audit=await host.evaluate(layoutAudit);check('negative control detects shell control occlusion',audit.occluded.some(x=>x.control==='next'&&x.blockedBy==='ego-occlusion-control'),{occluded:audit.occluded});records.push({kind:'shell occlusion',occluded:audit.occluded});}
 finally{await host.evaluate(()=>document.querySelector('#ego-occlusion-control')?.remove());}
 const savedCamera=await host.evaluate(()=>{const el=document.querySelector('.demo-camera'),saved={value:el.style.getPropertyValue('width'),priority:el.style.getPropertyPriority('width')};el.style.setProperty('width','1px','important');return saved;});
 let rejected=false,detail='';try{await stable(host);}catch(error){rejected=true;detail=String(error.message);}
 finally{await host.evaluate(saved=>{const el=document.querySelector('.demo-camera');if(saved.value)el.style.setProperty('width',saved.value,saved.priority);else el.style.removeProperty('width');},savedCamera);await stable(host);}
 check('negative control detects stale demo camera dimensions',rejected&&detail.includes('sizeReady":false'),{detail});records.push({kind:'camera size mismatch',rejected,detail});report.measurementControls=records;
}

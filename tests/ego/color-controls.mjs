// Behavioral color controls: expected high/low contrast is independent of the
// browser-native conversion used inside layoutAudit. Temporary DOM is restored.
export async function runColorControls({host,foreground,check,report,layoutAudit}){
 await foreground(host);
 const computed=await host.evaluate(()=>{
  const fixtures=[
   ['EGO_COLOR_RGB_PASS','rgb(0,0,0)','rgb(255,255,255)'],
   ['EGO_COLOR_SRGB_PASS','color(srgb 0 0 0)','color(srgb 1 1 1)'],
   ['EGO_COLOR_SRGB_FAIL','color(srgb .8 .8 .8)','white'],
   ['EGO_COLOR_MIX_PASS','rgb(120,91,48)','color-mix(in srgb,rgb(120,91,48) 18%,white)'],
   ['EGO_COLOR_ALPHA_FAIL','color(srgb 0 0 0 / .5)','white']
  ];
  const box=document.createElement('div');box.id='ego-color-controls';Object.assign(box.style,{position:'fixed',top:'12px',left:'12px',width:'350px',padding:'12px',zIndex:'2147483647',backgroundColor:'white'});
  for(const [text,color,backgroundColor] of fixtures){const el=document.createElement('div');el.textContent=text;Object.assign(el.style,{color,backgroundColor,fontSize:'20px',lineHeight:'1.4',opacity:'1'});box.append(el);}
  document.body.append(box);
  return [...box.children].map(el=>({text:el.textContent,color:getComputedStyle(el).color,backgroundColor:getComputedStyle(el).backgroundColor}));
 });
 try{
  const audit=await host.evaluate(layoutAudit),contrasts=audit.contrast.filter(x=>x.text.startsWith('EGO_COLOR_'));
  for(const text of ['EGO_COLOR_RGB_PASS','EGO_COLOR_SRGB_PASS','EGO_COLOR_MIX_PASS'])check('native color positive control passes',!contrasts.some(x=>x.text===text),{fixture:text});
  const srgb=contrasts.find(x=>x.text==='EGO_COLOR_SRGB_FAIL'),alpha=contrasts.find(x=>x.text==='EGO_COLOR_ALPHA_FAIL');
  check('native normalized sRGB detects low contrast',!!srgb&&Math.abs(srgb.ratio-1.61)<.04,{contrast:srgb});
  check('native alpha color composites over white',!!alpha&&alpha.ratio>3.85&&alpha.ratio<4.05,{contrast:alpha});
  check('native CSS color serialization is exercised',computed.some(x=>x.color.startsWith('color(srgb'))&&computed.find(x=>x.text==='EGO_COLOR_MIX_PASS')?.backgroundColor.startsWith('color(srgb'),{computed});
  report.colorControls={checks:6,computed,contrasts};
 }finally{await host.evaluate(()=>document.querySelector('#ego-color-controls')?.remove());}
}
